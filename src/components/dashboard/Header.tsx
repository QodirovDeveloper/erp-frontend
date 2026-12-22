import {
  Bell,
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getActiveNavItem } from "../../config/navigation";
import { useUserStore } from "../../stores/user.store";
import { LogoutModal } from "./LogoutModal";
import useLogout from "../../hooks/api/useLogout";

interface HeaderProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobile: () => void;
}

const SAMPLE_NOTIFICATIONS = [
  {
    id: 1,
    title: "Yangi talaba ro'yxatga olindi",
    description: "Fullstack FN-14 guruhiga 3 nafar talaba qo'shildi",
    time: "12 daqiqa oldin",
    unread: true,
  },
  {
    id: 2,
    title: "Davomat hisoboti tayyor",
    description: "Chilonzor filiali bo'yicha kunlik davomat 97.2%",
    time: "1 soat oldin",
    unread: true,
  },
  {
    id: 3,
    title: "To'lov tasdiqlandi",
    description: "Oylik kurs to'lovi muvaffaqiyatli qabul qilindi",
    time: "3 soat oldin",
    unread: false,
  },
] as const;

function getInitials(fullName?: string, role?: string): string {
  const source = (fullName || role || "U").trim();
  const parts = source.split(/[\s_]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export const Header = ({
  collapsed,
  onToggleCollapse,
  onOpenMobile,
}: HeaderProps) => {
  const location = useLocation();
  const { user } = useUserStore();
  const [logout] = useLogout();
  const activeItem = getActiveNavItem(location.pathname);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setLogoutOpen(false);
  };

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const unreadCount = SAMPLE_NOTIFICATIONS.filter((n) => n.unread).length;
  const initials = getInitials(user?.fullName, user?.role);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Chap tomon: Menyu tugmalari va Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobil menyu tugmasi */}
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Menyuni ochish"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Desktop sidebar yig'ish tugmasi */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={
            collapsed ? "Yon panelni kengaytirish" : "Yon panelni yig'ish"
          }
          title={collapsed ? "Yon panelni kengaytirish" : "Yon panelni yig'ish"}
          className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4.5 w-4.5" />
          ) : (
            <PanelLeftClose className="h-4.5 w-4.5" />
          )}
        </button>

        {/* Breadcrumb / Joriy sahifa */}
        <div className="flex items-center gap-1.5 text-sm min-w-0">
          <Link
            to="/"
            className="hidden sm:inline font-medium text-slate-400 hover:text-slate-600 transition-colors"
          >
            Dashboard
          </Link>
          <ChevronRight className="hidden sm:inline h-4 w-4 shrink-0 text-slate-300" />
          <span className="truncate font-semibold text-slate-900">
            {activeItem?.label ?? "Bo'lim"}
          </span>
        </div>
      </div>

      {/* O'ng tomon: Global qidiruv, bildirishnoma va profil */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Global qidiruv */}
        <div className="relative hidden md:block w-64 lg:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Talaba, guruh yoki xodim qidirish..."
            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2 pl-9 pr-16 text-xs text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400">
            Ctrl K
          </kbd>
        </div>

        {/* Bildirishnomalar */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Bildirishnomalar"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <Bell className="h-4.5 w-4.5" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-600" />
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-200/70">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
                <span className="text-sm font-semibold text-slate-900">
                  Bildirishnomalar
                </span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-600">
                  {unreadCount} ta yangi
                </span>
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {SAMPLE_NOTIFICATIONS.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-slate-50 transition-colors"
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        item.unread ? "bg-indigo-600" : "bg-slate-300"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-800">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                        {item.description}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {item.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="hidden sm:block h-6 w-px bg-slate-200" />

        {/* Profil menyusi */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl p-1 pr-2 hover:bg-slate-100/80 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-xs font-bold text-white shadow-xs">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-800 leading-tight">
                {user?.fullName ?? "Foydalanuvchi"}
              </p>
              <p className="font-mono text-[10px] font-medium text-indigo-600">
                {user?.role ?? ""}
              </p>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 origin-top-right rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-200/70">
              <div className="px-3 py-2.5 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-900">
                  {user?.fullName ?? "Foydalanuvchi"}
                </p>
                <p className="font-mono text-xs text-slate-500">
                  @{user?.username ?? "user"}
                </p>
                <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-700">
                  <Shield className="h-3 w-3" />
                  {user?.role}
                </div>
              </div>

              <div className="py-1">
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  Profil ma&apos;lumotlari
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  Tizim sozlamalari
                </Link>
              </div>

              <div className="border-t border-slate-100 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setLogoutOpen(true);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Tizimdan chiqish
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <LogoutModal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
      />
    </header>
  );
};
