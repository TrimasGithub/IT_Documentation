-- CreateTable
CREATE TABLE `Computer` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama_user` VARCHAR(191) NOT NULL,
    `ip_komputer` VARCHAR(191) NOT NULL,
    `bagian` VARCHAR(191) NULL,
    `password_pc` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `parent_email` VARCHAR(191) NULL,
    `password_email` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
