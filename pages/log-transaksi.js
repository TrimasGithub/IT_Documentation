import { useEffect, useState } from "react";

export default function LogTransaksi() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("semua"); // Filter untuk jenis transaksi

  useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await fetch("/api/logs");
        const data = await res.json();
        setLogs(data);
      } catch (error) {
        console.error("Error fetching logs:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "-";

    try {
      const date = new Date(dateString);

      // Check if date is valid
      if (isNaN(date.getTime())) {
        return "Invalid Date";
      }

      const dateOptions = {
        year: "numeric",
        month: "long",
        day: "numeric",
      };

      const timeOptions = {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      };

      const dateStr = date.toLocaleDateString("id-ID", dateOptions);
      const timeStr = date.toLocaleTimeString("id-ID", timeOptions);

      return `${dateStr} ${timeStr}`;
    } catch (error) {
      console.error("Error formatting date:", error);
      return "Invalid Date";
    }
  };

  const getJenisClass = (jenis) => {
    if (jenis === "Masuk") {
      return "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300";
    }
    if (jenis === "Masuk (Manual)" || jenis === "Masuk (Adjustment)") {
      return "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300";
    }
    if (jenis === "Keluar (Manual)" || jenis === "Keluar (Adjustment)") {
      return "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300";
    }
    return "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300";
  };

  const isIncomingTransaction = (jenis) => {
    return (
      jenis === "Masuk" ||
      jenis === "Masuk (Manual)" ||
      jenis === "Masuk (Adjustment)"
    );
  };

  const filteredLogs = logs.filter((log) => {
    if (filter === "semua") return true;
    if (filter === "masuk") return isIncomingTransaction(log.jenis);
    if (filter === "keluar") return !isIncomingTransaction(log.jenis);
    return true;
  });

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2 transition-colors duration-300">
          Log Transaksi
        </h1>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <p className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
            Riwayat semua transaksi barang masuk, keluar, dan adjustment manual
          </p>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Filter:
            </span>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="semua">Semua Transaksi</option>
              <option value="masuk">Barang Masuk</option>
              <option value="keluar">Barang Keluar</option>
            </select>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {filteredLogs.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Transaksi
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {
                filteredLogs.filter((log) => isIncomingTransaction(log.jenis))
                  .length
              }
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Barang Masuk
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {
                filteredLogs.filter((log) => !isIncomingTransaction(log.jenis))
                  .length
              }
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Barang Keluar
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-300">
            Keterangan Jenis Transaksi:
          </h3>
          <div className="flex flex-wrap gap-4 text-sm mb-3">
            <div className="flex items-center">
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 mr-2 transition-colors duration-300">
                Masuk
              </span>
              <span className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
                Barang masuk dari supplier
              </span>
            </div>
            <div className="flex items-center">
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 mr-2 transition-colors duration-300">
                Keluar
              </span>
              <span className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
                Barang keluar untuk karyawan
              </span>
            </div>
            <div className="flex items-center">
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 mr-2 transition-colors duration-300">
                Masuk (Manual)
              </span>
              <span className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
                Penambahan qty manual
              </span>
            </div>
            <div className="flex items-center">
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 mr-2 transition-colors duration-300">
                Keluar (Manual)
              </span>
              <span className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
                Pengurangan qty manual
              </span>
            </div>
          </div>
          <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Keterangan Status Penggunaan:
            </h4>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center">
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 mr-2">
                  Dipakai Permanen
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  Barang digunakan habis/rusak
                </span>
              </div>
              <div className="flex items-center">
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 mr-2">
                  Dipinjam Sementara
                </span>
                <span className="text-gray-600 dark:text-gray-400">
                  Barang dipinjam, bisa dikembalikan
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-300">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-blue-50 dark:bg-blue-900/30 text-gray-700 dark:text-gray-300 transition-colors duration-300">
              <tr>
                <th className="py-3 px-4 border-b border-gray-200 dark:border-gray-600 transition-colors duration-300">
                  Tanggal
                </th>
                <th className="py-3 px-4 border-b border-gray-200 dark:border-gray-600 transition-colors duration-300">
                  Jenis
                </th>
                <th className="py-3 px-4 border-b border-gray-200 dark:border-gray-600 transition-colors duration-300">
                  Barang
                </th>
                <th className="py-3 px-4 border-b border-gray-200 dark:border-gray-600 transition-colors duration-300">
                  Qty
                </th>
                <th className="py-3 px-4 border-b border-gray-200 dark:border-gray-600 transition-colors duration-300">
                  Info Stok
                </th>
                <th className="py-3 px-4 border-b border-gray-200 dark:border-gray-600 transition-colors duration-300">
                  Status Penggunaan
                </th>
                <th className="py-3 px-4 border-b border-gray-200 dark:border-gray-600 transition-colors duration-300">
                  Keterangan
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-8 px-4 text-center text-gray-500 dark:text-gray-400 transition-colors duration-300"
                  >
                    {filter === "semua"
                      ? "Belum ada data transaksi"
                      : `Belum ada data transaksi ${filter}`}
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, index) => (
                  <tr
                    key={`${log.jenis}-${log.id}`}
                    className={
                      index % 2 === 0
                        ? "bg-white dark:bg-gray-800"
                        : "bg-gray-50 dark:bg-gray-700/50"
                    }
                  >
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-gray-600 text-gray-900 dark:text-gray-100 transition-colors duration-300">
                      {formatDate(log.tanggal)}
                    </td>
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-gray-600 transition-colors duration-300">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium transition-colors duration-300 ${getJenisClass(
                          log.jenis
                        )}`}
                      >
                        {log.jenis}
                      </span>
                    </td>
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-gray-600 text-gray-900 dark:text-gray-100 transition-colors duration-300">
                      {log.barang}
                    </td>
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-gray-600 transition-colors duration-300">
                      <span
                        className={`font-medium transition-colors duration-300 ${
                          isIncomingTransaction(log.jenis)
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {isIncomingTransaction(log.jenis) ? "+" : "-"}
                        {log.qty}
                      </span>
                    </td>
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-gray-600 text-gray-900 dark:text-gray-100 transition-colors duration-300">
                      {log.stok_info ? (
                        <div className="text-xs">
                          {log.stok_info.stok_sebelum !== null && (
                            <div className="text-gray-600 dark:text-gray-400">
                              Sebelum:{" "}
                              <span className="font-medium">
                                {log.stok_info.stok_sebelum}
                              </span>
                            </div>
                          )}
                          <div className="text-blue-600 dark:text-blue-400">
                            Saat ini:{" "}
                            <span className="font-medium">
                              {log.stok_info.stok_saat_ini}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-gray-600 transition-colors duration-300">
                      {log.status_penggunaan ? (
                        <div className="flex flex-col gap-1">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              log.status_penggunaan === "Dipakai Permanen"
                                ? "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
                                : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300"
                            }`}
                          >
                            {log.status_penggunaan}
                          </span>
                          {log.kondisi_barang && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              Kondisi: {log.kondisi_barang}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4 border-b border-gray-100 dark:border-gray-600 text-gray-900 dark:text-gray-100 transition-colors duration-300">
                      {log.remark || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
