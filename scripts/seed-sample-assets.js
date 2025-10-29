import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Creating sample data untuk asset management...");

  // Create categories
  const categories = [
    { nama: "Laptop" },
    { nama: "Desktop PC" },
    { nama: "Server" },
    { nama: "Network Equipment" },
    { nama: "Printer" },
    { nama: "Monitor" },
    { nama: "Mobile Device" },
  ];

  for (const category of categories) {
    await prisma.kategoribarang.upsert({
      where: { nama: category.nama },
      update: {},
      create: category,
    });
  }

  console.log("Categories created!");

  // Get created categories
  const laptopCategory = await prisma.kategoribarang.findUnique({
    where: { nama: "Laptop" },
  });
  const desktopCategory = await prisma.kategoribarang.findUnique({
    where: { nama: "Desktop PC" },
  });
  const serverCategory = await prisma.kategoribarang.findUnique({
    where: { nama: "Server" },
  });
  const printerCategory = await prisma.kategoribarang.findUnique({
    where: { nama: "Printer" },
  });

  // Create multiple assets dengan nama sama tapi no_asset berbeda
  const sampleAssets = [
    // 3 Laptop Dell dengan spek yang sama tapi no asset berbeda
    {
      nama: "Laptop Dell Latitude 5520",
      kategoriId: laptopCategory.id,
      no_asset: "LT001",
      tanggal_pembelian: new Date("2023-01-15"),
      harga_beli: 12000000,
      harga_beli_ppn: 13320000,
      umur_ekonomis_bulan: 36,
      lokasi: "IT Department",
      pic_penanggung_jawab: "John Doe",
    },
    {
      nama: "Laptop Dell Latitude 5520",
      kategoriId: laptopCategory.id,
      no_asset: "LT002",
      tanggal_pembelian: new Date("2023-01-15"),
      harga_beli: 12000000,
      harga_beli_ppn: 13320000,
      umur_ekonomis_bulan: 36,
      lokasi: "Finance Department",
      pic_penanggung_jawab: "Jane Smith",
    },
    {
      nama: "Laptop Dell Latitude 5520",
      kategoriId: laptopCategory.id,
      no_asset: "LT003",
      tanggal_pembelian: new Date("2023-02-01"),
      harga_beli: 12000000,
      harga_beli_ppn: 13320000,
      umur_ekonomis_bulan: 36,
      lokasi: "HR Department",
      pic_penanggung_jawab: "Bob Wilson",
    },

    // 2 Desktop HP dengan nama sama
    {
      nama: "Desktop HP ProDesk 400 G7",
      kategoriId: desktopCategory.id,
      no_asset: "DT001",
      tanggal_pembelian: new Date("2023-03-20"),
      harga_beli: 8000000,
      harga_beli_ppn: 8880000,
      umur_ekonomis_bulan: 60,
      lokasi: "Reception",
      pic_penanggung_jawab: "Admin Office",
    },
    {
      nama: "Desktop HP ProDesk 400 G7",
      kategoriId: desktopCategory.id,
      no_asset: "DT002",
      tanggal_pembelian: new Date("2023-03-20"),
      harga_beli: 8000000,
      harga_beli_ppn: 8880000,
      umur_ekonomis_bulan: 60,
      lokasi: "Accounting",
      pic_penanggung_jawab: "Accounting Head",
    },

    // Server
    {
      nama: "Server Dell PowerEdge T340",
      kategoriId: serverCategory.id,
      no_asset: "SV001",
      tanggal_pembelian: new Date("2022-06-10"),
      harga_beli: 25000000,
      harga_beli_ppn: 27750000,
      umur_ekonomis_bulan: 60,
      lokasi: "Server Room",
      pic_penanggung_jawab: "IT Admin",
    },

    // Printer dengan variasi status
    {
      nama: "Printer Canon iR2625",
      kategoriId: printerCategory.id,
      no_asset: "PR001",
      tanggal_pembelian: new Date("2023-08-01"),
      harga_beli: 15000000,
      harga_beli_ppn: 16650000,
      umur_ekonomis_bulan: 36,
      lokasi: "Office Floor 1",
      pic_penanggung_jawab: "Admin Office",
      status_asset: "aktif",
    },
    {
      nama: "Printer Canon iR2625",
      kategoriId: printerCategory.id,
      no_asset: "PR002",
      tanggal_pembelian: new Date("2022-08-01"),
      harga_beli: 15000000,
      harga_beli_ppn: 16650000,
      umur_ekonomis_bulan: 36,
      lokasi: "Office Floor 2",
      pic_penanggung_jawab: "Admin Office",
      status_asset: "rusak",
    },
  ];

  for (const assetData of sampleAssets) {
    try {
      const result = await prisma.$transaction(async (tx) => {
        // Buat barang terlebih dahulu
        const barang = await tx.barang.create({
          data: {
            nama: assetData.nama,
            qty: 1,
            stok_minimum: 0,
            is_asset: true,
            kategoriId: assetData.kategoriId,
          },
        });

        // Buat asset yang terkait dengan barang
        const asset = await tx.asset.create({
          data: {
            barangId: barang.id,
            no_asset: assetData.no_asset,
            tanggal_pembelian: assetData.tanggal_pembelian,
            harga_beli: assetData.harga_beli,
            harga_beli_ppn: assetData.harga_beli_ppn,
            umur_ekonomis_bulan: assetData.umur_ekonomis_bulan,
            metode_depresiasi: "straight_line",
            nilai_residu: 0,
            lokasi: assetData.lokasi,
            pic_penanggung_jawab: assetData.pic_penanggung_jawab,
            status_asset: assetData.status_asset || "aktif",
          },
        });

        return { barang, asset };
      });

      console.log(
        `✓ Created asset: ${assetData.nama} with No Asset: ${assetData.no_asset}`
      );
    } catch (error) {
      console.error(
        `✗ Failed to create asset ${assetData.no_asset}:`,
        error.message
      );
    }
  }

  // Create some non-asset items (barang biasa)
  console.log("\nCreating non-asset items...");

  const nonAssetItems = [
    {
      nama: "Mouse Wireless Logitech",
      qty: 20,
      stok_minimum: 5,
      kategoriId: laptopCategory.id,
      is_asset: false,
    },
    {
      nama: "Keyboard Mechanical",
      qty: 15,
      stok_minimum: 3,
      kategoriId: desktopCategory.id,
      is_asset: false,
    },
    {
      nama: "USB Cable Type-C",
      qty: 50,
      stok_minimum: 10,
      kategoriId: laptopCategory.id,
      is_asset: false,
    },
  ];

  for (const item of nonAssetItems) {
    try {
      await prisma.barang.create({ data: item });
      console.log(`✓ Created non-asset item: ${item.nama}`);
    } catch (error) {
      console.error(`✗ Failed to create item ${item.nama}:`, error.message);
    }
  }

  console.log("\n🎉 Sample data creation completed!");

  // Show summary
  const totalAssets = await prisma.asset.count();
  const totalBarang = await prisma.barang.count();

  console.log(`\n📊 Summary:`);
  console.log(`- Total Assets: ${totalAssets}`);
  console.log(`- Total Barang: ${totalBarang}`);
  console.log(
    `- Assets dengan nama sama: Multiple laptops and desktops with different no_asset`
  );
}

main()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
