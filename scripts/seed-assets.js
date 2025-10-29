import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedData() {
  try {
    console.log("🌱 Memulai seeding data...");

    // Seed Kategori Barang
    const kategoriData = [
      { nama: "Laptop" },
      { nama: "Desktop" },
      { nama: "Server" },
      { nama: "Monitor" },
      { nama: "Printer" },
      { nama: "Aksesoris IT" },
      { nama: "Network Equipment" },
    ];

    console.log("📝 Membuat kategori barang...");
    for (const kategori of kategoriData) {
      await prisma.kategoribarang.upsert({
        where: { nama: kategori.nama },
        update: {},
        create: kategori,
      });
    }

    // Seed Supplier
    const supplierData = [
      { nama: "PT. Tekno Komputer" },
      { nama: "CV. Maju Bersama" },
      { nama: "PT. Digital Solution" },
      { nama: "Toko Komputer Jaya" },
    ];

    console.log("🏭 Membuat supplier...");
    for (const supplier of supplierData) {
      await prisma.supplier.upsert({
        where: { nama: supplier.nama },
        update: {},
        create: supplier,
      });
    }

    // Get kategori yang sudah dibuat
    const laptopKat = await prisma.kategoribarang.findUnique({
      where: { nama: "Laptop" },
    });
    const desktopKat = await prisma.kategoribarang.findUnique({
      where: { nama: "Desktop" },
    });
    const serverKat = await prisma.kategoribarang.findUnique({
      where: { nama: "Server" },
    });
    const monitorKat = await prisma.kategoribarang.findUnique({
      where: { nama: "Monitor" },
    });

    // Seed Barang dengan Aset
    const barangAsetData = [
      {
        nama: "Laptop Dell Latitude 5520",
        stok_minimum: 1,
        qty: 5,
        kategoriId: laptopKat.id,
        is_asset: true,
        asset: {
          no_asset: "IT-LAP-001",
          tanggal_pembelian: new Date("2023-01-15"),
          harga_beli: 12000000,
          harga_beli_ppn: 13320000,
          umur_ekonomis_bulan: 36,
          metode_depresiasi: "straight_line",
          nilai_residu: 0,
          lokasi: "Ruang IT - Lantai 2",
          pic_penanggung_jawab: "Ahmad Rifai",
        },
      },
      {
        nama: "Laptop Lenovo ThinkPad T14",
        stok_minimum: 1,
        qty: 3,
        kategoriId: laptopKat.id,
        is_asset: true,
        asset: {
          no_asset: "IT-LAP-002",
          tanggal_pembelian: new Date("2023-03-20"),
          harga_beli: 15000000,
          harga_beli_ppn: 16650000,
          umur_ekonomis_bulan: 36,
          metode_depresiasi: "straight_line",
          nilai_residu: 0,
          lokasi: "Ruang Manager",
          pic_penanggung_jawab: "Siti Nurhaliza",
        },
      },
      {
        nama: "Server Dell PowerEdge T140",
        stok_minimum: 1,
        qty: 1,
        kategoriId: serverKat.id,
        is_asset: true,
        asset: {
          no_asset: "IT-SRV-001",
          tanggal_pembelian: new Date("2022-08-10"),
          harga_beli: 25000000,
          harga_beli_ppn: 27750000,
          umur_ekonomis_bulan: 60,
          metode_depresiasi: "straight_line",
          nilai_residu: 2000000,
          lokasi: "Server Room",
          pic_penanggung_jawab: "Budi Santoso",
        },
      },
      {
        nama: "Monitor Samsung 24 inch",
        stok_minimum: 2,
        qty: 8,
        kategoriId: monitorKat.id,
        is_asset: true,
        asset: {
          no_asset: "IT-MON-001",
          tanggal_pembelian: new Date("2023-06-01"),
          harga_beli: 2500000,
          harga_beli_ppn: 2750000,
          umur_ekonomis_bulan: 48,
          metode_depresiasi: "straight_line",
          nilai_residu: 200000,
          lokasi: "Ruang Staff",
          pic_penanggung_jawab: "IT Support",
        },
      },
    ];

    // Seed Barang Non-Aset
    const barangNonAsetData = [
      {
        nama: "Mouse Wireless Logitech",
        stok_minimum: 5,
        qty: 15,
        kategoriId: (
          await prisma.kategoribarang.findUnique({
            where: { nama: "Aksesoris IT" },
          })
        ).id,
        is_asset: false,
      },
      {
        nama: "Keyboard Mechanical",
        stok_minimum: 3,
        qty: 10,
        kategoriId: (
          await prisma.kategoribarang.findUnique({
            where: { nama: "Aksesoris IT" },
          })
        ).id,
        is_asset: false,
      },
    ];

    console.log("💻 Membuat barang dengan aset...");
    for (const barangData of barangAsetData) {
      const { asset, ...barang } = barangData;

      const createdBarang = await prisma.barang.create({
        data: {
          ...barang,
          asset: {
            create: asset,
          },
        },
        include: {
          asset: true,
          kategoribarang: true,
        },
      });

      console.log(
        `✅ Barang aset ${createdBarang.nama} berhasil dibuat dengan No Asset: ${createdBarang.asset.no_asset}`
      );
    }

    console.log("📦 Membuat barang non-aset...");
    for (const barangData of barangNonAsetData) {
      const createdBarang = await prisma.barang.create({
        data: barangData,
        include: {
          kategoribarang: true,
        },
      });

      console.log(`✅ Barang ${createdBarang.nama} berhasil dibuat`);
    }

    console.log("\n🎉 Seeding data berhasil!");
    console.log("📊 Data yang telah dibuat:");
    console.log(`   - ${kategoriData.length} kategori barang`);
    console.log(`   - ${supplierData.length} supplier`);
    console.log(`   - ${barangAsetData.length} barang dengan aset`);
    console.log(`   - ${barangNonAsetData.length} barang non-aset`);
  } catch (error) {
    console.error("❌ Error saat seeding:", error);
  } finally {
    await prisma.$disconnect();
  }
}

seedData();
