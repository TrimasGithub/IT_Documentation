export default function CCTVStats({ checklistData }) {
  const calculateProgress = (dvr) => {
    const checkedCount = checklistData[dvr].filter((camera) => camera).length;
    return Math.round((checkedCount / 16) * 100);
  };

  const getDVRStatus = (dvr) => {
    const progress = calculateProgress(dvr);
    if (progress === 100)
      return {
        status: "Semua Normal",
        color: "text-green-600 dark:text-green-400",
        bgColor: "bg-green-100 dark:bg-green-900/30",
        icon: "✓",
      };
    if (progress > 0)
      return {
        status: "Ada Masalah",
        color: "text-yellow-600 dark:text-yellow-400",
        bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
        icon: "!",
      };
    return {
      status: "Belum Dicek",
      color: "text-gray-600 dark:text-gray-400",
      bgColor: "bg-gray-100 dark:bg-gray-700",
      icon: "○",
    };
  };

  const getOverallStats = () => {
    const totalCameras = Object.keys(checklistData).length * 16;
    const totalChecked = Object.values(checklistData)
      .flat()
      .filter((camera) => camera).length;
    const overallProgress = Math.round((totalChecked / totalCameras) * 100);

    return { totalCameras, totalChecked, overallProgress };
  };

  const overallStats = getOverallStats();

  return (
    <div className="space-y-4">
      {/* Overall Summary */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-md p-4 md:p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg md:text-xl font-semibold mb-1">
              Ringkasan CCTV
            </h3>
            <p className="text-blue-100 text-sm">
              {overallStats.totalChecked} dari {overallStats.totalCameras}{" "}
              kamera normal
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl md:text-3xl font-bold">
              {overallStats.overallProgress}%
            </div>
            <div className="text-xs md:text-sm text-blue-100">
              Progress keseluruhan
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="w-full bg-blue-400 rounded-full h-2">
            <div
              className="bg-white h-2 rounded-full transition-all duration-300"
              style={{ width: `${overallStats.overallProgress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Individual DVR Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.keys(checklistData).map((dvr) => {
          const progress = calculateProgress(dvr);
          const status = getDVRStatus(dvr);
          const checkedCount = checklistData[dvr].filter((c) => c).length;

          return (
            <div
              key={dvr}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6 border border-gray-200 dark:border-gray-700
                         transition-all duration-200 hover:shadow-lg hover:scale-105"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">{status.icon}</div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {dvr}
                  </h3>
                </div>
              </div>

              <div className="mb-4">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${status.bgColor} ${status.color}`}
                >
                  {status.status}
                </span>
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                  <span>Progress</span>
                  <span className="font-medium">{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all duration-300 ${
                      progress === 100
                        ? "bg-green-500"
                        : progress > 0
                        ? "bg-yellow-500"
                        : "bg-gray-400"
                    }`}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center p-2 bg-green-50 dark:bg-green-900/30 rounded-lg">
                  <div className="text-lg font-bold text-green-600 dark:text-green-400">
                    {checkedCount}
                  </div>
                  <div className="text-green-600 dark:text-green-400 text-xs">
                    Normal
                  </div>
                </div>
                <div className="text-center p-2 bg-red-50 dark:bg-red-900/30 rounded-lg">
                  <div className="text-lg font-bold text-red-600 dark:text-red-400">
                    {16 - checkedCount}
                  </div>
                  <div className="text-red-600 dark:text-red-400 text-xs">
                    Bermasalah
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
