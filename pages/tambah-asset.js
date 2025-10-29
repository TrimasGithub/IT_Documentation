import { useEffect, useState } from "react";
import PropTypes from "prop-types";

export default function FormAsset() {
  const [form, setForm] = useState({
    nama: "",
    kategoriId: "",
    no_asset: "",
    tanggal_pembelian: "",
    harga_beli: "",
    harga_beli_ppn: "",
    umur_ekonomis_bulan: 36, // default 3 tahun
    metode_depresiasi: "straight_line",
    nilai_residu: 0,
    lokasi: "",
    pic_penanggung_jawab: "",
    status_asset: "aktif",
  });

  const [kategoriList, setKategoriList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchKategori() {
      const res = await fetch("/api/kategori-barang");
      const data = await res.json();
      setKategoriList(data);
    }
    fetchKategori();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const newForm = { ...form, [name]: value };

    // Auto calculate PPN if harga_beli changes
    if (name === "harga_beli" && value) {
      const hargaBeli = parseFloat(value);
      const hargaBeliPPN = hargaBeli * 1.11; // Add 11% PPN
      newForm.harga_beli_ppn = hargaBeliPPN.toFixed(2);
    }

    setForm(newForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const assetData = {
        nama: form.nama,
        kategoriId: parseInt(form.kategoriId),
        no_asset: form.no_asset,
        tanggal_pembelian: new Date(form.tanggal_pembelian).toISOString(),
        harga_beli: parseFloat(form.harga_beli),
        harga_beli_ppn: parseFloat(form.harga_beli_ppn),
        umur_ekonomis_bulan: parseInt(form.umur_ekonomis_bulan),
        metode_depresiasi: form.metode_depresiasi,
        nilai_residu: parseFloat(form.nilai_residu),
        lokasi: form.lokasi || null,
        pic_penanggung_jawab: form.pic_penanggung_jawab || null,
        status_asset: form.status_asset,
      };

      const res = await fetch("/api/assets/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assetData),
      });

      if (res.ok) {
        alert("Asset berhasil ditambahkan");
        setForm({
          nama: "",
          kategoriId: "",
          no_asset: "",
          tanggal_pembelian: "",
          harga_beli: "",
          harga_beli_ppn: "",
          umur_ekonomis_bulan: 36,
          metode_depresiasi: "straight_line",
          nilai_residu: 0,
          lokasi: "",
          pic_penanggung_jawab: "",
          status_asset: "aktif",
        });
      } else {
        const error = await res.json();
        const detail = error.error ? `: ${error.error}` : "";
        alert(`Gagal menambahkan asset: ${error.message}${detail}`);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Terjadi kesalahan saat menambahkan asset");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    if (!value) return "";
    return parseFloat(value).toLocaleString("id-ID");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 transition-colors duration-300">
      <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-8 shadow-enhanced rounded-lg transition-all duration-300 hover:shadow-xl border border-gray-200 dark:border-gray-700">
        <div className="mb-6">
          <h1 className="text-3xl font-semibold text-center text-gray-800 dark:text-gray-200 transition-colors duration-200">
            Tambah Asset Baru
          </h1>
          <p className="text-center text-gray-600 dark:text-gray-400 mt-2">
            Tambahkan asset IT yang perlu didepresiasi
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Asset Info */}
          <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-6 space-y-4 bg-blue-50 dark:bg-blue-900/20">
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">
              📋 Informasi Dasar Asset
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                name="nama"
                label="Nama Asset"
                value={form.nama}
                onChange={handleChange}
                required
                placeholder="Contoh: Laptop Dell Latitude 5520"
              />

              <Input
                name="no_asset"
                label="No Asset"
                value={form.no_asset}
                onChange={handleChange}
                required
                placeholder="Contoh: LT001, PC001, SV001"
              />

              <div>
                <label
                  htmlFor="kategoriId"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Kategori <span className="text-red-500">*</span>
                </label>
                <select
                  id="kategoriId"
                  name="kategoriId"
                  value={form.kategoriId}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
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

              <div>
                <label
                  htmlFor="status_asset"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Status Asset <span className="text-red-500">*</span>
                </label>
                <select
                  id="status_asset"
                  name="status_asset"
                  value={form.status_asset}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  required
                >
                  <option value="aktif">Aktif</option>
                  <option value="rusak">Rusak</option>
                  <option value="dijual">Dijual</option>
                  <option value="hilang">Hilang</option>
                </select>
              </div>
            </div>
          </div>

          {/* Financial Info */}
          <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-6 space-y-4 bg-green-50 dark:bg-green-900/20">
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">
              💰 Informasi Keuangan
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                name="tanggal_pembelian"
                label="Tanggal Pembelian"
                type="date"
                value={form.tanggal_pembelian}
                onChange={handleChange}
                required
              />

              <Input
                name="harga_beli"
                label="Harga Beli (Rp)"
                type="number"
                step="0.01"
                value={form.harga_beli}
                onChange={handleChange}
                required
                placeholder="Masukkan harga beli"
              />

              <div>
                <label
                  htmlFor="harga_beli_ppn"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Harga Beli + PPN 11% (Otomatis){" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  id="harga_beli_ppn"
                  name="harga_beli_ppn"
                  type="number"
                  step="0.01"
                  value={form.harga_beli_ppn}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-100 cursor-not-allowed"
                  placeholder="Akan dihitung otomatis"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Dihitung otomatis: Harga Beli × 1.11
                </p>
              </div>

              <Input
                name="nilai_residu"
                label="Nilai Residu (Rp)"
                type="number"
                step="0.01"
                value={form.nilai_residu}
                onChange={handleChange}
                placeholder="Nilai sisa setelah habis masa ekonomis"
              />
            </div>
          </div>

          {/* Depreciation Info */}
          <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-6 space-y-4 bg-yellow-50 dark:bg-yellow-900/20">
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">
              📊 Informasi Depresiasi
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                name="umur_ekonomis_bulan"
                label="Umur Ekonomis (Bulan)"
                type="number"
                value={form.umur_ekonomis_bulan}
                onChange={handleChange}
                required
                placeholder="Contoh: 36 (untuk 3 tahun)"
              />

              <div>
                <label
                  htmlFor="metode_depresiasi"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Metode Depresiasi
                </label>
                <select
                  id="metode_depresiasi"
                  name="metode_depresiasi"
                  value={form.metode_depresiasi}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="straight_line">
                    Garis Lurus (Straight Line)
                  </option>
                  <option value="declining_balance">Saldo Menurun</option>
                </select>
              </div>
            </div>
          </div>

          {/* Location & PIC Info */}
          <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-6 space-y-4 bg-purple-50 dark:bg-purple-900/20">
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">
              📍 Lokasi & Penanggung Jawab
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                name="lokasi"
                label="Lokasi"
                value={form.lokasi}
                onChange={handleChange}
                placeholder="Contoh: Office IT Department, Server Room"
              />

              <Input
                name="pic_penanggung_jawab"
                label="PIC Penanggung Jawab"
                value={form.pic_penanggung_jawab}
                onChange={handleChange}
                placeholder="Nama penanggung jawab asset"
              />
            </div>
          </div>

          {/* Preview perhitungan depresiasi */}
          {form.harga_beli && form.umur_ekonomis_bulan && (
            <div className="border border-green-300 dark:border-green-600 rounded-lg p-6 bg-green-50 dark:bg-green-900/20">
              <h4 className="font-medium text-green-800 dark:text-green-200 mb-4">
                💡 Preview Perhitungan Depresiasi:
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <p className="text-green-700 dark:text-green-300">
                    <strong>Harga Beli:</strong> Rp{" "}
                    {formatCurrency(form.harga_beli)}
                  </p>
                  <p className="text-green-700 dark:text-green-300">
                    <strong>Harga Beli + PPN:</strong> Rp{" "}
                    {formatCurrency(form.harga_beli_ppn)}
                  </p>
                  <p className="text-green-700 dark:text-green-300">
                    <strong>Nilai Residu:</strong> Rp{" "}
                    {formatCurrency(form.nilai_residu)}
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-green-700 dark:text-green-300">
                    <strong>Depresiasi per bulan:</strong> Rp{" "}
                    {formatCurrency(
                      (parseFloat(form.harga_beli_ppn || form.harga_beli) -
                        parseFloat(form.nilai_residu)) /
                        parseInt(form.umur_ekonomis_bulan)
                    )}
                  </p>
                  <p className="text-green-700 dark:text-green-300">
                    <strong>Depresiasi per tahun:</strong> Rp{" "}
                    {formatCurrency(
                      ((parseFloat(form.harga_beli_ppn || form.harga_beli) -
                        parseFloat(form.nilai_residu)) /
                        parseInt(form.umur_ekonomis_bulan)) *
                        12
                    )}
                  </p>
                  <p className="text-green-700 dark:text-green-300">
                    <strong>Umur ekonomis:</strong> {form.umur_ekonomis_bulan}{" "}
                    bulan ({(form.umur_ekonomis_bulan / 12).toFixed(1)} tahun)
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 px-6 text-lg font-medium transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg hover:shadow-blue-200 dark:hover:shadow-blue-900/50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Menyimpan..." : "Simpan Asset"}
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
