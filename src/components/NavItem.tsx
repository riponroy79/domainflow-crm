import React from "react";
import { Link, useLocation } from "react-router-dom";

export function NavItem({
  icon,
  label,
  to,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  to: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const location = useLocation();
  const active = location.pathname === to;
  
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}
