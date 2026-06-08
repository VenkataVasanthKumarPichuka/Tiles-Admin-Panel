import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Package, Layers, ShoppingCart,
  Users, LogOut, ChevronLeft, ChevronRight, Star, Tag,
} from "lucide-react";
import { useLogout } from "../hooks/useLogout";

const Sidebar = ({ isCollapsed, onToggle }) => {
  const location = useLocation();
  const { logout } = useLogout();
  const [hovered, setHovered] = useState(null);

  const links = [
    { to: "/admin",              label: "Dashboard",     icon: LayoutDashboard, exact: true },
    { to: "/admin/categories",   label: "Categories",    icon: Layers },
    { to: "/admin/subcategories",label: "SubCategories", icon: Layers },
    { to: "/admin/products",     label: "Products",      icon: Package },
    { to: "/admin/orders",       label: "Orders",        icon: ShoppingCart },
    { to: "/admin/customers",    label: "Customers",     icon: Users },
    { to: "/admin/reviews",      label: "Review",        icon: Star },
    { to: "/admin/coupons",      label: "Coupons",       icon: Tag },
  ];

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
    }
  };

  const isActive = (link) => {
    if (link.exact) return location.pathname === link.to;
    return location.pathname === link.to || location.pathname.startsWith(link.to + "/");
  };

  return (
    <aside className="fixed top-0 left-0 bottom-0 z-[100] flex flex-col overflow-hidden border-r border-[#0070ad]/[0.08] bg-gradient-to-b from-[#0a1628] to-[#0f1c2e] transition-all duration-300 ease-in-out w-16 lg:w-60">
      
      {/* ── Logo header ── */}
      <div className="flex items-center justify-center lg:justify-between flex-shrink-0 min-h-16 px-3 py-4 border-b border-[#0070ad]/[0.08]">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-9 h-9 rounded-lg flex-shrink-0 bg-gradient-to-br from-[#005078] to-[#0070ad] flex items-center justify-center shadow-lg shadow-[#0070ad]/30">
            <span className="text-white font-extrabold text-sm font-['DM_Sans']">A</span>
          </div>
          <div className="hidden lg:block overflow-hidden">
            <p className="m-0 font-bold text-sm text-[#e8f4f8] leading-tight whitespace-nowrap font-['DM_Sans']">Admin</p>
            <p className="m-0 text-[11px] text-[#6b8fa3] whitespace-nowrap font-['DM_Sans']">The Fashion Spot</p>
          </div>
        </div>

        <button
          onClick={onToggle}
          className="hidden lg:flex w-7 h-7 rounded-lg bg-[#0070ad]/10 border border-[#0070ad]/20 text-[#6b8fa3] items-center justify-center flex-shrink-0 transition-colors hover:bg-[#0070ad]/20"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* ── Nav links ── */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-2.5 px-2">
        {links.map((link) => {
          const active = isActive(link);
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.exact}
              onMouseEnter={() => setHovered(link.label)}
              onMouseLeave={() => setHovered(null)}
              className={`
                flex items-center gap-2.5 rounded-[10px] mb-0.5 relative transition-all duration-150 no-underline
                py-2.5 px-0 lg:px-3 justify-center lg:justify-start
                ${active
                  ? "bg-gradient-to-r from-[#005078] to-[#0070ad] shadow-lg shadow-[#005078]/30"
                  : "bg-transparent hover:bg-[#0070ad]/10"
                }
              `}
            >
              {/* Active left bar */}
              {active && (
                <div className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#00d4ff] rounded-r-[3px]" />
              )}

              {/* Icon */}
              <div className={`
                w-[34px] h-[34px] rounded-lg flex-shrink-0 flex items-center justify-center transition-colors
                ${active ? "bg-white/15" : "bg-transparent"}
              `}>
                <Icon size={18} className={active ? "text-white" : "text-[#6b8fa3]"} />
              </div>

              {/* Label */}
              <span className={`
                hidden lg:block text-[13px] font-['DM_Sans'] whitespace-nowrap transition-colors
                ${active ? "font-semibold text-white" : "font-medium text-[#6b8fa3]"}
              `}>
                {link.label}
              </span>

              {/* Tooltip when collapsed */}
              {isCollapsed && hovered === link.label && (
                <div className="hidden lg:block absolute left-full ml-3 px-3 py-1.5 bg-[#0f1c2e] text-[#e8f4f8] text-xs font-medium rounded-lg whitespace-nowrap shadow-xl border border-[#0070ad]/30 font-['DM_Sans'] z-[200] pointer-events-none">
                  {link.label}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* ── Logout ── */}
      <div className="p-2 border-t border-[#0070ad]/[0.08] flex-shrink-0">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 w-full py-2.5 px-0 lg:px-3 rounded-[10px] bg-transparent border-none cursor-pointer text-red-400 transition-colors hover:bg-red-500/10 justify-center lg:justify-start font-['DM_Sans']"
        >
          <div className="w-[34px] h-[34px] rounded-lg flex items-center justify-center flex-shrink-0">
            <LogOut size={18} className="text-red-400" />
          </div>
          <span className="hidden lg:block text-[13px] font-medium whitespace-nowrap">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;