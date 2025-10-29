import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Creating sample data...");

  // Create categories
  const categories = [
    { nama: "Laptop" },
    { nama: "Desktop" },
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

  // Create suppliers
  const suppliers = [
    { nama: "PT. Teknologi Maju" },
    { nama: "CV. Komputer Jaya" },
    { nama: "PT. Digital Solutions" },
    { nama: "Toko Laptop Center" },
  ];

  for (const supplier of suppliers) {
    await prisma.supplier.upsert({
      where: { nama: supplier.nama },
      update: {},
      create: supplier,
    });
  }

  console.log("Suppliers created!");

  // Get created categories
  const laptopCategory = await prisma.kategoribarang.findUnique({
    where: { nama: "Laptop" },
  });
  const desktopCategory = await prisma.kategoribarang.findUnique({
    where: { nama: "Desktop" },
  });
  const serverCategory = await prisma.kategoribarang.findUnique({
    where: { nama: "Server" },
  });
  const printerCategory = await prisma.kategoribarang.findUnique({
    where: { nama: "Printer" },
  });

  // Create sample assets
  const sampleAssets = [
    {
      nama: "Laptop Dell Latitude 5520",
      qty: 5,
      stok_minimum: 2,
      kategoriId: laptopCategory.id,
      is_asset: true,
      asset: {
        no_asset: "LT001",
        tanggal_pembelian: new Date("2023-01-15"),
        harga_beli: 12000000,
        harga_beli_ppn: 13320000, // 12M + 11%
        umur_ekonomis_bulan: 36, // 3 tahun
        metode_depresiasi: "straight_line",
        nilai_residu: 2000000,
        lokasi: "Office IT Department",
        pic_penanggung_jawab: "John Doe",
      },
    },
    {
      nama: "Desktop HP ProDesk 400 G7",
      qty: 3,
      stok_minimum: 1,
      kategoriId: desktopCategory.id,
      is_asset: true,
      asset: {
        no_asset: "DT001",
        tanggal_pembelian: new Date("2023-03-20"),
        harga_beli: 8000000,
        harga_beli_ppn: 8880000, // 8M + 11%
        umur_ekonomis_bulan: 60, // 5 tahun
        metode_depresiasi: "straight_line",
        nilai_residu: 1000000,
        lokasi: "Finance Department",
        pic_penanggung_jawab: "Jane Smith",
      },
    },
    {
      nama: "Server Dell PowerEdge T340",
      qty: 1,
      stok_minimum: 1,
      kategoriId: serverCategory.id,
      is_asset: true,
      asset: {
        no_asset: "SV001",
        tanggal_pembelian: new Date("2022-06-10"),
        harga_beli: 25000000,
        harga_beli_ppn: 27750000, // 25M + 11%
        umur_ekonomis_bulan: 60, // 5 tahun
        metode_depresiasi: "straight_line",
        nilai_residu: 5000000,
        lokasi: "Server Room",
        pic_penanggung_jawab: "IT Admin",
      },
    },
    {
      nama: "Printer Canon iR2625",
      qty: 2,
      stok_minimum: 1,
      kategoriId: printerCategory.id,
      is_asset: true,
      asset: {
        no_asset: "PR001",
        tanggal_pembelian: new Date("2023-08-01"),
        harga_beli: 15000000,
        harga_beli_ppn: 16650000, // 15M + 11%
        umur_ekonomis_bulan: 36, // 3 tahun
        metode_depresiasi: "straight_line",
        nilai_residu: 3000000,
        lokasi: "Office Floor 2",
        pic_penanggung_jawab: "Admin Office",
      },
    },
  ];

  for (const item of sampleAssets) {
    const { asset, ...barangData } = item;

    const barang = await prisma.barang.create({
      data: {
        ...barangData,
        asset: {
          create: asset,
        },
      },
      include: {
        asset: true,
      },
    });

    console.log(
      `Created asset: ${barang.nama} with No Asset: ${barang.asset.no_asset}`
    );
  }

  // Create some non-asset items
  const nonAssetItems = [
    {
      nama: "Mouse Wireless Logitech",
      qty: 20,
      stok_minimum: 5,
      kategoriId: laptopCategory.id, // accessories for laptop
      is_asset: false,
    },
    {
      nama: "Keyboard Mechanical",
      qty: 15,
      stok_minimum: 3,
      kategoriId: desktopCategory.id,
      is_asset: false,
    },
  ];

  for (const item of nonAssetItems) {
    await prisma.barang.create({ data: item });
    console.log(`Created non-asset item: ${item.nama}`);
  }

  console.log("Sample data creation completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
