import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const barangMasuk = await prisma.barangmasuk.findMany({
        include: { barang: true },
        orderBy: { tanggal_pr: "asc" }, // Order by date ascending untuk kalkulasi chronological
      });

      const barangKeluar = await prisma.barangkeluar.findMany({
        include: { barang: true },
        orderBy: { tanggal: "asc" }, // Order by date ascending untuk kalkulasi chronological
      });

      // Data dari BarangLog (hanya untuk adjustment manual/koreksi stok)
      const barangLogData = await prisma.baranglog.findMany({
        include: { barang: true },
        orderBy: { tanggal: "asc" }, // Order by date ascending untuk kalkulasi chronological
      });

      // Buat map untuk tracking stok per barang berdasarkan urutan chronological
      const stokTracker = new Map();

      // Inisialisasi stok tracker dengan stok saat ini
      [...barangMasuk, ...barangKeluar, ...barangLogData].forEach((item) => {
        const barangId = item.barang.id;
        if (!stokTracker.has(barangId)) {
          stokTracker.set(barangId, item.barang.qty);
        }
      });

      // Gabungkan semua transaksi dan urutkan berdasarkan tanggal
      const allTransactions = [
        ...barangMasuk.map((item) => ({
          ...item,
          type: "masuk",
          tanggal: item.tanggal_pr ? new Date(item.tanggal_pr) : new Date(),
          qty: item.qty,
        })),
        ...barangKeluar.map((item) => ({
          ...item,
          type: "keluar",
          tanggal: item.tanggal ? new Date(item.tanggal) : new Date(),
          qty: -item.qty, // Negatif untuk keluar
        })),
        ...barangLogData.map((item) => ({
          ...item,
          type: "log",
          tanggal: item.tanggal ? new Date(item.tanggal) : new Date(),
          qty: item.jenis === "masuk" ? item.qty : -item.qty,
        })),
      ].sort((a, b) => b.tanggal - a.tanggal); // Sort descending (terbaru dulu) untuk kalkulasi mundur

      // Kalkulasi stok mundur dari yang terbaru
      const stokPerTransaksi = new Map();

      // Untuk setiap barang, hitung stok mundur
      const barangIds = [...new Set(allTransactions.map((t) => t.barang.id))];

      barangIds.forEach((barangId) => {
        const barangTransactions = allTransactions.filter(
          (t) => t.barang.id === barangId
        );
        let currentStok = stokTracker.get(barangId);

        // Kalkulasi mundur dari transaksi terbaru ke terlama
        barangTransactions.forEach((transaction) => {
          const transactionKey = `${transaction.type}-${transaction.id}`;

          if (transaction.type === "keluar") {
            // Untuk barang keluar: stok sebelum = stok sesudah + qty yang keluar
            stokPerTransaksi.set(transactionKey, {
              stok_sebelum: currentStok + Math.abs(transaction.qty),
              stok_sesudah: currentStok,
              stok_saat_ini: stokTracker.get(barangId),
            });
            currentStok = currentStok + Math.abs(transaction.qty); // Tambah karena kita hitung mundur
          } else if (transaction.type === "masuk") {
            // Untuk barang masuk: stok sebelum = stok sesudah - qty yang masuk
            stokPerTransaksi.set(transactionKey, {
              stok_sebelum: currentStok - transaction.qty,
              stok_sesudah: currentStok,
              stok_saat_ini: stokTracker.get(barangId),
            });
            currentStok = currentStok - transaction.qty; // Kurang karena kita hitung mundur
          } else {
            // Untuk adjustment manual, tidak bisa dihitung presisi
            stokPerTransaksi.set(transactionKey, {
              stok_sebelum: null,
              stok_sesudah: null,
              stok_saat_ini: stokTracker.get(barangId),
            });
          }
        });
      });

      const log = [
        ...barangMasuk.map((item) => ({
          id: `masuk-${item.id}`,
          tanggal: item.tanggal_pr
            ? new Date(item.tanggal_pr).toISOString()
            : null,
          jenis: "Masuk",
          barang: item.barang.nama,
          qty: item.qty,
          remark: item.remark,
          source: "barang_masuk",
          stok_info: stokPerTransaksi.get(`masuk-${item.id}`) || {
            stok_sebelum: null,
            stok_sesudah: null,
            stok_saat_ini: item.barang.qty,
          },
          status_penggunaan: null, // Tidak applicable untuk barang masuk
        })),
        ...barangKeluar.map((item) => ({
          id: `keluar-${item.id}`,
          tanggal: item.tanggal ? new Date(item.tanggal).toISOString() : null,
          jenis: "Keluar",
          barang: item.barang.nama,
          qty: item.qty,
          remark: item.keterangan,
          source: "barang_keluar",
          stok_info: stokPerTransaksi.get(`keluar-${item.id}`) || {
            stok_sebelum: null,
            stok_sesudah: null,
            stok_saat_ini: item.barang.qty,
          },
          status_penggunaan: item.status
            ? "Dipakai Permanen"
            : "Dipinjam Sementara", // 1 = pakai, 0 = pinjam
          kondisi_barang: item.kondisi_barang ? "Baru" : "Bekas", // 1 = baru, 0 = bekas
        })),
        ...barangLogData.map((item) => ({
          id: `log-${item.id}`,
          tanggal: item.tanggal ? new Date(item.tanggal).toISOString() : null,
          jenis:
            item.jenis === "masuk"
              ? "Masuk (Adjustment)"
              : "Keluar (Adjustment)",
          barang: item.barang.nama,
          qty: item.qty,
          remark: item.keterangan,
          source: "barang_log",
          stok_info: stokPerTransaksi.get(`log-${item.id}`) || {
            stok_sebelum: null, // Manual adjustment, sulit dihitung otomatis
            stok_sesudah: null,
            stok_saat_ini: item.barang.qty,
          },
          status_penggunaan: null, // Tidak applicable untuk adjustment manual
        })),
      ].sort((a, b) => {
        const dateA = new Date(a.tanggal);
        const dateB = new Date(b.tanggal);
        return dateB - dateA; // urutkan terbaru dulu
      });

      res.status(200).json(log);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Gagal mengambil data logs" });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
