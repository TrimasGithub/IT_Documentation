import { useState, useEffect } from "react";
import CCTVCard from "../components/CCTVCard";
import CCTVStats from "../components/CCTVStats";
import CCTVQuickActions from "../components/CCTVQuickActions";

export default function CCTVChecklist() {
  const [checklistData, setChecklistData] = useState({
    DVR1: Array(16).fill(false),
    DVR2: Array(16).fill(false),
    DVR3: Array(16).fill(false),
  });

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState({
    DVR1: "",
    DVR2: "",
    DVR3: "",
  });

  const handleQuickFill = (action) => {
    switch (action) {
      case "all-normal":
        setChecklistData({
          DVR1: Array(16).fill(true),
          DVR2: Array(16).fill(true),
          DVR3: Array(16).fill(true),
        });
        setNotes({
          DVR1: "Semua kamera berfungsi normal",
          DVR2: "Semua kamera berfungsi normal",
          DVR3: "Semua kamera berfungsi normal",
        });
        break;
      case "dvr1-issue":
        setChecklistData({
          DVR1: Array(16)
            .fill()
            .map((_, i) => i < 14),
          DVR2: Array(16).fill(true),
          DVR3: Array(16).fill(true),
        });
        setNotes({
          DVR1: "Kamera 15-16 tidak berfungsi, perlu perbaikan",
          DVR2: "Semua kamera berfungsi normal",
          DVR3: "Semua kamera berfungsi normal",
        });
        break;
      default:
        break;
    }
  };

  const handleReset = () => {
    if (confirm("Apakah Anda yakin ingin mereset semua checklist?")) {
      setChecklistData({
        DVR1: Array(16).fill(false),
        DVR2: Array(16).fill(false),
        DVR3: Array(16).fill(false),
      });
      setNotes({
        DVR1: "",
        DVR2: "",
        DVR3: "",
      });
    }
  };

  const handleExport = (exportData) => {
    console.log("Data exported:", exportData);
    alert("Data berhasil diekspor ke file JSON!");
  };

  const handleCameraCheck = (dvr, cameraIndex) => {
    setChecklistData((prev) => ({
      ...prev,
      [dvr]: prev[dvr].map((checked, index) =>
        index === cameraIndex ? !checked : checked
      ),
    }));
  };

  const handleDVRToggle = (dvr) => {
    const allChecked = checklistData[dvr].every((camera) => camera);
    setChecklistData((prev) => ({
      ...prev,
      [dvr]: Array(16).fill(!allChecked),
    }));
  };

  const handleNotesChange = (dvr, value) => {
    setNotes((prev) => ({
      ...prev,
      [dvr]: value,
    }));
  };

  const saveChecklist = async () => {
    try {
      const checklistReport = {
        date: selectedDate,
        checklist: checklistData,
        notes: notes,
        timestamp: new Date().toISOString(),
      };

      const response = await fetch("/api/cctv-checklist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(checklistReport),
      });

      const result = await response.json();

      if (response.ok) {
        alert("Checklist berhasil disimpan!");
        console.log("Checklist saved:", result);
      } else {
        throw new Error(result.message || "Gagal menyimpan checklist");
      }
    } catch (error) {
      console.error("Error saving checklist:", error);
      alert(`Gagal menyimpan checklist: ${error.message}`);
    }
  };

  // Load existing checklist data
  useEffect(() => {
    const loadChecklistData = async () => {
      try {
        const response = await fetch(
          `/api/cctv-checklist?date=${selectedDate}`
        );
        const result = await response.json();

        if (response.ok && result.data && result.data.length > 0) {
          const latestChecklist = result.data[0];
          setChecklistData(latestChecklist.checklist);
          setNotes(latestChecklist.notes);
        }
      } catch (error) {
        console.error("Error loading checklist data:", error);
      }
    };

    if (selectedDate) {
      loadChecklistData();
    }
  }, [selectedDate]);

  return (
    <div className="p-4 md:p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Checklist CCTV
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm md:text-base">
              Pengecekan rutin sistem CCTV & DVR
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 md:px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                       bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm md:text-base
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={saveChecklist}
              className="px-4 md:px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg
                       transition-all duration-200 font-medium shadow-md hover:shadow-lg
                       focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-sm md:text-base
                       whitespace-nowrap"
            >
              Simpan Checklist
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <CCTVQuickActions
        checklistData={checklistData}
        notes={notes}
        selectedDate={selectedDate}
        onQuickFill={handleQuickFill}
        onReset={handleReset}
        onExport={handleExport}
      />

      {/* Stats Overview */}
      <CCTVStats checklistData={checklistData} />

      {/* DVR Checklist Cards */}
      <div className="space-y-4 md:space-y-6 mt-6">
        {Object.keys(checklistData).map((dvr) => (
          <CCTVCard
            key={dvr}
            dvr={dvr}
            cameras={checklistData[dvr]}
            notes={notes[dvr]}
            onCameraCheck={(cameraIndex) => handleCameraCheck(dvr, cameraIndex)}
            onNotesChange={(value) => handleNotesChange(dvr, value)}
            onToggleAll={() => handleDVRToggle(dvr)}
          />
        ))}
      </div>

      {/* Footer Info */}
      <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="flex items-start space-x-3">
          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-white text-sm font-bold">i</span>
          </div>
          <div className="text-sm text-blue-700 dark:text-blue-300">
            <p className="font-medium mb-1">Panduan Checklist CCTV:</p>
            <ul className="space-y-1 text-blue-600 dark:text-blue-400">
              <li>• Pastikan semua kamera menampilkan gambar yang jelas</li>
              <li>• Periksa kualitas rekaman dan storage DVR</li>
              <li>• Laporkan kamera yang tidak berfungsi di bagian catatan</li>
              <li>• Simpan checklist setelah pengecekan selesai</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
