-- CreateTable
CREATE TABLE `Supplier` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Barang` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(191) NOT NULL,
    `qty` INTEGER NOT NULL DEFAULT 0,
    `stok_minimum` INTEGER NOT NULL DEFAULT 3,
    `kategoriId` INTEGER NOT NULL,
    `is_asset` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `Barang_nama_key`(`nama`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Asset` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `barangId` INTEGER NOT NULL,
    `no_asset` VARCHAR(191) NOT NULL,
    `tanggal_pembelian` DATETIME(3) NOT NULL,
    `harga_beli` DECIMAL(15, 2) NOT NULL,
    `harga_beli_ppn` DECIMAL(15, 2) NULL,
    `umur_ekonomis_bulan` INTEGER NOT NULL,
    `metode_depresiasi` VARCHAR(191) NOT NULL DEFAULT 'straight_line',
    `nilai_residu` DECIMAL(15, 2) NOT NULL DEFAULT 0,
    `status_asset` VARCHAR(191) NOT NULL DEFAULT 'aktif',
    `lokasi` VARCHAR(191) NULL,
    `pic_penanggung_jawab` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Asset_barangId_key`(`barangId`),
    UNIQUE INDEX `Asset_no_asset_key`(`no_asset`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BarangMasuk` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `barangId` INTEGER NOT NULL,
    `supplierId` INTEGER NOT NULL,
    `pr_no` VARCHAR(191) NOT NULL,
    `tanggal_pr` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `gl_acc` VARCHAR(191) NOT NULL,
    `cost_center` VARCHAR(191) NOT NULL DEFAULT 'HRD_TMSB',
    `requester` VARCHAR(191) NOT NULL,
    `qty` INTEGER NOT NULL,
    `harga_satuan` DECIMAL(15, 2) NULL DEFAULT 0,
    `harga_total` DECIMAL(15, 2) NULL DEFAULT 0,
    `ppn_11` DECIMAL(15, 2) NULL DEFAULT 0,
    `total_dengan_ppn` DECIMAL(15, 2) NULL DEFAULT 0,
    `remark` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BarangKeluar` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `barangId` INTEGER NOT NULL,
    `tanggal` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `qty` INTEGER NOT NULL,
    `status` BOOLEAN NOT NULL,
    `keterangan` VARCHAR(191) NULL,
    `kondisi_barang` BOOLEAN NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BarangLog` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `barangId` INTEGER NOT NULL,
    `jenis` VARCHAR(191) NOT NULL,
    `qty` INTEGER NOT NULL,
    `keterangan` VARCHAR(191) NULL,
    `tanggal` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `KategoriBarang` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `KategoriBarang_nama_key`(`nama`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Barang` ADD CONSTRAINT `Barang_kategoriId_fkey` FOREIGN KEY (`kategoriId`) REFERENCES `KategoriBarang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Asset` ADD CONSTRAINT `Asset_barangId_fkey` FOREIGN KEY (`barangId`) REFERENCES `Barang`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BarangMasuk` ADD CONSTRAINT `BarangMasuk_barangId_fkey` FOREIGN KEY (`barangId`) REFERENCES `Barang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BarangMasuk` ADD CONSTRAINT `BarangMasuk_supplierId_fkey` FOREIGN KEY (`supplierId`) REFERENCES `Supplier`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BarangKeluar` ADD CONSTRAINT `BarangKeluar_barangId_fkey` FOREIGN KEY (`barangId`) REFERENCES `Barang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BarangLog` ADD CONSTRAINT `BarangLog_barangId_fkey` FOREIGN KEY (`barangId`) REFERENCES `Barang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
