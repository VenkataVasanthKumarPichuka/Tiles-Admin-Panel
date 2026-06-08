import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, Search, LogOut, User, Settings } from "lucide-react";
import Sidebar from "./Sidebar";

// ─── USER DROPDOWN ────────────────────────────────────────────────────────────
function UserDropdown() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  // Get user info from localStorage
  const raw = localStorage.getItem("user") || "{}";
  const user = (() => { try { return JSON.parse(raw); } catch { return {}; } })();
  const name = user?.name || user?.username || "Admin";
  const email = user?.email || "";
  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "U";

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("token");
      localStorage.removeItem("adminToken");
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      navigate("/login");
    }
  };

  return (
    <div className="relative">
      {/* ── Trigger button ── */}
      <button
        onClick={() => setOpen(v => !v)}
        className={`
          flex items-center gap-2 py-1.5 pl-1.5 pr-2.5 rounded-xl cursor-pointer transition-all duration-150 font-['DM_Sans']
          ${open ? 'bg-slate-100 border border-slate-200' : 'bg-transparent border border-transparent hover:bg-slate-50 hover:border-slate-200'}
        `}
      >
        {/* Avatar */}
        <div className="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-violet-600 to-pink-500 flex items-center justify-center flex-shrink-0">
          <span className="text-white text-[13px] font-bold">{initials}</span>
        </div>

        {/* Name + role - hidden on mobile */}
        <div className="hidden sm:block text-left leading-tight">
          <p className="m-0 text-[13px] font-semibold text-slate-900 whitespace-nowrap">{name}</p>
          <p className="m-0 text-[11px] text-slate-400">Admin</p>
        </div>

        <ChevronDown
          size={14}
          className={`text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* ── Dropdown panel ── */}
      {open && (
        <div className="absolute top-full right-0 mt-2.5 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-[9999] overflow-hidden animate-[dropIn_0.15s_ease] font-['DM_Sans']">
          {/* User info header */}
          <div className="p-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-violet-600 to-pink-500 flex items-center justify-center flex-shrink-0">
                <span className="text-white text-sm font-bold">{initials}</span>
              </div>
              <div className="overflow-hidden">
                <p className="m-0 text-[13px] font-semibold text-slate-900 truncate">{name}</p>
                {email && <p className="m-0 text-[11px] text-slate-400 truncate">{email}</p>}
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                  Admin
                </span>
              </div>
            </div>
          </div>

          {/* Menu items */}
          <div className="p-1.5">
            <DropdownItem icon={User} label="Profile" onClick={() => setOpen(false)} />
            <DropdownItem icon={Settings} label="Settings" onClick={() => setOpen(false)} />
          </div>

          {/* Divider + Logout */}
          <div className="border-t border-slate-100 p-1.5">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full py-2 px-3 bg-transparent border-none cursor-pointer rounded-lg transition-colors hover:bg-red-50 font-['DM_Sans']"
            >
              <div className="w-[30px] h-[30px] rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                <LogOut size={15} className="text-red-600" />
              </div>
              <span className="text-[13px] font-medium text-red-600">Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function DropdownItem({ icon: Icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2.5 w-full py-2 px-3 bg-transparent border-none cursor-pointer rounded-lg transition-colors hover:bg-slate-50 font-['DM_Sans']"
    >
      <div className="w-[30px] h-[30px] rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
        <Icon size={15} className="text-slate-500" />
      </div>
      <span className="text-[13px] font-medium text-slate-700">{label}</span>
    </button>
  );
}

// ─── ADMIN LAYOUT ─────────────────────────────────────────────────────────────
export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes dropIn { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }
      `}</style>

      <div className="flex h-screen overflow-hidden font-['DM_Sans']">
        {/* ── SIDEBAR — fixed, never moves ── */}
        <Sidebar
          isCollapsed={isCollapsed}
          onToggle={() => setIsCollapsed(v => !v)}
        />

        {/* ── RIGHT SIDE — RESPONSIVE MARGIN FIX ── */}
        {/* ml-16 (64px) on mobile/tablet, lg:ml-60 (240px) on desktop */}
        <div className={`
          flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-slate-100
          transition-all duration-300 ease-in-out
          ml-16 lg:ml-60
        `}>
          {/* ── TOP BAR ── */}
          <header className="h-15 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-7 flex-shrink-0 z-50 shadow-sm">
            {/* Search */}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search…"
                className="py-2 pl-8 pr-3.5 border border-slate-200 rounded-lg text-[13px] text-slate-900 bg-slate-50 outline-none w-44 sm:w-56 transition-colors focus:border-teal-700 font-['DM_Sans']"
              />
            </div>

            {/* Right side: bell + user */}
            <div className="flex items-center gap-3">
              {/* Notification bell */}
              <button className="relative w-[38px] h-[38px] bg-slate-50 border border-slate-200 rounded-lg cursor-pointer flex items-center justify-center transition-all hover:bg-slate-100 hover:border-slate-300">
                <Bell size={17} className="text-slate-500" />
                {/* Red dot */}
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-red-500 border border-white" />
              </button>

              {/* User dropdown */}
              <UserDropdown />
            </div>
          </header>

          {/* ── PAGE CONTENT ── */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-100 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}