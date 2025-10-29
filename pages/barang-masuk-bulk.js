import { useState, useEffect } from "react";
import Link from "next/link";
import SearchableDropdown from "../components/SearchableDropdown";

export default function BarangMasukBulk() {
  const [barangList, setBarangList] = useState([]);
  const [supplierList, setSupplierList] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form data untuk header PR
  const [prHeader, setPrHeader] = useState({
    pr_no: "",
    gl_acc: "",
    requester: "",
    remark: "",
  });

  // State untuk PPN toggle
  const [isPpnEnabled, setIsPpnEnabled] = useState(true);

  // Array untuk menyimpan multiple items
  const [items, setItems] = useState([
    {
      id: 1,
      nama_barang: "",
      supplier: "",
      supplier_lainnya: "",
      qty: "",
      harga_satuan: "",
    },
  ]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [barangRes, supplierRes] = await Promise.all([
          fetch("/api/barang"),
          fetch("/api/supplier"),
        ]);
        const barangData = await barangRes.json();
        const supplierData = await supplierRes.json();

        setBarangList(barangData);
        setSupplierList(supplierData);
      } catch (error) {
        console.error("Error fetching data:", error);
        alert("Gagal memuat data. Silakan refresh halaman.");
      }
    }

    fetchData();
  }, []);

  const handlePrHeaderChange = (e) => {
    setPrHeader({ ...prHeader, [e.target.name]: e.target.value });
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    updatedItems[index][field] = value;
    setItems(updatedItems);
  };

  const addItem = () => {
    const newId = Math.max(...items.map((item) => item.id)) + 1;
    setItems([
      ...items,
      {
        id: newId,
        nama_barang: "",
        supplier: "",
        supplier_lainnya: "",
        qty: "",
        harga_satuan: "",
      },
    ]);
  };

  const removeItem = (index) => {
    if (items.length > 1) {
      const updatedItems = items.filter((_, i) => i !== index);
      setItems(updatedItems);
    }
  };

  const calculateItemTotal = (qty, hargaSatuan) => {
    const q = parseFloat(qty) || 0;
    const h = parseFloat(hargaSatuan) || 0;
    return q * h;
  };

  const calculateGrandTotal = () => {
    return items.reduce((total, item) => {
      return total + calculateItemTotal(item.qty, item.harga_satuan);
    }, 0);
  };

  const calculateTotalPPN = () => {
    if (!isPpnEnabled) return 0;
    return calculateGrandTotal() * 0.11;
  };

  const calculateTotalWithPPN = () => {
    if (!isPpnEnabled) return calculateGrandTotal();
    return calculateGrandTotal() * 1.11;
  };

  const validateForm = () => {
    // Validasi header PR
    if (!prHeader.pr_no.trim()) {
      alert("PR NO wajib diisi");
      return false;
    }
    if (!prHeader.gl_acc) {
      alert("GL ACC wajib dipilih");
      return false;
    }
    if (!prHeader.requester.trim()) {
      alert("Requester wajib diisi");
      return false;
    }

    // Validasi items
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.nama_barang) {
        alert(`Item ${i + 1}: Nama barang wajib dipilih`);
        return false;
      }
      if (!item.supplier) {
        alert(`Item ${i + 1}: Supplier wajib dipilih`);
        return false;
      }
      if (item.supplier === "lainnya" && !item.supplier_lainnya.trim()) {
        alert(`Item ${i + 1}: Nama supplier lainnya wajib diisi`);
        return false;
      }
      if (!item.qty || parseFloat(item.qty) <= 0) {
        alert(`Item ${i + 1}: Qty harus lebih dari 0`);
        return false;
      }
      if (!item.harga_satuan || parseFloat(item.harga_satuan) <= 0) {
        alert(`Item ${i + 1}: Harga satuan harus lebih dari 0`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Siapkan data untuk dikirim ke API
      const bulkData = {
        prHeader,
        isPpnEnabled, // Tambahkan flag PPN
        items: items.map((item) => ({
          ...item,
          qty: parseInt(item.qty),
          harga_satuan: parseFloat(item.harga_satuan),
          harga_total: calculateItemTotal(item.qty, item.harga_satuan),
          ppn_11: isPpnEnabled
            ? calculateItemTotal(item.qty, item.harga_satuan) * 0.11
            : 0,
          total_dengan_ppn: isPpnEnabled
            ? calculateItemTotal(item.qty, item.harga_satuan) * 1.11
            : calculateItemTotal(item.qty, item.harga_satuan),
        })),
      };

      const res = await fetch("/api/barang-masuk/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bulkData),
      });

      if (res.ok) {
        alert("Semua data berhasil disimpan");
        // Reset form
        setPrHeader({
          pr_no: "",
          gl_acc: "",
          requester: "",
          remark: "",
        });
        setIsPpnEnabled(true); // Reset PPN ke aktif
        setItems([
          {
            id: 1,
            nama_barang: "",
            supplier: "",
            supplier_lainnya: "",
            qty: "",
            harga_satuan: "",
          },
        ]);
      } else {
        const errorData = await res.json();
        alert(`Gagal menyimpan data: ${errorData.error || "Unknown error"}`);
      }
    } catch (err) {
      console.error("Submit error:", err);
      alert("Terjadi kesalahan saat menyimpan data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-16 transition-colors duration-300">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header Navigation */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Barang Masuk - Bulk Entry
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Input multiple barang dengan PR yang sama dan supplier berbeda
              </p>
            </div>
            <Link
              href="/barang-masuk"
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              ← Kembali ke Form Single
            </Link>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8 transition-colors duration-300">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* PR Header Section */}
              <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Informasi PR
                </h2>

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
                      ? "Semua item akan dikenakan PPN 11%"
                      : "Semua item akan disimpan tanpa PPN"}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Input
                    name="pr_no"
                    label="PR NO"
                    value={prHeader.pr_no}
                    onChange={handlePrHeaderChange}
                    required
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300">
                      GL ACC
                    </label>
                    <select
                      name="gl_acc"
                      value={prHeader.gl_acc}
                      onChange={handlePrHeaderChange}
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
                    value={prHeader.requester}
                    onChange={handlePrHeaderChange}
                    required
                  />

                  <Input
                    name="remark"
                    label="Remark"
                    value={prHeader.remark}
                    onChange={handlePrHeaderChange}
                  />
                </div>
              </div>

              {/* Items Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Detail Barang
                  </h2>
                  <button
                    type="button"
                    onClick={addItem}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    + Tambah Item
                  </button>
                </div>

                <div className="space-y-6">
                  {items.map((item, index) => (
                    <div
                      key={item.id}
                      className="border border-gray-200 dark:border-gray-600 rounded-lg p-6 bg-gray-50 dark:bg-gray-700/50"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                          Item {index + 1}
                        </h3>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition-colors"
                          >
                            Hapus
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Dropdown nama_barang */}
                        <SearchableDropdown
                          name={`nama_barang_${item.id}`}
                          label="Nama Barang"
                          value={item.nama_barang}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "nama_barang",
                              e.target.value
                            )
                          }
                          options={barangList}
                          placeholder="Pilih barang"
                          searchPlaceholder="Cari barang..."
                          required={true}
                        />

                        {/* Dropdown supplier */}
                        <SearchableDropdown
                          name={`supplier_${item.id}`}
                          label="Supplier"
                          value={item.supplier}
                          onChange={(e) =>
                            handleItemChange(index, "supplier", e.target.value)
                          }
                          options={supplierList}
                          placeholder="Pilih supplier"
                          searchPlaceholder="Cari supplier..."
                          allowCustom={true}
                          customOptionText="Supplier lain"
                          customOptionValue="lainnya"
                          required={true}
                        />

                        <Input
                          name={`qty_${item.id}`}
                          label="Qty"
                          type="number"
                          value={item.qty}
                          onChange={(e) =>
                            handleItemChange(index, "qty", e.target.value)
                          }
                          required
                        />

                        <Input
                          name={`harga_satuan_${item.id}`}
                          label="Harga Satuan (Rp)"
                          type="number"
                          step="0.01"
                          value={item.harga_satuan}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "harga_satuan",
                              e.target.value
                            )
                          }
                          required
                        />

                        {/* Display calculated total for this item */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300">
                            Total Harga (Rp)
                          </label>
                          <div className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-400 transition-colors duration-300">
                            {new Intl.NumberFormat("id-ID", {
                              style: "currency",
                              currency: "IDR",
                              minimumFractionDigits: 0,
                            }).format(
                              calculateItemTotal(item.qty, item.harga_satuan)
                            )}
                          </div>
                        </div>

                        {/* PPN untuk item ini */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300">
                            {isPpnEnabled
                              ? "PPN 11% (Rp)"
                              : "PPN (Tidak Dikenakan)"}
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
                                  calculateItemTotal(
                                    item.qty,
                                    item.harga_satuan
                                  ) * 0.11
                                )
                              : "Rp 0"}
                          </div>
                        </div>
                      </div>

                      {/* Supplier lainnya field untuk item ini */}
                      {item.supplier === "lainnya" && (
                        <div className="mt-4">
                          <Input
                            name={`supplier_lainnya_${item.id}`}
                            label="Masukkan Supplier Baru"
                            value={item.supplier_lainnya}
                            onChange={(e) =>
                              handleItemChange(
                                index,
                                "supplier_lainnya",
                                e.target.value
                              )
                            }
                            required
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary Section */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Ringkasan Total
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Total Sebelum PPN
                    </label>
                    <div className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 font-semibold text-lg">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(calculateGrandTotal())}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {isPpnEnabled
                        ? "Total PPN 11%"
                        : "Total PPN (Tidak Dikenakan)"}
                    </label>
                    <div
                      className={`w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 font-semibold text-lg transition-colors duration-300 ${
                        isPpnEnabled
                          ? "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300"
                          : "bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-500"
                      }`}
                    >
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(calculateTotalPPN())}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {isPpnEnabled
                        ? "Grand Total (Dengan PPN)"
                        : "Grand Total (Tanpa PPN)"}
                    </label>
                    <div className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 font-bold text-xl">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(calculateTotalWithPPN())}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 px-6 rounded-lg transition-colors font-medium text-white ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600"
                }`}
              >
                {loading
                  ? "Menyimpan..."
                  : `Simpan Semua Data (${items.length} Item)`}
              </button>
            </form>
          </div>
        </div>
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
  step,
  required = false,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors duration-300"
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        step={step}
        value={value}
        onChange={onChange}
        className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-300"
        required={required}
      />
    </div>
  );
}
