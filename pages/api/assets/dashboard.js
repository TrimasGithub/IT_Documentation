import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Fungsi untuk menghitung depresiasi
function calculateDepreciation(asset) {
  const now = new Date();
  const purchaseDate = new Date(asset.tanggal_pembelian);

  // Hitung bulan yang sudah berlalu
  const monthsElapsed = Math.floor(
    (now - purchaseDate) / (1000 * 60 * 60 * 24 * 30.44)
  );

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

  return {
    depreciationPerMonth,
    totalDepreciation,
    bookValue: Math.max(bookValue, asset.nilai_residu),
    basePrice,
  };
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      // Ambil semua aset
      const assets = await prisma.asset.findMany({
        include: {
          barang: {
            include: {
              kategoribarang: true,
            },
          },
        },
      });

      // Hitung total nilai aset dan nilai buku
      let totalAssetValue = 0;
      let totalBookValue = 0;
      let totalDepreciationThisMonth = 0;
      let totalAssets = assets.length;

      const assetsByCategory = {};
      const assetsByStatus = {
        aktif: 0,
        rusak: 0,
        dijual: 0,
        hilang: 0,
      };

      assets.forEach((asset) => {
        const depreciation = calculateDepreciation(asset);

        // Gunakan harga beli + PPN jika ada, kalau tidak pakai harga beli biasa
        const assetValue = asset.harga_beli_ppn
          ? parseFloat(asset.harga_beli_ppn)
          : parseFloat(asset.harga_beli);

        totalAssetValue += assetValue;
        totalBookValue += parseFloat(depreciation.bookValue);
        totalDepreciationThisMonth += parseFloat(
          depreciation.depreciationPerMonth
        );

  // Hitung berdasarkan kategori
  const categoryName = asset.barang.kategoribarang?.nama || "Unknown";
        if (!assetsByCategory[categoryName]) {
          assetsByCategory[categoryName] = {
            count: 0,
            totalValue: 0,
            totalBookValue: 0,
          };
        }
        assetsByCategory[categoryName].count += 1;
        assetsByCategory[categoryName].totalValue += assetValue;
        assetsByCategory[categoryName].totalBookValue += parseFloat(
          depreciation.bookValue
        );

        // Hitung berdasarkan status
        assetsByStatus[asset.status_asset] += 1;
      });

      // Hitung persentase depresiasi keseluruhan
      const depreciationPercentage =
        totalAssetValue > 0
          ? ((totalAssetValue - totalBookValue) / totalAssetValue) * 100
          : 0;

      // Data aset yang akan habis masa ekonomisnya dalam 6 bulan
      const sixMonthsFromNow = new Date();
      sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);

      const assetsNearingEnd = assets.filter((asset) => {
        const endDate = new Date(asset.tanggal_pembelian);
        endDate.setMonth(endDate.getMonth() + asset.umur_ekonomis_bulan);
        return endDate <= sixMonthsFromNow && endDate > new Date();
      });

      const summary = {
        totalAssets,
        totalAssetValue,
        totalBookValue,
        totalDepreciationThisMonth,
        depreciationPercentage,
        assetsByCategory,
        assetsByStatus,
        assetsNearingEnd: assetsNearingEnd.length,
        recentAssets: assets.slice(0, 5), // 5 aset terbaru
      };

      res.status(200).json(summary);
    } catch (error) {
      console.error("Error fetching asset dashboard:", error);
      res.status(500).json({ error: "Gagal mengambil data dashboard aset" });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
