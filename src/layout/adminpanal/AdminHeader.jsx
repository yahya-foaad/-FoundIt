import { useState } from "react";
import { NavLink } from "react-router-dom";
import AuraCard from "../user/AuraCard.jsx"; // adjust path if needed

const maxWidthClasses = {
  sm: "max-w-[640px]",
  md: "max-w-[768px]",
  lg: "max-w-[1024px]",
  xl: "max-w-[1280px]",
  "2xl": "max-w-[1536px]",
  full: "max-w-full",
};

const positionClasses = {
  static: "",
  sticky: "sticky top-0",
  fixed: "fixed top-0",
};

export function Navbar({
  brand,
  items = [],
  rightContent,
  className = "",
  maxWidth = "lg",
  position = "sticky",
  dir = "rtl",
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav
      dir={dir}
      className={[
        "z-40 w-full border-b border-slate-800 bg-slate-900/95 text-slate-200 backdrop-blur-md shadow-lg shadow-slate-950/25",
        positionClasses[position],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className={[
          "navbar mx-auto min-h-16 px-4 sm:px-6",
          maxWidth !== "full" && maxWidthClasses[maxWidth],
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* Start: Mobile Menu Toggle + Brand */}
        <div className="navbar-start gap-3">
          <button
            type="button"
            className="btn btn-ghost btn-square text-slate-200 hover:bg-slate-800 hover:text-white md:hidden"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            <span className="sr-only">Menu</span>
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>

          {brand}
        </div>

        {/* Center: Desktop Menu */}
        <div className="navbar-center hidden md:flex">
          <ul className="menu menu-horizontal gap-1.5 px-1">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-2 font-['Cairo'] text-sm transition-all ${
                      isActive
                        ? "bg-sky-500/15 font-bold text-sky-400 ring-1 ring-sky-400/30"
                        : "font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        {/* End: Logout */}
        {rightContent && (
          <div className="navbar-end hidden md:flex">{rightContent}</div>
        )}
      </div>

      {/* Mobile Full-Width Menu */}
      {isMenuOpen && (
        <div className="border-t border-slate-800 bg-slate-900 md:hidden">
          <ul className="flex flex-col gap-2 p-4">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setIsMenuOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2 font-['Cairo'] text-sm transition-colors ${
                      isActive
                        ? "bg-slate-800 font-semibold text-sky-400"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            {rightContent && (
              <li className="mt-4 flex flex-col gap-2 border-t border-slate-800 pt-4">
                {rightContent}
              </li>
            )}
          </ul>
        </div>
      )}
    </nav>
  );
}

const adminLinks = [
  { to: "/admin", label: "لوحة التحكم", end: true },
  { to: "/admin/requests", label: "طلبات النشر" },
  { to: "/admin/reports", label: "الإبلاغات" },
  { to: "/admin/users", label: "المستخدمون" },
];

export default function AdminHeader() {
  return (
    <Navbar
      maxWidth="lg"
      position="sticky"
      brand={
        <NavLink to="/admin" className="transition-opacity hover:opacity-90">
          <AuraCard />
        </NavLink>
      }
      items={adminLinks}
      rightContent={
        <button
          type="button"
          className="btn btn-error btn-outline btn-sm md:btn-md w-full font-['Cairo'] text-red-400 hover:text-white md:w-auto"
        >
          تسجيل الخروج
        </button>
      }
    />
  );
}
