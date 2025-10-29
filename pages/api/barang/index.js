import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Fungsi untuk validasi data aset
function validateAssetData(asset) {
  if (
    !asset?.no_asset ||
    !asset?.tanggal_pembelian ||
    !asset?.harga_beli ||
    !asset?.umur_ekonomis_bulan
  ) {
    return "Data aset tidak lengkap. No Asset, Tanggal Pembelian, Harga Beli, dan Umur Ekonomis wajib diisi.";
  }
  return null;
}

// Fungsi untuk membuat data barang
async function createBarangData(
  nama,
  stok_minimum,
  kategoriId,
  is_asset,
  asset
) {
  const barangData = {
    nama,
    stok_minimum,
    is_asset,
    kategoribarang: { connect: { id: kategoriId } },
  };

  if (is_asset && asset) {
    barangData.asset = {
      create: {
        no_asset: asset.no_asset,
        tanggal_pembelian: new Date(asset.tanggal_pembelian),
        harga_beli: asset.harga_beli,
        harga_beli_ppn: asset.harga_beli_ppn || null,
        umur_ekonomis_bulan: asset.umur_ekonomis_bulan,
        metode_depresiasi: asset.metode_depresiasi || "straight_line",
        nilai_residu: asset.nilai_residu || 0,
        lokasi: asset.lokasi || null,
        pic_penanggung_jawab: asset.pic_penanggung_jawab || null,
      },
    };
  }

  return barangData;
}

// Fungsi untuk handle POST request
async function handlePost(req, res) {
  const { nama, stok_minimum, kategoriId, is_asset, asset } = req.body;

  try {
    // Validasi jika barang adalah aset
    if (is_asset) {
      const validationError = validateAssetData(asset);
      if (validationError) {
        return res.status(400).json({ message: validationError });
      }

      // Cek apakah no_asset sudah ada
      const existingAsset = await prisma.asset.findUnique({
        where: { no_asset: asset.no_asset },
      });

      if (existingAsset) {
        return res.status(400).json({
          message: "No Asset sudah digunakan. Silakan gunakan nomor yang lain.",
        });
      }
    }

    const barangData = await createBarangData(
      nama,
      stok_minimum,
      kategoriId,
      is_asset,
      asset
    );

    const barang = await prisma.barang.create({
      data: barangData,
      include: {
        kategoribarang: true,
        asset: true,
      },
    });

    res.status(201).json(barang);
  } catch (error) {
    console.error(error);

    // Handle unique constraint error
    if (error.code === "P2002") {
      if (error.meta?.target?.includes("nama")) {
        return res
          .status(400)
          .json({
            message: "Nama barang sudah ada. Silakan gunakan nama yang lain.",
          });
      }
      if (error.meta?.target?.includes("no_asset")) {
        return res
          .status(400)
          .json({
            message:
              "No Asset sudah digunakan. Silakan gunakan nomor yang lain.",
          });
      }
    }

    res
      .status(500)
      .json({ message: "Gagal menambahkan barang", error: error.message });
  }
}

// Fungsi untuk handle GET request
async function handleGet(req, res) {
  try {
    const { available_only } = req.query;

    // Jika available_only=true, hanya tampilkan barang dengan stok > 0
    const whereCondition = available_only === "true" ? { qty: { gt: 0 } } : {};

    const barang = await prisma.barang.findMany({
      where: whereCondition,
      include: {
        kategoribarang: true,
        asset: true,
      },
      orderBy: { nama: "asc" },
    });
    res.status(200).json(barang);
  } catch (error) {
    console.error("Error fetching barang:", error);
    res.status(500).json({ error: "Gagal mengambil data barang" });
  }
}

export default async function handler(req, res) {
  if (req.method === "POST") {
    return handlePost(req, res);
  } else if (req.method === "GET") {
    return handleGet(req, res);
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
