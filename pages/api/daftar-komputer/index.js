import { PrismaClient } from "@prisma/client";

// Reuse PrismaClient across module reloads to avoid exhausting connections in dev
const prisma = global.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") global.prisma = prisma;

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const data = await prisma.daftarKomputer.findMany({
        orderBy: { namaUser: "asc" },
        select: {
          id: true,
          namaUser: true,
          ipKomputer: true,
          bagian: true,
          kataSandiPc: true,
          email: true,
          kataSandiEmail: true,
          emailInduk: true,
        },
      });

      // Ensure we always return an array (avoid client .map/.forEach errors)
      const safe = (Array.isArray(data) ? data : []).map((r) => ({
        ...r,
        // Prisma returns BigInt for BigInt fields; convert to string for JSON
        id: typeof r.id === "bigint" ? r.id.toString() : r.id,
        bagian: r.bagian ?? null,
      }));
      return res.status(200).json(safe);
    } catch (error) {
      // Log full error server-side
      console.error("Error fetching daftar komputer:", error);
      // If the mapped table doesn't exist, try an alternate model (legacy `computer` table)
      const msg = String(error?.message || "");
      if (msg.includes("does not exist") || msg.includes("doesn't exist") || msg.includes("No such table")) {
        try {
          const alt = await prisma.computer.findMany({
            orderBy: { nama_user: "asc" },
            select: {
              id: true,
              nama_user: true,
              ip_komputer: true,
              bagian: true,
              password_pc: true,
              email: true,
              password_email: true,
              parent_email: true,
            },
          });

          // Map DB snake_case fields to the frontend shape expected by the page
          const mapped = (alt || []).map((r) => ({
            id: r.id,
            namaUser: r.nama_user ?? null,
            ipKomputer: r.ip_komputer ?? null,
            kataSandiPc: r.password_pc ?? null,
            email: r.email ?? null,
            kataSandiEmail: r.password_email ?? null,
            emailInduk: r.parent_email ?? null,
            bagian: r.bagian ?? null,
          }));

          return res.status(200).json(mapped);
        } catch (err2) {
          console.error("Fallback computer model query also failed:", err2);
          if (process.env.NODE_ENV === "production") {
            return res.status(500).json({ error: "Gagal mengambil data daftar komputer" });
          }
          return res.status(500).json({ error: String(err2?.message || err2) });
        }
      }

      // Return helpful error message in dev; generic in production
      if (process.env.NODE_ENV === "production") {
        return res.status(500).json({ error: "Gagal mengambil data daftar komputer" });
      }

      return res.status(500).json({ error: error.message || String(error) });
    }
  }

  if (req.method === "POST") {
    // Create new daftar komputer entry. Accepts JSON body with keys:
    // namaUser, ipKomputer, kataSandiPc, email, kataSandiEmail, emailInduk
    try {
      const {
        namaUser,
        ipKomputer,
        kataSandiPc,
        email,
        kataSandiEmail,
        emailInduk,
        bagian,
      } = req.body || {};

      // Basic validation
      if (!namaUser || typeof namaUser !== "string") {
        return res.status(400).json({ error: "Field 'namaUser' is required" });
      }

      // Try primary model
      try {
        const created = await prisma.daftarKomputer.create({
          data: {
            namaUser,
            ipKomputer: ipKomputer ?? null,
            bagian: bagian ?? null,
            kataSandiPc: kataSandiPc ?? null,
            email: email ?? null,
            kataSandiEmail: kataSandiEmail ?? null,
            emailInduk: emailInduk ?? null,
          },
        });

        // created.id may be a BigInt which JSON cannot serialize; convert to string
  const mappedCreated = { ...created, id: typeof created.id === "bigint" ? created.id.toString() : created.id, bagian: created.bagian ?? null };
        return res.status(201).json(mappedCreated);
      } catch (errPrimary) {
        // If primary model table missing, fallback to legacy `computer` model
        const msg2 = String(errPrimary?.message || "");
        if (msg2.includes("does not exist") || msg2.includes("doesn't exist") || msg2.includes("No such table")) {
          try {
            const created2 = await prisma.computer.create({
              data: {
                nama_user: namaUser,
                ip_komputer: ipKomputer ?? null,
                bagian: bagian ?? null,
                password_pc: kataSandiPc ?? null,
                email: email ?? null,
                password_email: kataSandiEmail ?? null,
                parent_email: emailInduk ?? null,
                created_at: new Date(),
                updated_at: new Date(),
              },
            });

            // Map to frontend shape
            const mapped = {
              id: created2.id,
              namaUser: created2.nama_user ?? null,
              ipKomputer: created2.ip_komputer ?? null,
              bagian: created2.bagian ?? null,
              kataSandiPc: created2.password_pc ?? null,
              email: created2.email ?? null,
              kataSandiEmail: created2.password_email ?? null,
              emailInduk: created2.parent_email ?? null,
            };

            return res.status(201).json(mapped);
          } catch (err2) {
            console.error("Fallback create on computer model failed:", err2);
            if (process.env.NODE_ENV === "production") return res.status(500).json({ error: "Gagal membuat entry" });
            return res.status(500).json({ error: String(err2?.message || err2) });
          }
        }

        console.error("Create on daftarKomputer failed:", errPrimary);
        if (process.env.NODE_ENV === "production") return res.status(500).json({ error: "Gagal membuat entry" });
        return res.status(500).json({ error: String(errPrimary?.message || errPrimary) });
      }
    } catch (err) {
      console.error("Error in POST /api/daftar-komputer:", err);
      if (process.env.NODE_ENV === "production") return res.status(500).json({ error: "Gagal membuat entry" });
      return res.status(500).json({ error: String(err?.message || err) });
    }
  }

  if (req.method === "PUT") {
    // Update an existing daftar komputer entry. Accepts JSON body with keys:
    // id, namaUser, ipKomputer, kataSandiPc, email, kataSandiEmail, emailInduk, bagian
    try {
      const {
        id,
        namaUser,
        ipKomputer,
        kataSandiPc,
        email,
        kataSandiEmail,
        emailInduk,
        bagian,
      } = req.body || {};

      if (!id) return res.status(400).json({ error: "Field 'id' is required" });

      // Prepare where clause: Prisma expects BigInt for BigInt PKs
      let whereId = id;
      try {
        if (typeof id === "string" && /^\d+$/.test(id)) whereId = BigInt(id);
      } catch (e) {
        // ignore, leave as-is
      }

      // Data object: only include provided fields
      const data = {};
      if (typeof namaUser !== "undefined") data.namaUser = namaUser;
      if (typeof ipKomputer !== "undefined") data.ipKomputer = ipKomputer;
      if (typeof bagian !== "undefined") data.bagian = bagian;
      if (typeof kataSandiPc !== "undefined") data.kataSandiPc = kataSandiPc;
      if (typeof email !== "undefined") data.email = email;
      if (typeof kataSandiEmail !== "undefined") data.kataSandiEmail = kataSandiEmail;
      if (typeof emailInduk !== "undefined") data.emailInduk = emailInduk;

      try {
        const updated = await prisma.daftarKomputer.update({ where: { id: whereId }, data });
        const mapped = { ...updated, id: typeof updated.id === "bigint" ? updated.id.toString() : updated.id, bagian: updated.bagian ?? null };
        return res.status(200).json(mapped);
      } catch (errPrimary) {
        const msg = String(errPrimary?.message || "");
        if (msg.includes("does not exist") || msg.includes("doesn't exist") || msg.includes("No such table")) {
          // Try legacy computer model
          try {
            // legacy columns are snake_case
            const legacyWhere = typeof whereId === "bigint" ? { id: whereId } : { id: whereId };
            const legacyData = {};
            if (typeof namaUser !== "undefined") legacyData.nama_user = namaUser;
            if (typeof ipKomputer !== "undefined") legacyData.ip_komputer = ipKomputer;
            if (typeof bagian !== "undefined") legacyData.bagian = bagian;
            if (typeof kataSandiPc !== "undefined") legacyData.password_pc = kataSandiPc;
            if (typeof email !== "undefined") legacyData.email = email;
            if (typeof kataSandiEmail !== "undefined") legacyData.password_email = kataSandiEmail;
            if (typeof emailInduk !== "undefined") legacyData.parent_email = emailInduk;

            const updated2 = await prisma.computer.update({ where: legacyWhere, data: legacyData });
            const mapped2 = {
              id: updated2.id,
              namaUser: updated2.nama_user ?? null,
              ipKomputer: updated2.ip_komputer ?? null,
              bagian: updated2.bagian ?? null,
              kataSandiPc: updated2.password_pc ?? null,
              email: updated2.email ?? null,
              kataSandiEmail: updated2.password_email ?? null,
              emailInduk: updated2.parent_email ?? null,
            };
            return res.status(200).json(mapped2);
          } catch (err2) {
            console.error("Fallback update on computer model failed:", err2);
            if (process.env.NODE_ENV === "production") return res.status(500).json({ error: "Gagal mengupdate entry" });
            return res.status(500).json({ error: String(err2?.message || err2) });
          }
        }

        console.error("Update on daftarKomputer failed:", errPrimary);
        if (process.env.NODE_ENV === "production") return res.status(500).json({ error: "Gagal mengupdate entry" });
        return res.status(500).json({ error: String(errPrimary?.message || errPrimary) });
      }
    } catch (err) {
      console.error("Error in PUT /api/daftar-komputer:", err);
      if (process.env.NODE_ENV === "production") return res.status(500).json({ error: "Gagal mengupdate entry" });
      return res.status(500).json({ error: String(err?.message || err) });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}

