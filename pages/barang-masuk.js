import { useState, useEffect } from "react";
import Link from "next/link";
import SearchableDropdown from "../components/SearchableDropdown";

export default function BarangMasuk() {
  const [barangList, setBarangList] = useState([]);
  const [supplierList, setSupplierList] = useState([]);

  const [form, setForm] = useState({
    pr_no: "",
    gl_acc: "",
    supplier: "",
    supplier_lainnya: "",
    requester: "",
    nama_barang: "",
    qty: "",
    harga_satuan: "",
    remark: "",
  });

  // State untuk PPN toggle
  const [isPpnEnabled, setIsPpnEnabled] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const [barangRes, supplierRes] = await Promise.all([
        fetch("/api/barang"),
        fetch("/api/supplier"),
      ]);
      const barangData = await barangRes.json();
      const supplierData = await supplierRes.json();

      setBarangList(barangData);
      setSupplierList(supplierData);
    }

    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Calculate total price automatically
  const calculateTotalPrice = () => {
    const qty = parseFloat(form.qty) || 0;
    const hargaSatuan = parseFloat(form.harga_satuan) || 0;
    return qty * hargaSatuan;
  };

  const finalForm = {
    pr_no: form.pr_no,
    gl_acc: form.gl_acc,
    requester: form.requester,
    remark: form.remark,
    qty: parseInt(form.qty),
    harga_satuan: parseFloat(form.harga_satuan) || 0,
    harga_total:
      (parseInt(form.qty) || 0) * (parseFloat(form.harga_satuan) || 0),
    ppn_11: isPpnEnabled
      ? (parseInt(form.qty) || 0) * (parseFloat(form.harga_satuan) || 0) * 0.11
      : 0,
    total_dengan_ppn: isPpnEnabled
      ? (parseInt(form.qty) || 0) * (parseFloat(form.harga_satuan) || 0) * 1.11
      : (parseInt(form.qty) || 0) * (parseFloat(form.harga_satuan) || 0),
    barangId: parseInt(form.nama_barang),
    supplierId:
      form.supplier === "lainnya" && form.supplier_lainnya.trim() !== ""
        ? form.supplier_lainnya
        : parseInt(form.supplier),
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/barang-masuk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalForm),
      });

      if (res.ok) {
        alert("Data berhasil disimpan");
        setForm({
          pr_no: "",
          gl_acc: "",
          supplier: "",
          supplier_lainnya: "",
          requester: "",
          nama_barang: "",
          qty: "",
          harga_satuan: "",
          remark: "",
        });
        setIsPpnEnabled(true); // Reset PPN ke aktif
      } else {
        alert("Gagal menyimpan data");
      }
    } catch (err) {
      alert("Terjadi kesalahan");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-16 transition-colors duration-300">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header Navigation */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Barang Masuk - Single Entry
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Input satu barang per form
              </p>
            </div>
            <Link
              href="/barang-masuk-bulk"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Bulk Entry →
            </Link>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8 transition-colors duration-300">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* PPN Toggle */}
              <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center space-x-3">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPpnEnabled}
                      onChange={(e) => setIsPpnEnabled(e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                    <span className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                      Kenakan PPN 11%
                    </span>
                  </label>
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      isPpnEnabled
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                    }`}
                  >
                    {isPpnEnabled ? "PPN AKTIF" : "TANPA PPN"}
                  </div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                  {isPpnEnabled
                    ? "Barang akan dikenakan PPN 11%"
                    : "Barang akan disimpan tanpa PPN"}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Input
                  name="pr_no"
                  label="PR NO"
                  value={form.pr_no}
                  onChange={handleChange}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300">
                    GL ACC
                  </label>
                  <select
                    name="gl_acc"
                    value={form.gl_acc}
                    onChange={handleChange}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
                    required
                  >
                    <option value="">Pilih GL ACC</option>
                    <option value="6120710">6120710 Pembelian Stok</option>
                    <option value="6120415">6120415 Service</option>
                  </select>
                </div>

                <Input
                  name="requester"
                  label="Requester/Project/Location"
                  value={form.requester}
                  onChange={handleChange}
                />

                {/* Dropdown supplier */}
                <SearchableDropdown
                  name="supplier"
                  label="Supplier"
                  value={form.supplier}
                  onChange={handleChange}
                  options={supplierList}
                  placeholder="Pilih supplier"
                  searchPlaceholder="Cari supplier..."
                  allowCustom={true}
                  customOptionText="Supplier lain"
                  customOptionValue="lainnya"
                  required={true}
                />

                {/* Dropdown nama_barang */}
                <SearchableDropdown
                  name="nama_barang"
                  label="Nama Barang"
                  value={form.nama_barang}
                  onChange={handleChange}
                  options={barangList}
                  placeholder="Pilih barang"
                  searchPlaceholder="Cari barang..."
                  required={true}
                />

                <Input
                  name="qty"
                  label="Qty"
                  type="number"
                  value={form.qty}
                  onChange={handleChange}
                />

                <Input
                  name="harga_satuan"
                  label="Harga Satuan (Rp)"
                  type="number"
                  step="0.01"
                  value={form.harga_satuan}
                  onChange={handleChange}
                />

                {/* Display calculated total price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300">
                    Total Harga (Rp)
                  </label>
                  <div className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors duration-300">
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      minimumFractionDigits: 0,
                    }).format(
                      (parseFloat(form.qty) || 0) *
                        (parseFloat(form.harga_satuan) || 0)
                    )}
                  </div>
                </div>
              </div>

              {/* PPN and Total dengan PPN - full width row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300">
                    {isPpnEnabled ? "PPN 11% (Rp)" : "PPN (Tidak Dikenakan)"}
                  </label>
                  <div
                    className={`w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 transition-colors duration-300 ${
                      isPpnEnabled
                        ? "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300"
                        : "bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-500"
                    }`}
                  >
                    {isPpnEnabled
                      ? new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(
                          (parseFloat(form.qty) || 0) *
                            (parseFloat(form.harga_satuan) || 0) *
                            0.11
                        )
                      : "Rp 0"}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300">
                    {isPpnEnabled
                      ? "Total dengan PPN (Rp)"
                      : "Total Harga (Rp)"}
                  </label>
                  <div className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 font-semibold transition-colors duration-300">
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      minimumFractionDigits: 0,
                    }).format(
                      (parseFloat(form.qty) || 0) *
                        (parseFloat(form.harga_satuan) || 0) *
                        (isPpnEnabled ? 1.11 : 1)
                    )}
                  </div>
                </div>
              </div>

              {/* Supplier lainnya field - full width when visible */}
              {form.supplier === "lainnya" && (
                <div className="mt-4">
                  <Input
                    name="supplier_lainnya"
                    label="Masukkan Supplier Baru"
                    value={form.supplier_lainnya}
                    onChange={handleChange}
                  />
                </div>
              )}

              {/* Remark field - full width */}
              <div className="mt-4">
                <Input
                  name="remark"
                  label="Remark"
                  value={form.remark}
                  onChange={handleChange}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white py-3 px-6 rounded-lg transition-colors font-medium mt-6"
              >
                Simpan Data
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function Input({ name, label, type = "text", value, onChange, step }) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        step={step}
        value={value}
        onChange={onChange}
        className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
        required
      />
    </div>
  );
}
