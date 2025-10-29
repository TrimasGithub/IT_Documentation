import { useState } from "react";

export default function CCTVCard({
  dvr,
  cameras,
  notes,
  onCameraCheck,
  onNotesChange,
  onToggleAll,
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const calculateProgress = () => {
    const checkedCount = cameras.filter((camera) => camera).length;
    return Math.round((checkedCount / cameras.length) * 100);
  };

  const getDVRStatus = () => {
    const progress = calculateProgress();
    if (progress === 100)
      return {
        status: "Semua Normal",
        color: "text-green-600 dark:text-green-400",
        bgColor: "bg-green-100 dark:bg-green-900/30",
      };
    if (progress > 0)
      return {
        status: "Ada Masalah",
        color: "text-yellow-600 dark:text-yellow-400",
        bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
      };
    return {
      status: "Belum Dicek",
      color: "text-gray-600 dark:text-gray-400",
      bgColor: "bg-gray-100 dark:bg-gray-700",
    };
  };

  const progress = calculateProgress();
  const status = getDVRStatus();
  const checkedCount = cameras.filter((c) => c).length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-200 hover:shadow-lg">
      {/* DVR Header */}
      <div
        className="p-4 md:p-6 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 md:space-x-4 flex-1 min-w-0">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 dark:text-blue-400 font-bold text-sm">
                  DVR
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white truncate">
                {dvr}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                {cameras.length} Kamera • {checkedCount} Normal
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 md:space-x-4 flex-shrink-0">
            <span
              className={`px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-medium ${status.bgColor} ${status.color} hidden sm:inline-block`}
            >
              {status.status}
            </span>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleAll();
              }}
              className="px-2 md:px-4 py-1 md:py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 
                       text-gray-700 dark:text-gray-300 rounded-lg transition-colors duration-200 text-xs md:text-sm font-medium
                       whitespace-nowrap"
            >
              {cameras.every((camera) => camera) ? "Reset" : "Check All"}
              <span className="hidden sm:inline ml-1">
                {cameras.every((camera) => camera) ? "All" : "Cameras"}
              </span>
            </button>

            <svg
              className={`w-5 h-5 md:w-6 md:h-6 text-gray-400 transform transition-transform duration-200 ${
                isExpanded ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        {/* Mobile Status Badge */}
        <div className="mt-3 sm:hidden">
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${status.bgColor} ${status.color}`}
          >
            {status.status}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-2">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* DVR Content */}
      {isExpanded && (
        <div className="px-4 md:px-6 pb-4 md:pb-6 border-t border-gray-200 dark:border-gray-700">
          {/* Camera Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 md:gap-3 mb-6 mt-4 md:mt-6">
            {cameras.map((isChecked, index) => (
              <div
                key={index}
                onClick={() => onCameraCheck(index)}
                className={`
                  p-2 md:p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:scale-105
                  ${
                    isChecked
                      ? "border-green-500 bg-green-50 dark:bg-green-900/30"
                      : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-blue-400 dark:hover:border-blue-500"
                  }
                `}
              >
                <div className="text-center">
                  <div
                    className={`text-lg md:text-2xl mb-1 w-8 h-8 rounded-full flex items-center justify-center mx-auto ${
                      isChecked
                        ? "bg-green-500 text-white"
                        : "bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400"
                    }`}
                  >
                    {isChecked ? "✓" : "○"}
                  </div>
                  <div className="text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300">
                    Cam {index + 1}
                  </div>
                  <div
                    className={`text-xs mt-1 ${
                      isChecked
                        ? "text-green-600 dark:text-green-400"
                        : "text-gray-500"
                    }`}
                  >
                    {isChecked ? "Normal" : "Unchecked"}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Notes Section */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Catatan untuk {dvr}:
            </label>
            <textarea
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              placeholder="Tambahkan catatan tentang kondisi DVR atau kamera yang bermasalah..."
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg
                       bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent
                       resize-none h-16 md:h-20 text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
}
