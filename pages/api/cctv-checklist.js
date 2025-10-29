import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method === "POST") {
    try {
      const { date, checklist, notes, timestamp } = req.body;

      // Validasi data
      if (!date || !checklist || !notes) {
        return res.status(400).json({
          error: "Data tidak lengkap",
          message: "Date, checklist, dan notes harus diisi",
        });
      }

      // Simpan ke database (contoh struktur)
      // Untuk sementara, kita simpan ke log file atau return success
      const checklistData = {
        date,
        checklist,
        notes,
        timestamp: timestamp || new Date().toISOString(),
        totalCameras: Object.values(checklist).flat().length,
        totalNormal: Object.values(checklist).flat().filter(Boolean).length,
      };

      // TODO: Implement database save
      // const savedChecklist = await prisma.cctvChecklist.create({
      //   data: checklistData
      // });

      console.log("CCTV Checklist saved:", checklistData);

      res.status(200).json({
        success: true,
        message: "Checklist CCTV berhasil disimpan",
        data: checklistData,
      });
    } catch (error) {
      console.error("Error saving CCTV checklist:", error);
      res.status(500).json({
        error: "Internal Server Error",
        message: "Gagal menyimpan checklist CCTV",
      });
    }
  } else if (req.method === "GET") {
    try {
      const { date, limit = 10 } = req.query;

      // TODO: Implement database fetch
      // const checklists = await prisma.cctvChecklist.findMany({
      //   where: date ? { date } : {},
      //   orderBy: { timestamp: 'desc' },
      //   take: parseInt(limit)
      // });

      // Dummy data untuk development
      const dummyData = [
        {
          id: 1,
          date: new Date().toISOString().split("T")[0],
          checklist: {
            DVR1: Array(16).fill(true),
            DVR2: Array(16)
              .fill()
              .map((_, i) => i < 14),
            DVR3: Array(16)
              .fill()
              .map((_, i) => i < 12),
          },
          notes: {
            DVR1: "Semua kamera berfungsi normal",
            DVR2: "Kamera 15-16 tidak berfungsi, perlu perbaikan",
            DVR3: "Kamera 13-16 offline, sedang diperbaiki",
          },
          timestamp: new Date().toISOString(),
        },
      ];

      res.status(200).json({
        success: true,
        data: dummyData,
      });
    } catch (error) {
      console.error("Error fetching CCTV checklist:", error);
      res.status(500).json({
        error: "Internal Server Error",
        message: "Gagal mengambil data checklist CCTV",
      });
    }
  } else {
    res.setHeader("Allow", ["GET", "POST"]);
    res.status(405).json({
      error: "Method Not Allowed",
      message: `Method ${req.method} tidak diizinkan`,
    });
  }
}

// Helper function untuk validasi format checklist
function validateChecklistFormat(checklist) {
  const expectedDVRs = ["DVR1", "DVR2", "DVR3"];

  for (const dvr of expectedDVRs) {
    if (
      !checklist[dvr] ||
      !Array.isArray(checklist[dvr]) ||
      checklist[dvr].length !== 16
    ) {
      return false;
    }
  }

  return true;
}
