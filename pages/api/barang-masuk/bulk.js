import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method === "POST") {
    const { prHeader, items, isPpnEnabled = true } = req.body;

    // Validasi input
    if (!prHeader || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Data tidak valid" });
    }

    try {
      // Gunakan transaction untuk memastikan konsistensi data
      const result = await prisma.$transaction(async (prisma) => {
        const savedItems = [];

        for (const item of items) {
          let finalSupplierId;

          // Handle supplier - jika supplier adalah "lainnya", buat supplier baru
          if (item.supplier === "lainnya" && item.supplier_lainnya) {
            // Cek apakah supplier sudah ada (case-insensitive)
            const existingSupplier = await prisma.supplier.findFirst({
              where: {
                nama: {
                  equals: item.supplier_lainnya.trim(),
                  mode: "insensitive",
                },
              },
            });

            if (existingSupplier) {
              finalSupplierId = existingSupplier.id;
            } else {
              const newSupplier = await prisma.supplier.create({
                data: { nama: item.supplier_lainnya.trim() },
              });
              finalSupplierId = newSupplier.id;
            }
          } else {
            finalSupplierId = parseInt(item.supplier);
            if (isNaN(finalSupplierId)) {
              throw new Error(
                `Supplier ID tidak valid untuk item: ${item.nama_barang}`
              );
            }
          }

          // Validasi barang ID
          const barangId = parseInt(item.nama_barang);
          if (isNaN(barangId)) {
            throw new Error(
              `Barang ID tidak valid untuk item: ${item.nama_barang}`
            );
          }

          // Buat record barang masuk
          const barangMasuk = await prisma.barangmasuk.create({
            data: {
              pr_no: prHeader.pr_no,
              gl_acc: prHeader.gl_acc,
              requester: prHeader.requester,
              remark: prHeader.remark || "",
              qty: item.qty,
              harga_satuan: item.harga_satuan || 0,
              harga_total: item.harga_total || 0,
              ppn_11: item.ppn_11 || 0,
              total_dengan_ppn: item.total_dengan_ppn || 0,
              barang: { connect: { id: barangId } },
              supplier: { connect: { id: finalSupplierId } },
            },
            include: {
              barang: { select: { nama: true } },
              supplier: { select: { nama: true } },
            },
          });

          // Update stok barang (tambah qty)
          await prisma.barang.update({
            where: { id: barangId },
            data: { qty: { increment: item.qty } },
          });

          savedItems.push(barangMasuk);
        }

        return savedItems;
      });

      res.status(201).json({
        message: `Berhasil menyimpan ${result.length} item`,
        data: result,
        summary: {
          pr_no: prHeader.pr_no,
          total_items: result.length,
          grand_total: result.reduce(
            (sum, item) => sum + (item.total_dengan_ppn || 0),
            0
          ),
        },
      });
    } catch (error) {
      console.error("Bulk insert error:", error);

      // Berikan error message yang lebih spesifik
      if (error.message.includes("tidak valid")) {
        return res.status(400).json({ error: error.message });
      }

      if (error.code === "P2002") {
        return res.status(400).json({ error: "Data sudah ada atau duplikat" });
      }

      if (error.code === "P2025") {
        return res
          .status(400)
          .json({ error: "Data barang atau supplier tidak ditemukan" });
      }

      res.status(500).json({
        error: "Gagal menyimpan data barang masuk",
        details:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
