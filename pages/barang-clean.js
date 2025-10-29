import { useEffect, useState } from "react";
import PropTypes from "prop-types";

export default function FormBarang() {
  const [form, setForm] = useState({
    nama: "",
    stok_minimum: 3,
    kategoriId: "",
  });

  const [kategoriList, setKategoriList] = useState([]);

  useEffect(() => {
    async function fetchKategori() {
      const res = await fetch("/api/kategori-barang");
      const data = await res.json();
      setKategoriList(data);
    }
    fetchKategori();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const barangData = {
      nama: form.nama,
      stok_minimum: parseInt(form.stok_minimum),
      kategoriId: parseInt(form.kategoriId),
      is_asset: false, // Selalu false untuk barang biasa
    };

    const res = await fetch("/api/barang", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(barangData),
    });

    if (res.ok) {
      alert("Barang berhasil ditambahkan");
      setForm({ nama: "", stok_minimum: 3, kategoriId: "" });
    } else {
      const error = await res.json();
      alert(`Gagal menambahkan barang: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 transition-colors duration-300">
      <div className="max-w-xl mx-auto bg-white dark:bg-gray-800 p-8 shadow-enhanced rounded-lg transition-all duration-300 hover:shadow-xl border border-gray-200 dark:border-gray-700">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-center text-gray-800 dark:text-gray-200 transition-colors duration-200">
            Tambah Barang Baru
          </h1>
          <p className="text-center text-gray-600 dark:text-gray-400 mt-2">
            Untuk barang inventory biasa (bukan asset)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            name="nama"
            label="Nama Barang"
            value={form.nama}
            onChange={handleChange}
            required
            placeholder="Contoh: Mouse Wireless, Keyboard, USB Cable"
          />

          <Input
            name="stok_minimum"
            label="Stok Minimum"
            type="number"
            value={form.stok_minimum}
            onChange={handleChange}
            required
            placeholder="Minimal stok yang harus tersedia"
          />

          <div>
            <label
              htmlFor="kategoriId"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-200"
            >
              Kategori <span className="text-red-500">*</span>
            </label>
            <select
              id="kategoriId"
              name="kategoriId"
              value={form.kategoriId}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-400 dark:hover:border-blue-500"
              required
            >
              <option value="">Pilih kategori</option>
              {kategoriList.map((kat) => (
                <option key={kat.id} value={kat.id}>
                  {kat.nama}
                </option>
              ))}
            </select>
          </div>

          {/* Info box */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <div className="flex items-start">
              <div className="text-blue-500 mr-3 mt-0.5">ℹ️</div>
              <div>
                <h4 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-1">
                  Catatan Penting
                </h4>
                <p className="text-sm text-blue-700 dark:text-blue-400">
                  Form ini hanya untuk barang inventory biasa. Untuk Asset IT
                  yang perlu didepresiasi, gunakan menu{" "}
                  <strong>"Tambah Asset"</strong> di sidebar.
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary w-full py-3 px-6 text-lg font-medium transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg hover:shadow-blue-200 dark:hover:shadow-blue-900/50"
          >
            Simpan Barang
          </button>
        </form>
      </div>
    </div>
  );
}

function Input({
  name,
  label,
  type = "text",
  value,
  onChange,
  required = false,
  step,
  placeholder,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-200"
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        step={step}
        placeholder={placeholder}
        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-400 dark:hover:border-blue-500"
        required={required}
      />
    </div>
  );
}

// PropTypes for Input component
Input.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  type: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onChange: PropTypes.func.isRequired,
  required: PropTypes.bool,
  step: PropTypes.string,
  placeholder: PropTypes.string,
};
