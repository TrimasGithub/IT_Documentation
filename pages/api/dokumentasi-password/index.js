import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "dokumentasi-password.json");

async function readAll() {
  try {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    const txt = await fs.promises.readFile(DATA_FILE, "utf8").catch(() => "[]");
    const parsed = JSON.parse(txt || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("readAll dokumentasi-password failed:", e);
    return [];
  }
}

async function writeAll(arr) {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  await fs.promises.writeFile(DATA_FILE, JSON.stringify(arr, null, 2), "utf8");
}

export default async function handler(req, res) {
  // Try to use Prisma if available (user needs to run `npx prisma generate` and migrate/db push first)
  let prisma = null;
  try {
    // Use require to avoid throwing at build time if @prisma/client isn't generated yet
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { PrismaClient } = require("@prisma/client");
    prisma = global.prismaDokPass || new PrismaClient();
    if (process.env.NODE_ENV !== "production") global.prismaDokPass = prisma;
  } catch (e) {
    prisma = null;
  }

  if (req.method === "GET") {
    // If Prisma model available, read from DB
    if (prisma && prisma.dokumentasiPassword) {
      try {
        const rows = await prisma.dokumentasiPassword.findMany({ orderBy: { createdAt: "desc" } });
        return res.status(200).json(rows.map((r) => ({ ...r, id: String(r.id) })));
      } catch (e) {
        console.error("Prisma read failed, falling back to file:", e.message || e);
      }
    }

    const all = await readAll();
    return res.status(200).json(all);
  }

  if (req.method === "POST") {
    try {
      const { alamat, password, username } = req.body || {};
      if (!alamat || typeof alamat !== "string") return res.status(400).json({ error: "Field 'alamat' is required" });
      // Prefer Prisma if available
      if (prisma && prisma.dokumentasiPassword) {
        try {
          const id = String(Date.now());
          const created = await prisma.dokumentasiPassword.create({
            data: {
              id,
              alamat: alamat.trim(),
              username: username ?? null,
              password: password ?? null,
              createdAt: new Date(),
            },
          });
          return res.status(201).json(created);
        } catch (e) {
          console.error("Prisma create failed, falling back to file:", e.message || e);
        }
      }

      const all = await readAll();
      const id = String(Date.now());
      const record = { id, alamat: alamat.trim(), username: username ?? null, password: password ?? null, createdAt: new Date().toISOString() };
      all.unshift(record);
      await writeAll(all);
      return res.status(201).json(record);
    } catch (e) {
      console.error("POST /api/dokumentasi-password failed:", e);
      return res.status(500).json({ error: String(e?.message || e) });
    }
  }

  if (req.method === "PUT") {
    try {
      const { id, alamat, password, username } = req.body || {};
      if (!id) return res.status(400).json({ error: "Field 'id' is required" });
      // Try Prisma update first
      if (prisma && prisma.dokumentasiPassword) {
        try {
          const data = {};
          if (typeof alamat !== "undefined") data.alamat = alamat ?? null;
          if (typeof username !== "undefined") data.username = username ?? null;
          if (typeof password !== "undefined") data.password = password ?? null;
          data.updatedAt = new Date();
          const updated = await prisma.dokumentasiPassword.update({ where: { id: String(id) }, data });
          return res.status(200).json(updated);
        } catch (e) {
          console.error("Prisma update failed, falling back to file:", e.message || e);
        }
      }

      const all = await readAll();
      const idx = all.findIndex((r) => String(r.id) === String(id));
      if (idx === -1) return res.status(404).json({ error: "Not found" });
      if (typeof alamat !== "undefined") all[idx].alamat = alamat ?? null;
      if (typeof username !== "undefined") all[idx].username = username ?? null;
      if (typeof password !== "undefined") all[idx].password = password ?? null;
      all[idx].updatedAt = new Date().toISOString();
      await writeAll(all);
      return res.status(200).json(all[idx]);
    } catch (e) {
      console.error("PUT /api/dokumentasi-password failed:", e);
      return res.status(500).json({ error: String(e?.message || e) });
    }
  }

  if (req.method === "DELETE") {
    try {
      const { id } = req.body || {};
      if (!id) return res.status(400).json({ error: "Field 'id' is required" });
      if (prisma && prisma.dokumentasiPassword) {
        try {
          const removed = await prisma.dokumentasiPassword.delete({ where: { id: String(id) } });
          return res.status(200).json({ success: true, removed });
        } catch (e) {
          console.error("Prisma delete failed, falling back to file:", e.message || e);
        }
      }

      const all = await readAll();
      const idx = all.findIndex((r) => String(r.id) === String(id));
      if (idx === -1) return res.status(404).json({ error: "Not found" });
      const removed = all.splice(idx, 1)[0];
      await writeAll(all);
      return res.status(200).json({ success: true, removed });
    } catch (e) {
      console.error("DELETE /api/dokumentasi-password failed:", e);
      return res.status(500).json({ error: String(e?.message || e) });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
