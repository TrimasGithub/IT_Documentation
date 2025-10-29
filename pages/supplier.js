import { useEffect, useState } from "react";

export default function SupplierPage() {
  const [nama, setNama] = useState("");
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    const res = await fetch("/api/supplier");
    const data = await res.json();
    setSuppliers(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/supplier", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama }),
    });

    if (res.ok) {
      setNama("");
      fetchSuppliers();
      alert("Supplier berhasil ditambahkan");
    } else {
      alert("Gagal menambahkan supplier");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 transition-colors duration-300">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Form Input */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-enhanced border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-xl">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200 transition-colors duration-200">
            Tambah Supplier Baru
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-200">
                Nama Supplier
              </label>
              <input
                type="text"
                name="nama"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-400 dark:hover:border-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-md transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg"
            >
              Simpan Supplier
            </button>
          </form>
        </div>

        {/* Tabel Supplier */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-enhanced border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-xl">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200 transition-colors duration-200">
            Daftar Supplier
          </h2>
          <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-600">
            <table className="w-full table-auto text-sm">
              <thead className="bg-blue-100 dark:bg-blue-900/30 text-gray-700 dark:text-gray-300">
                <tr>
                  <th className="py-3 px-4 text-left font-medium">#</th>
                  <th className="py-3 px-4 text-left font-medium">
                    Nama Supplier
                  </th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s, i) => (
                  <tr
                    key={s.id}
                    className={`border-b border-gray-100 dark:border-gray-600 table-row-hover transition-all duration-300 ease-in-out ${
                      i % 2 === 0
                        ? "bg-white dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:shadow-md"
                        : "bg-gray-50 dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:shadow-md"
                    }`}
                  >
                    <td className="py-3 px-4 text-gray-900 dark:text-gray-100 transition-colors duration-200">
                      {i + 1}
                    </td>
                    <td className="py-3 px-4 text-gray-900 dark:text-gray-100 transition-colors duration-200">
                      {s.nama}
                    </td>
                  </tr>
                ))}
                {suppliers.length === 0 && (
                  <tr className="bg-white dark:bg-gray-800">
                    <td
                      colSpan="2"
                      className="text-center py-8 text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-600 transition-colors duration-200"
                    >
                      Belum ada supplier
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
