export default function CCTVQuickActions({
  checklistData,
  notes,
  selectedDate,
  onQuickFill,
  onReset,
  onExport,
}) {
  const getOverallStats = () => {
    const totalCameras = Object.keys(checklistData).length * 16;
    const totalChecked = Object.values(checklistData)
      .flat()
      .filter((camera) => camera).length;
    const overallProgress = Math.round((totalChecked / totalCameras) * 100);

    return { totalCameras, totalChecked, overallProgress };
  };

  const handleExportData = () => {
    const stats = getOverallStats();
    const exportData = {
      date: selectedDate,
      timestamp: new Date().toISOString(),
      summary: {
        totalCameras: stats.totalCameras,
        totalNormal: stats.totalChecked,
        totalProblematic: stats.totalCameras - stats.totalChecked,
        overallProgress: stats.overallProgress,
      },
      details: Object.keys(checklistData).map((dvr) => ({
        dvr,
        cameras: checklistData[dvr],
        normalCount: checklistData[dvr].filter((c) => c).length,
        problematicCount: checklistData[dvr].filter((c) => !c).length,
        notes: notes[dvr] || "",
        status: checklistData[dvr].every((c) => c)
          ? "All Normal"
          : checklistData[dvr].some((c) => c)
          ? "Some Issues"
          : "Not Checked",
      })),
    };

    // Create and download JSON file
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cctv-checklist-${selectedDate}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (onExport) onExport(exportData);
  };

  const quickFillOptions = [
    {
      label: "All Normal",
      action: () => onQuickFill("all-normal"),
      description: "Tandai semua kamera sebagai normal",
      color: "bg-green-500 hover:bg-green-600",
    },
    {
      label: "DVR1 Issue",
      action: () => onQuickFill("dvr1-issue"),
      description: "Tandai DVR1 bermasalah, lainnya normal",
      color: "bg-yellow-500 hover:bg-yellow-600",
    },
    {
      label: "Reset All",
      action: () => onReset(),
      description: "Reset semua checklist",
      color: "bg-red-500 hover:bg-red-600",
    },
  ];

  const stats = getOverallStats();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-4 md:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Quick Stats */}
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
            <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/30 rounded">
              <div className="font-bold text-blue-600 dark:text-blue-400">
                {stats.totalCameras}
              </div>
              <div className="text-blue-600 dark:text-blue-400 text-xs">
                Total Kamera
              </div>
            </div>
            <div className="text-center p-2 bg-green-50 dark:bg-green-900/30 rounded">
              <div className="font-bold text-green-600 dark:text-green-400">
                {stats.totalChecked}
              </div>
              <div className="text-green-600 dark:text-green-400 text-xs">
                Normal
              </div>
            </div>
            <div className="text-center p-2 bg-red-50 dark:bg-red-900/30 rounded">
              <div className="font-bold text-red-600 dark:text-red-400">
                {stats.totalCameras - stats.totalChecked}
              </div>
              <div className="text-red-600 dark:text-red-400 text-xs">
                Bermasalah
              </div>
            </div>
            <div className="text-center p-2 bg-purple-50 dark:bg-purple-900/30 rounded">
              <div className="font-bold text-purple-600 dark:text-purple-400">
                {stats.overallProgress}%
              </div>
              <div className="text-purple-600 dark:text-purple-400 text-xs">
                Progress
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2">
          {quickFillOptions.map((option, index) => (
            <button
              key={index}
              onClick={option.action}
              className={`px-3 md:px-4 py-2 text-white rounded-lg transition-all duration-200 
                         font-medium shadow-md hover:shadow-lg focus:ring-2 focus:ring-offset-2 
                         text-xs md:text-sm whitespace-nowrap ${option.color}`}
              title={option.description}
            >
              {option.label}
            </button>
          ))}

          <button
            onClick={handleExportData}
            className="px-3 md:px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg
                     transition-all duration-200 font-medium shadow-md hover:shadow-lg
                     focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-xs md:text-sm
                     whitespace-nowrap"
            title="Export data checklist ke file JSON"
          >
            Export
          </button>
        </div>
      </div>
    </div>
  );
}
