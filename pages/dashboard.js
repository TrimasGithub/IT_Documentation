import { useEffect, useState } from "react";

export default function Dashboard() {
  const [barangList, setBarangList] = useState([]);
  const [filteredBarang, setFilteredBarang] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [assetDashboard, setAssetDashboard] = useState(null);

  // Modal state for editing quantity
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedBarang, setSelectedBarang] = useState(null);
  const [editForm, setEditForm] = useState({
    qty: 0,
    keterangan: "",
  });

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedKategori, setSelectedKategori] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  useEffect(() => {
    async function fetchData() {
      // Fetch barang
      const resBarang = await fetch("/api/dashboard-barang");
      const dataBarang = await resBarang.json();
      // Ensure we always store an array: backend might return { data: [...] } or null
      const barangArray = Array.isArray(dataBarang)
        ? dataBarang
        : dataBarang && Array.isArray(dataBarang.data)
        ? dataBarang.data
        : [];
      setBarangList(barangArray);
      setFilteredBarang(barangArray);

      // Fetch kategori
      const resKategori = await fetch("/api/kategori-barang");
      const dataKategori = await resKategori.json();
      setKategoriList(dataKategori);

      // Fetch asset dashboard
      try {
        const resAsset = await fetch("/api/assets/dashboard");
        const dataAsset = await resAsset.json();
        setAssetDashboard(dataAsset);
      } catch (error) {
        console.error("Error fetching asset dashboard:", error);
      }
    }
    fetchData();
  }, []);

  // Filter function
  useEffect(() => {
    let filtered = barangList;

    // Filter by search term (nama barang)
    if (searchTerm) {
      filtered = filtered.filter((barang) =>
        barang.nama.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by kategori (use relation name from Prisma schema)
    if (selectedKategori) {
      filtered = filtered.filter(
        (barang) => barang.kategoribarang?.id?.toString() === selectedKategori
      );
    }

    // Filter by status
    if (selectedStatus) {
      filtered = filtered.filter((barang) => {
        let status;
        if (barang.qty < barang.stok_minimum) {
          status = "kritis";
        } else if (barang.qty === barang.stok_minimum) {
          status = "minimum";
        } else {
          status = "aman";
        }
        return status === selectedStatus;
      });
    }

    setFilteredBarang(filtered);
  }, [barangList, searchTerm, selectedKategori, selectedStatus]);

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedKategori("");
    setSelectedStatus("");
  };

  // Handle edit quantity
  // eslint-disable-next-line no-unused-vars
  const handleEditClick = (barang) => {
    setSelectedBarang(barang);
    setEditForm({
      qty: barang.qty,
      keterangan: "",
    });
    setShowEditModal(true);
  };

  // eslint-disable-next-line no-unused-vars
  const handleEditSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`/api/barang/${selectedBarang.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          qty: parseInt(editForm.qty),
          keterangan: editForm.keterangan,
        }),
      });

        if (response.ok) {
        // Refresh data
        const resBarang = await fetch("/api/dashboard-barang");
        const dataBarang = await resBarang.json();
        const barangArray = Array.isArray(dataBarang)
          ? dataBarang
          : dataBarang && Array.isArray(dataBarang.data)
          ? dataBarang.data
          : [];
        setBarangList(barangArray);
        setFilteredBarang(barangArray);

        setShowEditModal(false);
        setSelectedBarang(null);
        setEditForm({ qty: 0, keterangan: "" });
        alert("Quantity berhasil diupdate!");
      } else {
        const error = await response.json();
        alert(`Gagal mengupdate quantity: ${error.error}`);
      }
    } catch (error) {
      console.error("Error updating quantity:", error);
      alert("Terjadi kesalahan saat mengupdate quantity");
    }
  };

  // eslint-disable-next-line no-unused-vars
  const handleCloseModal = () => {
    setShowEditModal(false);
    setSelectedBarang(null);
    setEditForm({ qty: 0, keterangan: "" });
  };

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-black dark:text-white mb-2 transition-colors duration-300">
          Dashboard Stok Barang
        </h1>
        <p className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
          Monitoring stok dan inventory barang
        </p>
      </div>

      {/* Legend Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6 transition-colors duration-300">
        <h2 className="text-lg font-semibold text-black dark:text-white mb-3 transition-colors duration-300">
          Keterangan Status Stok
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg transition-colors duration-200 ease-out hover:bg-green-100 dark:hover:bg-green-900/30 cursor-pointer">
            <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            <div>
              <span className="font-medium text-green-800 dark:text-green-300">
                Aman
              </span>
              <p className="text-sm text-green-700 dark:text-green-400">
                Stok di atas minimum
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg transition-colors duration-200 ease-out hover:bg-yellow-100 dark:hover:bg-yellow-900/30 cursor-pointer">
            <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
            <div>
              <span className="font-medium text-yellow-800 dark:text-yellow-300">
                Minimum
              </span>
              <p className="text-sm text-yellow-700 dark:text-yellow-400">
                Stok tepat minimum
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg transition-colors duration-200 ease-out hover:bg-red-100 dark:hover:bg-red-900/30 cursor-pointer">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <div>
              <span className="font-medium text-red-800 dark:text-red-300">
                Kritis
              </span>
              <p className="text-sm text-red-700 dark:text-red-400">
                Stok di bawah minimum
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Asset Dashboard Section */}
      {assetDashboard && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6 transition-colors duration-300">
          <h2 className="text-lg font-semibold text-black dark:text-white mb-4 transition-colors duration-300">
            📊 Dashboard Aset & Depresiasi
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Total Nilai Aset */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    📈 Total Nilai Aset
                  </p>
                  <p className="text-2xl font-bold text-blue-800 dark:text-blue-300">
                    Rp {assetDashboard.totalAssetValue.toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-400">
                    {assetDashboard.totalAssets} aset
                  </p>
                </div>
                <div className="text-blue-500 text-2xl">💰</div>
              </div>
            </div>

            {/* Nilai Buku Berjalan */}
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600 dark:text-green-400">
                    📊 Nilai Buku Berjalan
                  </p>
                  <p className="text-2xl font-bold text-green-800 dark:text-green-300">
                    Rp {assetDashboard.totalBookValue.toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400">
                    {(100 - assetDashboard.depreciationPercentage).toFixed(1)}%
                    dari nilai awal
                  </p>
                </div>
                <div className="text-green-500 text-2xl">📋</div>
              </div>
            </div>

            {/* Depresiasi Bulan Ini */}
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600 dark:text-orange-400">
                    🔄 Depresiasi Bulan Ini
                  </p>
                  <p className="text-2xl font-bold text-orange-800 dark:text-orange-300">
                    Rp{" "}
                    {assetDashboard.totalDepreciationThisMonth.toLocaleString(
                      "id-ID"
                    )}
                  </p>
                  <p className="text-xs text-orange-600 dark:text-orange-400">
                    Per bulan
                  </p>
                </div>
                <div className="text-orange-500 text-2xl">📉</div>
              </div>
            </div>

            {/* Aset Mendekati Akhir Masa */}
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-600 dark:text-red-400">
                    ⚠️ Aset Mendekati Akhir
                  </p>
                  <p className="text-2xl font-bold text-red-800 dark:text-red-300">
                    {assetDashboard.assetsNearingEnd}
                  </p>
                  <p className="text-xs text-red-600 dark:text-red-400">
                    Dalam 6 bulan
                  </p>
                </div>
                <div className="text-red-500 text-2xl">⏰</div>
              </div>
            </div>
          </div>

          {/* Asset by Category */}
          {Object.keys(assetDashboard.assetsByCategory).length > 0 && (
            <div className="mt-4">
              <h3 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">
                Aset per Kategori
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.entries(assetDashboard.assetsByCategory).map(
                  ([category, data]) => (
                    <div
                      key={category}
                      className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
                    >
                      <p className="font-medium text-gray-800 dark:text-gray-200 text-sm">
                        {category}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {data.count} aset • Rp{" "}
                        {data.totalBookValue.toLocaleString("id-ID")}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6 transition-colors duration-300">
        <h2 className="text-lg font-semibold text-black dark:text-white mb-4 transition-colors duration-300">
          Filter & Pencarian
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search Input */}
          <div>
            <label
              htmlFor="searchInput"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300"
            >
              Cari Nama Barang
            </label>
            <input
              id="searchInput"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Masukkan nama barang..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ease-out hover:border-blue-400 dark:hover:border-blue-500"
            />
          </div>

          {/* Kategori Filter */}
          <div>
            <label
              htmlFor="kategoriSelect"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300"
            >
              Kategori
            </label>
            <select
              id="kategoriSelect"
              value={selectedKategori}
              onChange={(e) => setSelectedKategori(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ease-out hover:border-blue-400 dark:hover:border-blue-500"
            >
              <option value="">Semua Kategori</option>
              {kategoriList.map((kategori) => (
                <option key={kategori.id} value={kategori.id}>
                  {kategori.nama}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label
              htmlFor="statusSelect"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300"
            >
              Status Stok
            </label>
            <select
              id="statusSelect"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ease-out hover:border-blue-400 dark:hover:border-blue-500"
            >
              <option value="">Semua Status</option>
              <option value="aman">Aman (Di atas minimum)</option>
              <option value="minimum">Minimum (Tepat minimum)</option>
              <option value="kritis">Kritis (Di bawah minimum)</option>
            </select>
          </div>

          {/* Reset Button */}
          <div className="flex items-end">
            <button
              onClick={resetFilters}
              className="w-full px-4 py-2 bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-700 text-white rounded-md transition-colors duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Reset Filter
            </button>
          </div>
        </div>

        {/* Filter Results Info */}
        <div className="mt-4 text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">
          Menampilkan {filteredBarang.length} dari {barangList.length} barang
          {(searchTerm || selectedKategori || selectedStatus) && (
            <span className="ml-2 text-blue-600 dark:text-blue-400">
              (dengan filter aktif)
            </span>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-enhanced border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 ease-out">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 text-gray-800 dark:text-gray-200 transition-colors duration-300">
              <tr>
                <th className="py-4 px-4 border-b border-blue-200 dark:border-blue-700/50 font-semibold">
                  Nama Barang
                </th>
                <th className="py-4 px-4 border-b border-blue-200 dark:border-blue-700/50 font-semibold">
                  Kategori
                </th>
                <th className="py-4 px-4 border-b border-blue-200 font-semibold">
                  Stok
                </th>
                <th className="py-4 px-4 border-b border-blue-200 font-semibold">
                  Stok Minimum
                </th>
                <th className="py-4 px-4 border-b border-blue-200 font-semibold">
                  Status
                </th>
                <th className="py-4 px-4 border-b border-blue-200 font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {(Array.isArray(filteredBarang) ? filteredBarang : []).map((barang, index) => {
                // Determine row color based on stock status
                let rowBgClass = "";
                let textClass = "";

                if (barang.qty < barang.stok_minimum) {
                  // Red: Below minimum stock
                  rowBgClass =
                    "bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors duration-200 ease-out";
                  textClass = "text-red-800 dark:text-red-300";
                } else if (barang.qty === barang.stok_minimum) {
                  // Yellow: At minimum stock
                  rowBgClass =
                    "bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors duration-200 ease-out";
                  textClass = "text-yellow-800 dark:text-yellow-300";
                } else {
                  // Green: Above minimum stock
                  rowBgClass =
                    "bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors duration-200 ease-out";
                  textClass = "text-green-800 dark:text-green-300";
                }

                return (
                  <tr
                    key={barang.id}
                    className={`${rowBgClass} ${textClass} border-b border-gray-200 dark:border-gray-600 transition-all duration-200 ease-out hover:border-l-4 hover:border-blue-400 dark:hover:border-blue-500 cursor-pointer group`}
                  >
                    <td className="py-4 px-4 transition-colors duration-200 ease-out group-hover:font-medium group-hover:text-blue-700 dark:group-hover:text-blue-400">
                      {barang.nama}
                    </td>
                    <td className="py-4 px-4 transition-colors duration-200 ease-out group-hover:text-gray-700 dark:group-hover:text-gray-300">
                      {barang.kategoribarang?.nama || "-"}
                    </td>
                    <td className="py-4 px-4 transition-colors duration-200 ease-out font-semibold group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {barang.qty}
                    </td>
                    <td className="py-4 px-4 transition-colors duration-200 ease-out group-hover:text-gray-700 dark:group-hover:text-gray-300">
                      {barang.stok_minimum}
                    </td>
                    <td className="py-4 px-4 font-bold transition-colors duration-200 ease-out">
                      {(() => {
                        if (barang.qty < barang.stok_minimum) return "Kritis";
                        if (barang.qty === barang.stok_minimum)
                          return "Minimum";
                        return "Aman";
                      })()}
                    </td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleEditClick(barang)}
                        className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ease-out hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                      >
                        Edit Qty
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredBarang.length === 0 && barangList.length > 0 && (
                <tr className="bg-gray-100 dark:bg-gray-700 transition-colors duration-300">
                  <td
                    colSpan="6"
                    className="text-center py-8 text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-600 transition-colors duration-300"
                  >
                    Tidak ada barang yang sesuai dengan filter
                  </td>
                </tr>
              )}
              {barangList.length === 0 && (
                <tr className="bg-white dark:bg-gray-800 transition-colors duration-300">
                  <td
                    colSpan="6"
                    className="text-center py-8 text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-600 transition-colors duration-300"
                  >
                    Tidak ada data barang
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Edit Quantity */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black dark:bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 transition-opacity duration-200">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 shadow-2xl border border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100 transition-colors duration-300">
              Edit Quantity - {selectedBarang?.nama}
            </h3>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="currentQty"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300"
                >
                  Quantity Saat Ini
                </label>
                <input
                  id="currentQty"
                  type="number"
                  value={selectedBarang?.qty || 0}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors duration-300"
                />
              </div>

              <div>
                <label
                  htmlFor="newQty"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300"
                >
                  Quantity Baru
                </label>
                <input
                  id="newQty"
                  type="number"
                  min="0"
                  value={editForm.qty}
                  onChange={(e) =>
                    setEditForm({ ...editForm, qty: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ease-out hover:border-blue-400 dark:hover:border-blue-500"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="keterangan"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300"
                >
                  Keterangan
                </label>
                <textarea
                  id="keterangan"
                  value={editForm.keterangan}
                  onChange={(e) =>
                    setEditForm({ ...editForm, keterangan: e.target.value })
                  }
                  placeholder="Alasan perubahan quantity (contoh: Karyawan A tidak lagi menggunakan barang ini)"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ease-out hover:border-blue-400 dark:hover:border-blue-500"
                  rows="3"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-700 text-white rounded-md transition-colors duration-200 ease-out"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-md transition-colors duration-200 ease-out"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
