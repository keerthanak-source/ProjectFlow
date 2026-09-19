import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  PanelLeft,
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    isSidebarOpen,
    setIsSidebarOpen,
    setIsSearchOpen,
    setIsNewProjectOpen,
    isNotificationsOpen,
    setIsNotificationsOpen,
    theme,
    toggleTheme,
    notifications,
    user,
  } = useApp();

  const unreadCount =
    notifications.filter(
      n => !n.read
    ).length;

  return (
    <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-[#0B0F17]/80 backdrop-blur-md sticky top-0 z-10 px-4 md:px-6 flex items-center justify-between transition-colors duration-200">

      {/* LEFT */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">

        <button
          id="btn-toggle-sidebar"
          onClick={() =>
            setIsSidebarOpen(
              !isSidebarOpen
            )
          }
          className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          title="Toggle Sidebar"
        >
          <PanelLeft className="w-5 h-5" />
        </button>

        <button
          id="btn-global-search"
          onClick={() =>
            setIsSearchOpen(true)
          }
          className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-normal text-zinc-400 dark:text-zinc-500 bg-zinc-100/80 dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-800 rounded-lg hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group"
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-4 h-4 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors" />

            <span className="truncate">
              Search projects, tasks, expenses...
            </span>
          </div>

          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 rounded">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-3">

        <button
          id="btn-header-new-project"
          onClick={() =>
            setIsNewProjectOpen(true)
          }
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-sm active:scale-98 transition-all"
        >
          <Plus className="w-4 h-4" />

          <span className="hidden sm:inline">
            New Project
          </span>
        </button>

        {/* NOTIFICATIONS */}
        <div className="relative">
          <button
            id="btn-header-notifications"
            onClick={() =>
              setIsNotificationsOpen(
                !isNotificationsOpen
              )
            }
            className="relative p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />

            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full ring-2 ring-white dark:ring-[#0B0F17]" />
            )}
          </button>
        </div>

        {/* THEME */}
        <button
          id="btn-theme-toggle"
          onClick={toggleTheme}
          className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          title={`Switch to ${
            theme === 'dark'
              ? 'light'
              : 'dark'
          } mode`}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5" />
          ) : (
            <Moon className="w-5 h-5" />
          )}
        </button>

        {/* DATABASE USER */}
        <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-800">

          <div
            className="w-8 h-8 rounded-full bg-blue-600 text-white font-semibold text-xs flex items-center justify-center ring-2 ring-blue-200 dark:ring-blue-900"
            title={`${user.name} • ${user.role}`}
          >
            {user.initials}
          </div>

          <div className="hidden lg:block max-w-[150px]">
            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 truncate">
              {user.name}
            </p>

            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
              {user.role}
            </p>
          </div>

        </div>
      </div>
    </header>
  );
};