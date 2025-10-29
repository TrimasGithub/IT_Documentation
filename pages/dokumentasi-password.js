import { useEffect, useMemo, useState } from "react";

function mask(value) {
  if (!value) return "-";
  return "•".repeat(8);
}

function downloadCSV(filename, rows) {
  if (!rows || rows.length === 0) return;
  const header = ["Alamat", "Username", "Password"];
  const csv = [header.join(",")];
  for (const r of rows) {
    const line = [r.alamat ?? "", r.username ?? "", r.password ?? ""]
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

export default function DokumentasiPassword() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [revealed, setRevealed] = useState(new Set());

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ alamat: "", username: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(null);
  const [editSubmitting, setEditSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function fetchList() {
      setLoading(true);
      try {
        const res = await fetch("/api/dokumentasi-password");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (mounted) setList(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        if (mounted) setError(err.message || "Fetch error");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchList();
    return () => (mounted = false);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) => {
      return (r.alamat || "").toLowerCase().includes(q) || (r.username || "").toLowerCase().includes(q);
    });
  }, [list, search]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
    if (page < 1) setPage(1);
  }, [page, totalPages]);

  const paginated = useMemo(() => {
    const start = (page - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, page, perPage]);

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
        <h1 className="text-2xl font-semibold text-black dark:text-white">Dokumentasi Password</h1>
        <div className="flex gap-2">
          <button onClick={() => downloadCSV("dokumentasi-password.csv", filtered)} className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm">Export CSV</button>
          <button onClick={() => setShowForm((s) => !s)} className="px-3 py-1 bg-green-600 text-white rounded-md text-sm">{showForm ? "Close" : "Add"}</button>
        </div>
      </div>

          {showForm && (
        <div className="mb-4 bg-white dark:bg-gray-800 rounded-md p-4 border border-gray-200 dark:border-gray-700">
          {formError && <p className="text-sm text-red-500 mb-2">{formError}</p>}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} placeholder="Alamat*" className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm" />
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="Username" className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm" />
            <input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password" className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm" />
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={async () => {
              setFormError(null);
              if (!form.alamat || !form.alamat.trim()) { setFormError('Alamat is required'); return; }
              setSubmitting(true);
              try {
                const res = await fetch('/api/dokumentasi-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
                if (!res.ok) {
                  const er = await res.json().catch(() => ({}));
                  throw new Error(er?.error || `HTTP ${res.status}`);
                }
                const created = await res.json();
                setList((prev) => [created, ...prev]);
                setForm({ alamat: '', username: '', password: '' });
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
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by alamat..." className="px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm w-64" />
            <select value={perPage} onChange={(e) => { setPerPage(parseInt(e.target.value)); setPage(1); }} className="px-2 py-2 border rounded-md bg-white dark:bg-gray-700 text-sm">
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="text-sm text-gray-600 dark:text-gray-300">{loading ? "Loading..." : `${total} entries — page ${page} / ${totalPages}`}</div>
        </div>

        {error && <p className="text-sm text-red-600">Error: {error}</p>}

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-100 dark:bg-gray-700">
              <tr>
                <th className="py-2 px-3 font-medium">Alamat</th>
                <th className="py-2 px-3 font-medium">Username</th>
                <th className="py-2 px-3 font-medium">Password</th>
                <th className="py-2 px-3 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {(paginated || []).map((row) => (
                <tr key={row.id} className="border-b border-gray-100 dark:border-gray-700">
                  {editingId === row.id ? (
                    <>
                      <td className="py-2 px-3"><input className="w-full px-2 py-1 border rounded-md bg-white dark:bg-gray-700 text-sm" value={editData.alamat || ""} onChange={(e) => setEditData({ ...editData, alamat: e.target.value })} /></td>
                      <td className="py-2 px-3"><input className="w-full px-2 py-1 border rounded-md bg-white dark:bg-gray-700 text-sm" value={editData.username || ""} onChange={(e) => setEditData({ ...editData, username: e.target.value })} /></td>
                      <td className="py-2 px-3"><input className="w-full px-2 py-1 border rounded-md bg-white dark:bg-gray-700 text-sm" value={editData.password || ""} onChange={(e) => setEditData({ ...editData, password: e.target.value })} /></td>
                      <td className="py-2 px-3 flex gap-2">
                        <button disabled={editSubmitting} onClick={async () => {
                          setEditSubmitting(true);
                          try {
                            if (!editData.alamat || !String(editData.alamat).trim()) throw new Error('Alamat is required');
                            const payload = { id: row.id, ...editData };
                            const res = await fetch('/api/dokumentasi-password', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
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
                      <td className="py-2 px-3">{row.alamat || "-"}</td>
                      <td className="py-2 px-3">{row.username || "-"}</td>
                      <td className="py-2 px-3">{revealed.has(row.id) ? (row.password || "-") : mask(row.password)}</td>
                      <td className="py-2 px-3 flex gap-2">
                        <button onClick={() => toggleReveal(row.id)} className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded-md text-xs">{revealed.has(row.id) ? "Hide" : "Reveal"}</button>
                        <button onClick={() => { setEditingId(row.id); setEditData({ alamat: row.alamat ?? '', username: row.username ?? '', password: row.password ?? '' }); }} className="px-2 py-1 bg-yellow-500 text-white rounded-md text-xs">Edit</button>
                        <button onClick={async () => {
                          if (!confirm('Delete this entry?')) return;
                          try {
                            const res = await fetch('/api/dokumentasi-password', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: row.id }) });
                            if (!res.ok) {
                              const er = await res.json().catch(() => ({}));
                              throw new Error(er?.error || `HTTP ${res.status}`);
                            }
                            setList((prev) => prev.filter((p) => p.id !== row.id));
                          } catch (e) {
                            console.error('Delete failed', e);
                            alert(e.message || 'Delete failed');
                          }
                        }} className="px-2 py-1 bg-red-600 text-white rounded-md text-xs">Delete</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}

              {!loading && paginated.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-gray-500">Tidak ada data</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-sm disabled:opacity-50">Prev</button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1 rounded-md bg-gray-200 dark:bg-gray-700 text-sm disabled:opacity-50">Next</button>
          </div>

          <div className="text-sm text-gray-600 dark:text-gray-300">Showing {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} of {total}</div>
        </div>
      </div>
    </div>
  );
}
