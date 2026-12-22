import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Building2,
  Check,
  ChevronDown,
  GraduationCap,
  LogOut,
  X,
} from "lucide-react";
import {
  NAVIGATION_SECTIONS,
  type BranchOption,
} from "../../config/navigation";
import { LogoutModal } from "./LogoutModal";
import useLogout from "../../hooks/api/useLogout";
import { useBranches } from "../../hooks/api/useBranches";
import { useUserStore } from "../../stores/user.store";

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function getInitials(fullName?: string, role?: string): string {
  const source = (fullName || role || "U").trim();
  const parts = source.split(/[\s_]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export const Sidebar = ({
  collapsed,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) => {
  const [logout] = useLogout();
  const { user } = useUserStore();
  const { data: branches = [] } = useBranches({ isActive: "true" });

  const branchOptions: BranchOption[] = [
    {
      id: "all",
      name: "Barcha filiallar",
      address: `${branches.length} ta faol filial`,
    },
    ...branches.map((b) => ({
      id: String(b.id),
      name: b.name,
      address: b.address,
    })),
  ];

  const [selectedBranchId, setSelectedBranchId] = useState<string>("all");
  const selectedBranch =
    branchOptions.find((b) => b.id === selectedBranchId) ?? branchOptions[0];

  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setLogoutOpen(false);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobil qoraytirilgan fon */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs transition-opacity lg:hidden"
        />
      )}

      {/* Sidebar konteyneri */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#090D16] text-slate-300 border-r border-white/[0.07] transition-all duration-200 ease-out lg:static lg:z-auto ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "lg:w-[80px] w-[276px]" : "w-[276px]"}`}
      >
        {/* Brend qismi */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-white/[0.07] px-4 ${
            collapsed ? "lg:justify-center justify-between" : "justify-between"
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-md shadow-indigo-500/20 ring-1 ring-white/15">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div
              className={`transition-opacity duration-150 ${
                collapsed ? "lg:hidden" : "block"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-white">
                  Zarba
                </span>
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-300 ring-1 ring-inset ring-indigo-400/25">
                  ERP
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                O&apos;quv markazi
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Menyuni yopish"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filial tanlagich */}
        <div className="px-3 pt-3.5 pb-2 relative">
          <button
            type="button"
            onClick={() => setBranchMenuOpen((prev) => !prev)}
            title={collapsed ? selectedBranch.name : undefined}
            className={`flex w-full items-center rounded-xl bg-white/[0.04] text-left ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.07] transition-colors ${
              collapsed
                ? "lg:justify-center lg:p-2.5 justify-between px-3 py-2.5"
                : "justify-between px-3 py-2.5"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
                <Building2 className="h-4 w-4" />
              </span>
              <div className={`min-w-0 ${collapsed ? "lg:hidden" : "block"}`}>
                <p className="truncate text-xs font-semibold text-white">
                  {selectedBranch.name}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  {selectedBranch.address}
                </p>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                branchMenuOpen ? "rotate-180" : ""
              } ${collapsed ? "lg:hidden" : "block"}`}
            />
          </button>

          {branchMenuOpen && (
            <div
              className={`absolute z-30 mt-1.5 rounded-xl bg-[#111827] p-1.5 shadow-2xl ring-1 ring-white/15 ${
                collapsed ? "left-3 w-60" : "inset-x-3"
              }`}
            >
              <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Filialni tanlang
              </p>
              {branchOptions.map((branch) => {
                const isSelected = branch.id === selectedBranch.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => {
                      setSelectedBranchId(branch.id);
                      setBranchMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? "bg-indigo-600/20 text-white"
                        : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate font-medium">{branch.name}</p>
                      <p className="truncate text-[11px] text-slate-400">
                        {branch.address}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Navigatsiya menyusi */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
          {NAVIGATION_SECTIONS.map((section) => (
            <div key={section.title}>
              <p
                className={`mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 ${
                  collapsed ? "lg:hidden" : "block"
                }`}
              >
                {section.title}
              </p>
              {collapsed && (
                <div className="hidden lg:block mx-3 mb-2 border-t border-white/[0.06]" />
              )}

              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        end={item.path === "/"}
                        onClick={onCloseMobile}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          `group relative flex items-center rounded-xl text-sm font-medium transition-all duration-150 ${
                            collapsed
                              ? "lg:justify-center lg:px-0 lg:py-2.5 px-3 py-2.5 gap-3"
                              : "px-3 py-2.5 gap-3"
                          } ${
                            isActive
                              ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
                              : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                                isActive
                                  ? "text-white"
                                  : "text-slate-400 group-hover:text-slate-200"
                              }`}
                            />
                            <span
                              className={`flex-1 truncate ${
                                collapsed ? "lg:hidden" : "block"
                              }`}
                            >
                              {item.label}
                            </span>
                            {item.badge && (
                              <span
                                className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium ${
                                  collapsed ? "lg:hidden" : "inline-flex"
                                } ${
                                  isActive
                                    ? "bg-white/20 text-white"
                                    : "bg-white/[0.06] text-slate-300"
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Pastki foydalanuvchi va chiqish qismi */}
        <div className="border-t border-white/[0.07] p-3">
          <div
            className={`flex items-center rounded-xl bg-white/[0.03] p-2.5 ring-1 ring-inset ring-white/[0.06] ${
              collapsed
                ? "lg:flex-col lg:gap-2 justify-between gap-2.5"
                : "justify-between gap-2.5"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-xs font-bold text-white ring-2 ring-white/10">
                {getInitials(user?.fullName, user?.role)}
              </div>
              <div className={`min-w-0 ${collapsed ? "lg:hidden" : "block"}`}>
                <p className="truncate text-xs font-semibold text-white">
                  {user?.fullName ?? "Foydalanuvchi"}
                </p>
                <p className="truncate font-mono text-[11px] text-slate-400">
                  @{user?.username ?? "user"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLogoutOpen(true)}
              title="Tizimdan chiqish"
              aria-label="Tizimdan chiqish"
              className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <LogoutModal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
      />
    </>
  );
};
