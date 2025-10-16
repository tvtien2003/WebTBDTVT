// src/components/layout/Sidebar.tsx
import React from "react";
import { NavLink } from "react-router-dom";
import { Home, Box, ShoppingCart, Users, User, BarChart2, Settings, Megaphone } from "lucide-react";

type User = {
  name: string;
  role: "admin" | "staff";
};

type SidebarProps = {
  user: User | null;
  onLogout: () => void;
  collapsed: boolean;
  onToggle: () => void;
};

type MenuItem = {
  label: string;
  path: string;
  icon: React.ReactNode;
};

// Menu admin
const adminMenuItems: MenuItem[] = [
  { label: "Trang chủ", path: "/admin", icon: <Home size={16} /> },
  { label: "Sản phẩm", path: "/admin/products", icon: <Box size={16} /> },
  { label: "Đơn hàng", path: "/admin/orders", icon: <ShoppingCart size={16} /> },
  { label: "Khách hàng", path: "/admin/customers", icon: <Users size={16} /> },
  { label: "Nhân viên", path: "/admin/staff", icon: <User size={16} /> },
  { label: "Thống kê", path: "/admin/reports", icon: <BarChart2 size={16} /> },
  { label: "Marketing", path: "/admin/marketing", icon: <Megaphone size={16} /> },
  { label: "Cài đặt", path: "/admin/settings", icon: <Settings size={16} /> },
];

// Menu staff
const staffMenuItems: MenuItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: <Home size={16} /> },
  { label: "Đơn hàng", path: "/orders", icon: <ShoppingCart size={16} /> },
  { label: "Khách hàng", path: "/customers", icon: <Users size={16} /> },
  { label: "Thống kê cá nhân", path: "/my-stats", icon: <BarChart2 size={16} /> },
];

export default function Sidebar({ user, onLogout, collapsed, onToggle }: SidebarProps) {
  const menuItems = user?.role === "admin" ? adminMenuItems : staffMenuItems;

  return (
    <aside
      style={{
        width: collapsed ? 60 : 240,
        transition: "width 0.3s",
        background: "#1f2937",
        color: "#fff",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0,
        left: 0,
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "12px",
          borderBottom: "1px solid #374151",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {!collapsed && <strong>TechStore</strong>}
        <button
          onClick={onToggle}
          style={{
            background: "none",
            border: "none",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          {collapsed ? "»" : "«"}
        </button>
      </div>

      {/* User Info */}
      {user && (
        <div
          style={{
            padding: "12px",
            borderBottom: "1px solid #374151",
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "#2563eb",
              color: "#fff",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              marginRight: collapsed ? 0 : 8,
            }}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <div>
              <div style={{ fontSize: 14 }}>{user.name}</div>
              <small style={{ color: "#9ca3af" }}>
                {user.role === "admin" ? "Quản trị viên" : "Nhân viên"}
              </small>
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "8px", overflowY: "auto" }}>
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === "/admin" || item.path === "/dashboard"} // match chính xác cho trang chủ
                style={({ isActive }) => ({
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 12px",
                  borderRadius: 6,
                  textDecoration: "none",
                  color: "#fff",
                  background: isActive ? "#2563eb" : "transparent",
                  gap: 8,
                })}
              >
                <span style={{ display: "flex", justifyContent: "center", width: 20 }}>
                  {item.icon}
                </span>
                {!collapsed && item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer / Logout */}
      <div
        style={{
          padding: "12px",
          borderTop: "1px solid #374151",
        }}
      >
        <button
          onClick={onLogout}
          style={{
            background: "none",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span style={{ width: 20, display: "flex", justifyContent: "center" }}>⎋</span>
          {!collapsed && "Đăng xuất"}
        </button>
      </div>
    </aside>
  );
}
