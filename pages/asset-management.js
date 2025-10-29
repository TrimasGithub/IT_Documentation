import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function AssetManagement() {
  const [assets, setAssets] = useState([]);
  const [filteredAssets, setFilteredAssets] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      const response = await fetch("/api/assets");
      const data = await response.json();
      setAssets(data);
      setFilteredAssets(data);
    } catch (error) {
      console.error("Error fetching assets:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter function
  useEffect(() => {
    let filtered = assets;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (asset) =>
          asset.barang.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
          asset.no_asset.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (selectedStatus) {
      filtered = filtered.filter(
        (asset) => asset.status_asset === selectedStatus
      );
    }

    // Filter by category (use relation name from Prisma schema)
    if (selectedCategory) {
      filtered = filtered.filter(
        (asset) => asset.barang.kategoribarang?.nama === selectedCategory
      );
    }

    setFilteredAssets(filtered);
  }, [assets, searchTerm, selectedStatus, selectedCategory]);

  const getCategories = () => {
    const categories = [
      ...new Set(assets.map((asset) => asset.barang.kategoribarang?.nama).filter(Boolean)),
    ];
    return categories.sort();
  };

  const getStatusColor = (status) => {
    const colors = {
      aktif: "bg-green-100 text-green-800 border-green-200",
      rusak: "bg-red-100 text-red-800 border-red-200",
      dijual: "bg-blue-100 text-blue-800 border-blue-200",
      hilang: "bg-gray-100 text-gray-800 border-gray-200",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("id-ID");
  };

  const getDepreciationStatus = (depreciation) => {
    if (depreciation.depreciationPercentage >= 100) {
      return { color: "text-red-600", label: "Habis Masa" };
    } else if (depreciation.depreciationPercentage >= 80) {
      return { color: "text-orange-600", label: "Mendekati Akhir" };
    } else if (depreciation.depreciationPercentage >= 50) {
      return { color: "text-yellow-600", label: "Setengah Masa" };
    } else {
      return { color: "text-green-600", label: "Masa Awal" };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Memuat data aset...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-black dark:text-white mb-2 transition-colors duration-300">
          Manajemen Aset & Depresiasi
        </h1>
        <p className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
          Kelola dan monitoring aset IT dengan perhitungan depresiasi
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Total Aset
          </h3>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {assets.length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Aset Aktif
          </h3>
          <p className="text-2xl font-bold text-green-600">
            {assets.filter((a) => a.status_asset === "aktif").length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Total Nilai (+ PPN)
          </h3>
          <p className="text-xl font-bold text-blue-600">
            {formatCurrency(
              assets.reduce(
                (sum, asset) =>
                  sum + parseFloat(asset.harga_beli_ppn || asset.harga_beli),
                0
              )
            )}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow border">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Nilai Buku
          </h3>
          <p className="text-xl font-bold text-purple-600">
            {formatCurrency(
              assets.reduce(
                (sum, asset) => sum + parseFloat(asset.depreciation.bookValue),
                0
              )
            )}
          </p>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border p-4 mb-6">
        <h2 className="text-lg font-semibold text-black dark:text-white mb-4">
          Filter & Pencarian
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Cari nama barang atau no asset..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="rusak">Rusak</option>
            <option value="dijual">Dijual</option>
            <option value="hilang">Hilang</option>
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Kategori</option>
            {getCategories().map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <button
            onClick={() => router.push("/barang")}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            + Tambah Aset
          </button>
        </div>
      </div>

      {/* Assets Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Aset
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Nilai Aset
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Depresiasi
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Detail
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    {searchTerm || selectedStatus || selectedCategory
                      ? "Tidak ada aset yang sesuai dengan filter"
                      : "Belum ada aset yang terdaftar"}
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => {
                  const depStatus = getDepreciationStatus(asset.depreciation);
                  return (
                    <tr
                      key={asset.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {asset.barang.nama}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {asset.no_asset} • {asset.barang.kategoribarang?.nama || "-"}
                          </div>
                          <div className="text-xs text-gray-400">
                            Dibeli: {formatDate(asset.tanggal_pembelian)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">
                          {formatCurrency(asset.harga_beli)}
                        </div>
                        {asset.harga_beli_ppn && (
                          <div className="text-sm text-gray-500">
                            + PPN: {formatCurrency(asset.harga_beli_ppn)}
                          </div>
                        )}
                        <div className="text-sm text-gray-500">
                          Nilai Buku:{" "}
                          {formatCurrency(asset.depreciation.bookValue)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">
                          {asset.depreciation.depreciationPercentage.toFixed(1)}
                          % terdepresiasi
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatCurrency(
                            asset.depreciation.depreciationPerMonth
                          )}
                          /bulan
                        </div>
                        <div
                          className={`text-xs font-medium ${depStatus.color}`}
                        >
                          {depStatus.label}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(
                            asset.status_asset
                          )}`}
                        >
                          {asset.status_asset}
                        </span>
                        {asset.lokasi && (
                          <div className="text-xs text-gray-500 mt-1">
                            📍 {asset.lokasi}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div>Umur: {asset.umur_ekonomis_bulan} bulan</div>
                        <div>
                          Sisa: {asset.depreciation.remainingMonths} bulan
                        </div>
                        {asset.pic_penanggung_jawab && (
                          <div className="text-xs">
                            PIC: {asset.pic_penanggung_jawab}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
