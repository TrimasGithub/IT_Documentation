import Link from "next/link";
import { useRouter } from "next/router";
import { useSidebar, useDarkModeContext } from "./Layout";

export default function Sidebar() {
  const router = useRouter();
  const { isCollapsed, setIsCollapsed } = useSidebar();
  const { darkMode, toggleDarkMode } = useDarkModeContext();

  const menuItems = [
    {
      href: "/dashboard",
      title: "Master Barang",
      desc: "Kelola semua data barang",
    },
    {
      href: "/barang",
      title: "Tambah Barang",
      desc: "Menambah data barang baru",
    },
    {
      href: "/tambah-asset",
      title: "Tambah Asset",
      desc: "Menambah asset IT baru",
    },
    {
      href: "/asset-management",
      title: "Manajemen Aset",
      desc: "Kelola aset & depresiasi",
    },
    {
      href: "/barang-masuk",
      title: "Barang Masuk",
      desc: "Input barang masuk",
    },
    {
      href: "/barang-keluar",
      title: "Barang Keluar",
      desc: "Input barang keluar",
    },
    {
      href: "/supplier",
      title: "Supplier",
      desc: "Kelola data supplier",
    },
    {
      href: "/log-transaksi",
      title: "Log Barang",
      desc: "Riwayat semua barang",
    },
    {
      href: "/cctv-checklist",
      title: "Checklist CCTV",
      desc: "Pengecekan CCTV & DVR",
    },
    {
      href: "/daftar-komputer",
      title: "Daftar PC User",
      desc: "Dokumentasi user PC (IP, email, password)",
    },
    {
      href: "/dokumentasi-password",
      title: "Dokumentasi Password",
      desc: "Simpan alamat & password",
    },
  ];

  const isActive = (href) => {
    return router.pathname === href;
  };

  return (
    <div
      className={`bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ${
        isCollapsed ? "w-16" : "w-64"
      } h-screen fixed left-0 top-0 z-40 flex flex-col`}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <Link href="/">
              <div className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 -m-2 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-md">
                <h1 className="text-lg font-bold text-gray-800 dark:text-gray-200 transition-colors duration-200">
                  IT Documentation
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-200">
                  Develop Mode
                </p>
              </div>
            </Link>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 ease-in-out transform hover:scale-110 hover:shadow-md"
          >
            <svg
              className="w-5 h-5 text-gray-600 dark:text-gray-300 transition-transform duration-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isCollapsed ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"}
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Scrollable Menu Items */}
      <div className="flex-1 overflow-y-auto sidebar-scroll">
        <nav className="p-2">
          {menuItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={`flex items-center p-3 rounded-lg mb-1 cursor-pointer transition-all duration-300 ease-in-out transform sidebar-item relative group ${
                    active
                      ? "bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border-r-4 border-blue-500 shadow-md scale-105"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:shadow-md hover:scale-105 hover:border-l-4 hover:border-blue-300 dark:hover:border-blue-500"
                  }`}
                  title={isCollapsed ? item.title : ""}
                >
                  <div className="w-6 h-6 mr-3 flex-shrink-0 flex items-center justify-center">
                    <div
                      className={`w-3 h-3 rounded-full transition-all duration-200 ${
                        active
                          ? "bg-blue-500 scale-110"
                          : "bg-gray-400 dark:bg-gray-500 hover:bg-blue-400 hover:scale-110"
                      }`}
                    ></div>
                  </div>
                  {!isCollapsed && (
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium transition-colors duration-200 ${
                          active
                            ? "text-blue-700 dark:text-blue-300"
                            : "text-gray-900 dark:text-gray-100"
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate transition-colors duration-200">
                        {item.desc}
                      </p>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Dark Mode Toggle */}
        <div className="p-2">
          <button
            onClick={toggleDarkMode}
            className="w-full flex items-center p-3 rounded-lg cursor-pointer transition-all duration-300 ease-in-out transform hover:bg-gray-50 dark:hover:bg-gray-700 hover:shadow-md hover:scale-105 text-gray-700 dark:text-gray-300"
            title={
              isCollapsed
                ? darkMode
                  ? "Light Mode"
                  : "Dark Mode"
                : darkMode
                ? "Switch to Light Mode"
                : "Switch to Dark Mode"
            }
          >
            <div className="w-6 h-6 mr-3 flex-shrink-0 flex items-center justify-center">
              <svg
                className="w-5 h-5 transition-transform duration-200 hover:scale-110"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {darkMode ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                )}
              </svg>
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 transition-colors duration-200">
                  {darkMode ? "Light Mode" : "Dark Mode"}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate transition-colors duration-200">
                  {darkMode ? "Switch to light theme" : "Switch to dark theme"}
                </p>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="text-center">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              © 2025 Made by finnn16
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
