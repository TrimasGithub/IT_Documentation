import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Fungsi validasi data asset
function validateAssetData(data) {
  const {
    nama,
    kategoriId,
    no_asset,
    tanggal_pembelian,
    harga_beli,
    umur_ekonomis_bulan,
  } = data;

  if (
    !nama ||
    !kategoriId ||
    !no_asset ||
    !tanggal_pembelian ||
    !harga_beli ||
    !umur_ekonomis_bulan
  ) {
    return "Data tidak lengkap. Nama, Kategori, No Asset, Tanggal Pembelian, Harga Beli, dan Umur Ekonomis wajib diisi.";
  }
  return null;
}

// Additional type checks that help avoid Prisma errors
function validateAssetTypes(data) {
  const { kategoriId, tanggal_pembelian, harga_beli, harga_beli_ppn, umur_ekonomis_bulan } = data;
  const errors = [];
  if (!Number.isInteger(Number(kategoriId)) || Number(kategoriId) <= 0) errors.push('Field "kategoriId" harus berupa angka kategori yang valid.');
  const d = new Date(tanggal_pembelian);
  if (isNaN(d.getTime())) errors.push('Field "tanggal_pembelian" tidak valid.');
  if (!isFinite(Number(harga_beli))) errors.push('Field "harga_beli" harus berupa angka.');
  if (typeof harga_beli_ppn !== 'undefined' && harga_beli_ppn !== null && !isFinite(Number(harga_beli_ppn))) errors.push('Field "harga_beli_ppn" harus berupa angka.');
  if (!Number.isInteger(Number(umur_ekonomis_bulan)) || Number(umur_ekonomis_bulan) <= 0) errors.push('Field "umur_ekonomis_bulan" harus berupa angka bulanan yang valid.');
  return errors.length ? errors.join(' ') : null;
}

// Fungsi untuk membuat barang dan asset
async function createAssetWithBarang(data) {
  const {
    nama,
    kategoriId,
    no_asset,
    tanggal_pembelian,
    harga_beli,
    harga_beli_ppn,
    umur_ekonomis_bulan,
    metode_depresiasi,
    nilai_residu,
    lokasi,
    pic_penanggung_jawab,
    status_asset,
  } = data;

  return await prisma.$transaction(async (tx) => {
    // Buat barang terlebih dahulu
    const barang = await tx.barang.create({
      data: {
        nama,
        qty: 1, // Asset selalu qty 1 per unit
        stok_minimum: 0, // Asset tidak perlu minimum stock
        is_asset: true,
        kategoriId: parseInt(kategoriId),
      },
    });

    // Buat asset yang terkait dengan barang
    const asset = await tx.asset.create({
      data: {
        barangId: barang.id,
        no_asset,
        tanggal_pembelian: new Date(tanggal_pembelian),
        harga_beli: parseFloat(harga_beli),
        harga_beli_ppn: parseFloat(harga_beli_ppn),
        umur_ekonomis_bulan: parseInt(umur_ekonomis_bulan),
        metode_depresiasi: metode_depresiasi || "straight_line",
        nilai_residu: parseFloat(nilai_residu) || 0,
        lokasi: lokasi || null,
        pic_penanggung_jawab: pic_penanggung_jawab || null,
        status_asset: status_asset || "aktif",
        // Prisma schema requires updated_at (no default); set it now to avoid missing-argument error
        updated_at: new Date(),
      },
    });

    return { barang, asset };
  });
}

// Fungsi handle error
function handleDatabaseError(error) {
  if (error.code === "P2002") {
    if (error.meta?.target?.includes("no_asset")) {
      return {
        status: 400,
        message: "No Asset sudah digunakan. Silakan gunakan nomor yang lain.",
      };
    }
  }
  // Return more detail in development to help debugging; in production keep generic message
  const base = { status: 500, message: "Gagal menambahkan asset" };
  if (process.env.NODE_ENV !== "production") {
    base.error = String(error?.message || error);
    // include Prisma meta when available
    if (error?.meta) base.meta = error.meta;
  }
  return base;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Validasi data
    const validationError = validateAssetData(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }
    // Type validation
    const typeError = validateAssetTypes(req.body);
    if (typeError) return res.status(400).json({ message: typeError });

    // Cek apakah no_asset sudah ada
    const existingAsset = await prisma.asset.findUnique({
      where: { no_asset: req.body.no_asset },
    });

    if (existingAsset) {
      return res.status(400).json({
        message: "No Asset sudah digunakan. Silakan gunakan nomor yang lain.",
      });
    }

    // Buat asset
    const result = await createAssetWithBarang(req.body);

    // Ambil data lengkap untuk response
    const fullAsset = await prisma.asset.findUnique({
      where: { id: result.asset.id },
      include: {
        barang: {
          include: {
            kategoribarang: true,
          },
        },
      },
    });

    res.status(201).json(fullAsset);
  } catch (error) {
    console.error("Error creating asset:", error);
    const errorResponse = handleDatabaseError(error);
    res.status(errorResponse.status).json(errorResponse);
  }
}
