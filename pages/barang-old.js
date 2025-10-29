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
            <label htmlFor="kategoriId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors duration-200">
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
                  Form ini hanya untuk barang inventory biasa. Untuk Asset IT yang perlu didepresiasi, 
                  gunakan menu <strong>"Tambah Asset"</strong> di sidebar.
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
            <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-6 space-y-4 bg-blue-50 dark:bg-blue-900/20">
              <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-4">
                Data Aset
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  name="no_asset"
                  label="No Asset"
                  value={assetForm.no_asset}
                  onChange={handleAssetChange}
                  required={form.is_asset}
                />

                <Input
                  name="tanggal_pembelian"
                  label="Tanggal Pembelian"
                  type="date"
                  value={assetForm.tanggal_pembelian}
                  onChange={handleAssetChange}
                  required={form.is_asset}
                />

                <Input
                  name="harga_beli"
                  label="Harga Beli (Rp)"
                  type="number"
                  step="0.01"
                  value={assetForm.harga_beli}
                  onChange={handleAssetChange}
                  required={form.is_asset}
                />

                <div>
                  <label
                    htmlFor="harga_beli_ppn"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    Harga Beli + PPN 11% (Otomatis) *
                  </label>
                  <input
                    id="harga_beli_ppn"
                    name="harga_beli_ppn"
                    type="number"
                    step="0.01"
                    value={assetForm.harga_beli_ppn}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-100 cursor-not-allowed"
                    placeholder="Akan dihitung otomatis"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Dihitung otomatis: Harga Beli × 1.11
                  </p>
                </div>

                <Input
                  name="umur_ekonomis_bulan"
                  label="Umur Ekonomis (Bulan)"
                  type="number"
                  value={assetForm.umur_ekonomis_bulan}
                  onChange={handleAssetChange}
                  required={form.is_asset}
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
                    value={assetForm.metode_depresiasi}
                    onChange={handleAssetChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="straight_line">
                      Garis Lurus (Straight Line)
                    </option>
                    <option value="declining_balance">Saldo Menurun</option>
                  </select>
                </div>

                <Input
                  name="nilai_residu"
                  label="Nilai Residu (Rp)"
                  type="number"
                  step="0.01"
                  value={assetForm.nilai_residu}
                  onChange={handleAssetChange}
                />

                <Input
                  name="lokasi"
                  label="Lokasi"
                  value={assetForm.lokasi}
                  onChange={handleAssetChange}
                />

                <Input
                  name="pic_penanggung_jawab"
                  label="PIC Penanggung Jawab"
                  value={assetForm.pic_penanggung_jawab}
                  onChange={handleAssetChange}
                />
              </div>

              {/* Preview perhitungan depresiasi */}
              {assetForm.harga_beli && assetForm.umur_ekonomis_bulan && (
                <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">
                    Preview Depresiasi:
                  </h4>
                  <div className="space-y-1 text-sm text-green-700 dark:text-green-300">
                    <p>
                      <strong>Harga Beli:</strong> Rp{" "}
                      {parseFloat(assetForm.harga_beli).toLocaleString("id-ID")}
                    </p>
                    <p>
                      <strong>Harga Beli + PPN:</strong> Rp{" "}
                      {parseFloat(assetForm.harga_beli_ppn || 0).toLocaleString(
                        "id-ID"
                      )}
                    </p>
                    <p>
                      <strong>Nilai Residu:</strong> Rp{" "}
                      {parseFloat(assetForm.nilai_residu).toLocaleString(
                        "id-ID"
                      )}
                    </p>
                    <p>
                      <strong>Depresiasi per bulan:</strong> Rp{" "}
                      {(
                        (parseFloat(
                          assetForm.harga_beli_ppn || assetForm.harga_beli
                        ) -
                          parseFloat(assetForm.nilai_residu)) /
                        parseInt(assetForm.umur_ekonomis_bulan)
                      ).toLocaleString("id-ID")}
                    </p>
                    <p>
                      <strong>Depresiasi per tahun:</strong> Rp{" "}
                      {(
                        ((parseFloat(
                          assetForm.harga_beli_ppn || assetForm.harga_beli
                        ) -
                          parseFloat(assetForm.nilai_residu)) /
                          parseInt(assetForm.umur_ekonomis_bulan)) *
                        12
                      ).toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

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
};
