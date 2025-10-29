import { useEffect, useMemo, useState } from "react";

function mask(value) {
  if (!value) return "-";
  return "•".repeat(8);
}

function downloadCSV(filename, rows) {
  if (!rows || rows.length === 0) return;
  const header = [
    "Nama User",
    "Bagian",
    "IP User",
    "Password PC",
    "Email",
    "Password EMail",
    "Parent Email",
  ];

  const csv = [header.join(",")];
  for (const r of rows) {
    const line = [
      r.namaUser ?? "",
      r.bagian ?? "",
      r.ipKomputer ?? "",
      r.kataSandiPc ?? "",
      r.email ?? "",
      r.kataSandiEmail ?? "",
      r.emailInduk ?? "",
    ]
      .map((c) => `"${String(c).replace(/"/g, '""')}"`)
      .join(",");
    csv.push(line);
  }

  const blob = new Blob([csv.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function DaftarKomputer() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // UI state
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [revealed, setRevealed] = useState(new Set());
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    namaUser: "",
    ipKomputer: "",
    bagian: "",
    kataSandiPc: "",
    email: "",
    kataSandiEmail: "",
    emailInduk: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [sortBy, setSortBy] = useState(null); // column key
  const [sortDir, setSortDir] = useState("asc");
  // per-row edit state
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  // for IP prefix behavior
  const IP_PREFIX = "192.168.9.";
  const [ipLastOctet, setIpLastOctet] = useState("");

  useEffect(() => {
    let mounted = true;
    async function fetchList() {
      setLoading(true);
      try {
        const res = await fetch("/api/daftar-komputer");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (mounted) setList(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching daftar komputer:", err);
        if (mounted) setError(err.message || "Fetch error");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchList();
    return () => (mounted = false);
  }, []);

  // Derived filtered list
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => {
      return (
        (r.namaUser || "").toLowerCase().includes(q) ||
        (r.ipKomputer || "").toLowerCase().includes(q) ||
        (r.email || "").toLowerCase().includes(q) ||
        (r.emailInduk || "").toLowerCase().includes(q)
      );
    });
  }, [list, search]);

  // Sorting: apply on filtered list
  const sorted = useMemo(() => {
    if (!sortBy) return filtered;
    const items = [...filtered];
    items.sort((a, b) => {
      const va = a?.[sortBy];
      const vb = b?.[sortBy];
      // IP sorting: convert to numeric by last octet or full ip
      if (sortBy === "ipKomputer") {
        const num = (ip) => {
          if (!ip) return -1;
          const parts = String(ip).split(".");
          const last = parseInt(parts[parts.length - 1]) || 0;
          return last;
        };
        const na = num(va);
        const nb = num(vb);
        return sortDir === "asc" ? na - nb : nb - na;
      }

      // bagian might be null
      const sa = va === null || va === undefined ? "" : String(va).toLowerCase();
      const sb = vb === null || vb === undefined ? "" : String(vb).toLowerCase();
      if (sa < sb) return sortDir === "asc" ? -1 : 1;
      if (sa > sb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return items;
  }, [filtered, sortBy, sortDir]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  // Ensure page in bounds
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
    if (page < 1) setPage(1);
  }, [page, totalPages]);

  const paginated = useMemo(() => {
    const start = (page - 1) * perPage;
    return (sorted || filtered).slice(start, start + perPage);
  }, [sorted, filtered, page, perPage]);

  function toggleReveal(id) {
    setRevealed((prev) => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });
  }

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold text-black dark:text-white">Daftar PC User</h1>
        <div className="flex gap-2">
          <button
            onClick={() => downloadCSV("daftar-komputer.csv", filtered)}
            className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm"
          >
            Export CSV
          </button>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="px-3 py-1 bg-green-600 text-white rounded-md text-sm"
          >
            {showForm ? "Close" : "Add User"}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="mb-4 bg-white dark:bg-gray-800 rounded-md p-4 border border-gray-200 dark:border-gray-700">
          {formError && <p className="text-sm text-red-500 mb-2">{formError}</p>}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input value={form.namaUser} onChange={(e) => setForm({ ...form, namaUser: e.target.value })} placeholder="Nama User*" className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm" />
              <input value={form.bagian} onChange={(e) => setForm({ ...form, bagian: e.target.value })} placeholder="Bagian" className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm" />
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-300">{IP_PREFIX}</span>
                <input value={ipLastOctet} onChange={(e) => setIpLastOctet(e.target.value.replace(/[^0-9]/g, ""))} placeholder="x (1-254)" className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm w-24" />
              </div>
            <input value={form.kataSandiPc} onChange={(e) => setForm({ ...form, kataSandiPc: e.target.value })} placeholder="Password PC" className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm" />
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm" />
            <input value={form.kataSandiEmail} onChange={(e) => setForm({ ...form, kataSandiEmail: e.target.value })} placeholder="Password EMail" className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm" />
            <input value={form.emailInduk} onChange={(e) => setForm({ ...form, emailInduk: e.target.value })} placeholder="Parent Email" className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm" />
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={async () => {
              setFormError(null);
              if (!form.namaUser.trim()) { setFormError("Nama User is required"); return; }
              setSubmitting(true);
              try {
                // build payload; if ipLastOctet provided, use prefix
                const payload = { ...form };
                if (ipLastOctet && ipLastOctet.trim()) {
                  const oct = parseInt(ipLastOctet, 10);
                  if (isNaN(oct) || oct < 1 || oct > 254) {
                    throw new Error('IP last octet must be a number between 1 and 254');
                  }
                  payload.ipKomputer = `${IP_PREFIX}${oct}`;
                } else if (form.ipKomputer) {
                  payload.ipKomputer = form.ipKomputer;
                }
                const res = await fetch('/api/daftar-komputer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                if (!res.ok) {
                  const err = await res.json().catch(() => ({}));
                  throw new Error(err?.error || `HTTP ${res.status}`);
                }
                const created = await res.json();
                // Update list and close form
                setList((prev) => [created, ...prev]);
                setForm({ namaUser: '', ipKomputer: '', bagian: '', kataSandiPc: '', email: '', kataSandiEmail: '', emailInduk: '' });
                setIpLastOctet("");
                setShowForm(false);
              } catch (e) {
                console.error('Create failed', e);
                setFormError(e.message || 'Create failed');
              } finally { setSubmitting(false); }
            }} className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm" disabled={submitting}>{submitting ? 'Saving...' : 'Save'}</button>
            <button onClick={() => { setShowForm(false); setFormError(null); }} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded-md text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
        <div className="mb-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2">
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name / ip / email..."
              className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm w-64"
            />
            <select
              value={perPage}
              onChange={(e) => { setPerPage(parseInt(e.target.value)); setPage(1); }}
              className="px-2 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="text-sm text-gray-600 dark:text-gray-300">
            {loading ? "Loading..." : `${total} entries — page ${page} / ${totalPages}`}
          </div>
        </div>

        {error && <p className="text-sm text-red-600">Error: {error}</p>}

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-100 dark:bg-gray-700">
                <tr>
                  <th onClick={() => { setSortBy('namaUser'); setSortDir(sortBy === 'namaUser' ? (sortDir === 'asc' ? 'desc' : 'asc') : 'asc'); }} className="py-2 px-3 font-medium cursor-pointer">Nama User {sortBy === 'namaUser' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
                  <th onClick={() => { setSortBy('bagian'); setSortDir(sortBy === 'bagian' ? (sortDir === 'asc' ? 'desc' : 'asc') : 'asc'); }} className="py-2 px-3 font-medium cursor-pointer">Bagian {sortBy === 'bagian' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
                  <th onClick={() => { setSortBy('ipKomputer'); setSortDir(sortBy === 'ipKomputer' ? (sortDir === 'asc' ? 'desc' : 'asc') : 'asc'); }} className="py-2 px-3 font-medium cursor-pointer">IP User {sortBy === 'ipKomputer' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
                  <th onClick={() => { setSortBy('kataSandiPc'); setSortDir(sortBy === 'kataSandiPc' ? (sortDir === 'asc' ? 'desc' : 'asc') : 'asc'); }} className="py-2 px-3 font-medium cursor-pointer">Password PC {sortBy === 'kataSandiPc' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
                  <th onClick={() => { setSortBy('email'); setSortDir(sortBy === 'email' ? (sortDir === 'asc' ? 'desc' : 'asc') : 'asc'); }} className="py-2 px-3 font-medium cursor-pointer">Email {sortBy === 'email' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
                  <th onClick={() => { setSortBy('kataSandiEmail'); setSortDir(sortBy === 'kataSandiEmail' ? (sortDir === 'asc' ? 'desc' : 'asc') : 'asc'); }} className="py-2 px-3 font-medium cursor-pointer">Password EMail {sortBy === 'kataSandiEmail' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
                  <th onClick={() => { setSortBy('emailInduk'); setSortDir(sortBy === 'emailInduk' ? (sortDir === 'asc' ? 'desc' : 'asc') : 'asc'); }} className="py-2 px-3 font-medium cursor-pointer">Parent Email {sortBy === 'emailInduk' ? (sortDir === 'asc' ? '▲' : '▼') : ''}</th>
                  <th className="py-2 px-3 font-medium">Actions</th>
                </tr>
            </thead>

            <tbody>
                {(paginated || []).map((row) => (
                  <tr key={row.id} className="border-b border-gray-100 dark:border-gray-700">
                    {editingId === row.id ? (
                      <>
                        <td className="py-2 px-3"><input className="w-full px-2 py-1 border rounded-md bg-white dark:bg-gray-700 text-sm" value={editData.namaUser || ""} onChange={(e) => setEditData({ ...editData, namaUser: e.target.value })} /></td>
                        <td className="py-2 px-3"><input className="w-full px-2 py-1 border rounded-md bg-white dark:bg-gray-700 text-sm" value={editData.bagian || ""} onChange={(e) => setEditData({ ...editData, bagian: e.target.value })} /></td>
                        <td className="py-2 px-3"><input className="w-full px-2 py-1 border rounded-md bg-white dark:bg-gray-700 text-sm" value={editData.ipKomputer || ""} onChange={(e) => setEditData({ ...editData, ipKomputer: e.target.value })} /></td>
                        <td className="py-2 px-3"><input className="w-full px-2 py-1 border rounded-md bg-white dark:bg-gray-700 text-sm" value={editData.kataSandiPc || ""} onChange={(e) => setEditData({ ...editData, kataSandiPc: e.target.value })} /></td>
                        <td className="py-2 px-3"><input className="w-full px-2 py-1 border rounded-md bg-white dark:bg-gray-700 text-sm" value={editData.email || ""} onChange={(e) => setEditData({ ...editData, email: e.target.value })} /></td>
                        <td className="py-2 px-3"><input className="w-full px-2 py-1 border rounded-md bg-white dark:bg-gray-700 text-sm" value={editData.kataSandiEmail || ""} onChange={(e) => setEditData({ ...editData, kataSandiEmail: e.target.value })} /></td>
                        <td className="py-2 px-3"><input className="w-full px-2 py-1 border rounded-md bg-white dark:bg-gray-700 text-sm" value={editData.emailInduk || ""} onChange={(e) => setEditData({ ...editData, emailInduk: e.target.value })} /></td>
                        <td className="py-2 px-3 flex gap-2">
                          <button disabled={editSubmitting} onClick={async () => {
                            setEditSubmitting(true);
                            try {
                              if (!editData.namaUser || !String(editData.namaUser).trim()) throw new Error('Nama User is required');
                              const payload = { id: row.id, ...editData };
                              const res = await fetch('/api/daftar-komputer', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                              if (!res.ok) {
                                const er = await res.json().catch(() => ({}));
                                throw new Error(er?.error || `HTTP ${res.status}`);
                              }
                              const updated = await res.json();
                              setList((prev) => prev.map((p) => (p.id === row.id ? updated : p)));
                              setEditingId(null);
                              setEditData(null);
                            } catch (e) {
                              console.error('Update failed', e);
                              alert(e.message || 'Update failed');
                            } finally { setEditSubmitting(false); }
                          }} className="px-2 py-1 bg-blue-600 text-white rounded-md text-xs">{editSubmitting ? 'Saving...' : 'Save'}</button>
                          <button onClick={() => { setEditingId(null); setEditData(null); }} className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded-md text-xs">Cancel</button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-2 px-3">{row.namaUser || "-"}</td>
                        <td className="py-2 px-3">{row.bagian ?? "Belum ada bagian"}</td>
                        <td className="py-2 px-3">{row.ipKomputer || "-"}</td>
                        <td className="py-2 px-3">{revealed.has(row.id) ? (row.kataSandiPc || "-") : mask(row.kataSandiPc)}</td>
                        <td className="py-2 px-3">{row.email || "-"}</td>
                        <td className="py-2 px-3">{revealed.has(row.id) ? (row.kataSandiEmail || "-") : mask(row.kataSandiEmail)}</td>
                        <td className="py-2 px-3">{row.emailInduk || "-"}</td>
                        <td className="py-2 px-3 flex gap-2">
                          <button onClick={() => toggleReveal(row.id)} className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded-md text-xs">{revealed.has(row.id) ? "Hide" : "Reveal"}</button>
                          <button onClick={() => { setEditingId(row.id); setEditData({ namaUser: row.namaUser ?? '', bagian: row.bagian ?? '', ipKomputer: row.ipKomputer ?? '', kataSandiPc: row.kataSandiPc ?? '', email: row.email ?? '', kataSandiEmail: row.kataSandiEmail ?? '', emailInduk: row.emailInduk ?? '' }); }} className="px-2 py-1 bg-yellow-500 text-white rounded-md text-xs">Edit</button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}

              {!loading && paginated.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-gray-500">Tidak ada data</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-sm disabled:opacity-50"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>

          <div className="text-sm text-gray-600 dark:text-gray-300">Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} of {total}</div>
        </div>
      </div>
    </div>
  );
}
