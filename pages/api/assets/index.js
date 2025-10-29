import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Fungsi untuk menghitung depresiasi
function calculateDepreciation(asset) {
  const now = new Date();
  const purchaseDate = new Date(asset.tanggal_pembelian);

  // Hitung bulan yang sudah berlalu
  const monthsElapsed = Math.floor(
    (now - purchaseDate) / (1000 * 60 * 60 * 24 * 30.44)
  ); // rata-rata hari per bulan

  // Gunakan harga beli + PPN jika ada, kalau tidak pakai harga beli biasa
  const basePrice = asset.harga_beli_ppn
    ? parseFloat(asset.harga_beli_ppn)
    : parseFloat(asset.harga_beli);

  // Hitung depresiasi per bulan
  const depreciationPerMonth =
    (basePrice - asset.nilai_residu) / asset.umur_ekonomis_bulan;

  // Hitung total depresiasi sampai saat ini
  const totalDepreciation = Math.min(
    monthsElapsed * depreciationPerMonth,
    basePrice - asset.nilai_residu
  );

  // Hitung nilai buku saat ini
  const bookValue = basePrice - totalDepreciation;

  // Hitung sisa umur ekonomis
  const remainingMonths = Math.max(
    0,
    asset.umur_ekonomis_bulan - monthsElapsed
  );

  return {
    depreciationPerMonth,
    depreciationPerYear: depreciationPerMonth * 12,
    totalDepreciation,
    bookValue: Math.max(bookValue, asset.nilai_residu),
    monthsElapsed,
    remainingMonths,
    depreciationPercentage:
      (totalDepreciation / (basePrice - asset.nilai_residu)) * 100,
    basePrice, // harga dasar yang digunakan untuk perhitungan
  };
}

// GET - Ambil semua aset dengan perhitungan depresiasi
async function handleGet(req, res) {
  try {
    const assets = await prisma.asset.findMany({
      include: {
        barang: {
          include: {
            kategoribarang: true,
          },
        },
      },
      orderBy: { tanggal_pembelian: "desc" },
    });

    // Tambahkan perhitungan depresiasi untuk setiap aset
    const assetsWithDepreciation = assets.map((asset) => ({
      ...asset,
      depreciation: calculateDepreciation(asset),
    }));

    res.status(200).json(assetsWithDepreciation);
  } catch (error) {
    console.error("Error fetching assets:", error);
    res.status(500).json({ error: "Gagal mengambil data aset" });
  }
}

// PUT - Update data aset
async function handlePut(req, res) {
  const { id } = req.query;
  const updateData = req.body;

  try {
    // Validasi no_asset jika diubah
    if (updateData.no_asset) {
      const existingAsset = await prisma.asset.findFirst({
        where: {
          no_asset: updateData.no_asset,
          NOT: { id: parseInt(id) },
        },
      });

      if (existingAsset) {
        return res.status(400).json({
          message: "No Asset sudah digunakan. Silakan gunakan nomor yang lain.",
        });
      }
    }

    // Update data aset
    const updatedAsset = await prisma.asset.update({
      where: { id: parseInt(id) },
      data: {
        ...updateData,
        tanggal_pembelian: updateData.tanggal_pembelian
          ? new Date(updateData.tanggal_pembelian)
          : undefined,
        harga_beli: updateData.harga_beli
          ? parseFloat(updateData.harga_beli)
          : undefined,
        harga_beli_ppn: updateData.harga_beli_ppn
          ? parseFloat(updateData.harga_beli_ppn)
          : undefined,
        umur_ekonomis_bulan: updateData.umur_ekonomis_bulan
          ? parseInt(updateData.umur_ekonomis_bulan)
          : undefined,
        nilai_residu: updateData.nilai_residu
          ? parseFloat(updateData.nilai_residu)
          : undefined,
      },
      include: {
        barang: {
          include: {
            kategoribarang: true,
          },
        },
      },
    });

    // Tambahkan perhitungan depresiasi
    const assetWithDepreciation = {
      ...updatedAsset,
      depreciation: calculateDepreciation(updatedAsset),
    };

    res.status(200).json(assetWithDepreciation);
  } catch (error) {
    console.error("Error updating asset:", error);

    if (error.code === "P2002") {
      return res.status(400).json({ message: "No Asset sudah digunakan." });
    }

    res
      .status(500)
      .json({ message: "Gagal mengupdate aset", error: error.message });
  }
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    return handleGet(req, res);
  } else if (req.method === "PUT") {
    return handlePut(req, res);
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
