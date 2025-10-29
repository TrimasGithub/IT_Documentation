import Sidebar from "./Sidebar";
import { useState, createContext, useContext } from "react";
import { useDarkMode } from "../hooks/useDarkMode";

// Context untuk mengelola state sidebar
const SidebarContext = createContext();

// Context untuk mengelola dark mode
const DarkModeContext = createContext();

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const useDarkModeContext = () => {
  const context = useContext(DarkModeContext);
  if (!context) {
    throw new Error(
      "useDarkModeContext must be used within a DarkModeProvider"
    );
  }
  return context;
};

export default function Layout({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [darkMode, toggleDarkMode] = useDarkMode();

  return (
    <SidebarContext.Provider value={{ isCollapsed, setIsCollapsed }}>
      <DarkModeContext.Provider value={{ darkMode, toggleDarkMode }}>
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
          <Sidebar />
          <div
            className={`flex-1 transition-all duration-300 ${
              isCollapsed ? "ml-16" : "ml-64"
            }`}
          >
            <main className="h-full overflow-auto">{children}</main>
          </div>
        </div>
      </DarkModeContext.Provider>
    </SidebarContext.Provider>
  );
}
