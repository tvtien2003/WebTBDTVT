// src/pages/Admin/Dashboard.tsx
import React, { useEffect, useState } from "react";
import Sidebar from "../../components/layout/Sidebar";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../firebase";
import {
  collection,
  getDocs,
  query,
  where,
  DocumentData,
} from "firebase/firestore";
import {
  ShoppingCart,
  Users,
  Package,
  DollarSign,
  TrendingUp,
  Loader2,
  Star,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// ------------------ TYPES ------------------
interface Stats {
  revenue: number;
  orders: number;
  customers: number;
  products: number;
}

interface Order {
  id: string;
  total: number;
  customerName: string;
  status: string;
  paymentStatus: string;
  orderNumber?: string;
  createdAt?: any;
}

interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  stock: number;
  category?: string;
}

// ------------------ MAIN COMPONENT ------------------
export default function Dashboard() {
  const { userInfo, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<Stats>({
    revenue: 0,
    orders: 0,
    customers: 0,
    products: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [topProducts, setTopProducts] = useState<Product[]>([]);
  const [revenueData, setRevenueData] = useState<
    { month: string; revenue: number }[]
  >([]);
  const [categoryData, setCategoryData] = useState<
    { name: string; value: number; color: string }[]
  >([]);

  // ------------------ FETCH DATA ------------------
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Lấy các đơn hàng đã thanh toán & giao
        const ordersQuery = query(
          collection(db, "orders"),
          where("status", "==", "delivered"),
          where("paymentStatus", "==", "paid")
        );
        const ordersSnap = await getDocs(ordersQuery);
        const ordersData: Order[] = ordersSnap.docs.map((doc) => {
          const data = doc.data() as DocumentData;
          return {
            id: doc.id,
            total: data.total || 0,
            customerName: data.customerName || "",
            status: data.status || "",
            paymentStatus: data.paymentStatus || "",
            orderNumber: data.orderNumber || "",
            createdAt: data.createdAt || null,
          };
        });

        // Tính tổng doanh thu
        const totalRevenue = ordersData.reduce(
          (sum, o) => sum + (o.total || 0),
          0
        );

        // Lấy danh sách sản phẩm
        const productsSnap = await getDocs(collection(db, "products"));
        const productsData: Product[] = productsSnap.docs.map((doc) => {
          const data = doc.data() as DocumentData;
          return {
            id: doc.id,
            name: data.name || "",
            brand: data.brand || "",
            category: data.category || data.brand || "Khác",
            price: data.price || 0,
            stock: data.stock || 0,
          };
        });

        // Lấy danh sách khách hàng
        const customersSnap = await getDocs(collection(db, "users"));
        const customersCount = customersSnap.docs.filter(
          (doc) => doc.data().role === "customer"
        ).length;

        // Doanh thu 12 tháng gần nhất
        const months = Array.from({ length: 12 }, (_, i) => `T${i + 1}`);
        const revenueByMonth: Record<string, number> = {};
        months.forEach((m) => (revenueByMonth[m] = 0));

        ordersData.forEach((order) => {
          if (order.createdAt) {
            const date = order.createdAt.toDate
              ? order.createdAt.toDate()
              : new Date(order.createdAt);
            const monthLabel = `T${date.getMonth() + 1}`;
            if (monthLabel in revenueByMonth)
              revenueByMonth[monthLabel] += order.total || 0;
          }
        });

        const revenueChartData = months.map((m) => ({
          month: m,
          revenue: revenueByMonth[m],
        }));

        // Phân bố danh mục sản phẩm
        const categoryCount: Record<string, number> = {};
        productsData.forEach((p) => {
          const cat = p.category || "Khác";
          categoryCount[cat] = (categoryCount[cat] || 0) + 1;
        });

        const totalProducts = productsData.length || 1;
        const colors = [
          "#2563eb",
          "#16a34a",
          "#facc15",
          "#dc2626",
          "#9333ea",
          "#06b6d4",
        ];

        const categoryChartData = Object.entries(categoryCount).map(
          ([name, count], i) => ({
            name,
            value: Math.round((count / totalProducts) * 100),
            color: colors[i % colors.length],
          })
        );

        // Cập nhật state
        setStats({
          revenue: totalRevenue,
          orders: ordersData.length,
          customers: customersCount,
          products: productsData.length,
        });
        setRecentOrders(ordersData.slice(-5).reverse());
        setTopProducts(productsData.slice(0, 5));
        setRevenueData(revenueChartData);
        setCategoryData(categoryChartData);
      } catch (err) {
        console.error("Error loading dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statCards = [
    {
      title: "Doanh thu",
      value: `${(stats.revenue / 1_000_000).toFixed(1)}M`,
      icon: DollarSign,
      bgColor: "#d1fae5",
      color: "#10b981",
    },
    {
      title: "Đơn hàng",
      value: stats.orders,
      icon: ShoppingCart,
      bgColor: "#dbeafe",
      color: "#3b82f6",
    },
    {
      title: "Khách hàng",
      value: stats.customers,
      icon: Users,
      bgColor: "#fef3c7",
      color: "#f59e0b",
    },
    {
      title: "Sản phẩm",
      value: stats.products,
      icon: Package,
      bgColor: "#ede9fe",
      color: "#8b5cf6",
    },
  ];

  // ------------------ RENDER ------------------
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-500">
        <Loader2 className="animate-spin mr-2" /> Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar
        user={userInfo}
        onLogout={logout}
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />

      <main
        style={{
          flex: 1,
          marginLeft: collapsed ? 60 : 240,
          transition: "margin-left 0.3s",
          padding: 24,
          background: "#f3f4f6",
          fontFamily: "sans-serif",
          overflowY: "auto",
        }}
      >
        <h1 style={{ fontSize: 28, fontWeight: "bold", marginBottom: 8 }}>
          Dashboard
        </h1>
        <p style={{ color: "#6b7280", marginBottom: 24 }}>
          Xin chào, {userInfo?.name} 👋
        </p>

        {/* --- STAT CARDS --- */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
            marginBottom: 24,
          }}
        >
          {statCards.map((stat) => (
            <div
              key={stat.title}
              style={{
                background: "#fff",
                padding: 16,
                borderRadius: 12,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
              }}
            >
              <div>
                <div style={{ fontSize: 14, color: "#6b7280" }}>
                  {stat.title}
                </div>
                <div style={{ fontSize: 22, fontWeight: "bold", marginTop: 4 }}>
                  {stat.value}
                </div>
              </div>
              <div
                style={{
                  background: stat.bgColor,
                  padding: 12,
                  borderRadius: 8,
                }}
              >
                <stat.icon color={stat.color} size={24} />
              </div>
            </div>
          ))}
        </div>

        {/* --- CHARTS --- */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 16,
              boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
            }}
          >
            <h3
              style={{
                fontWeight: "bold",
                marginBottom: 12,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <TrendingUp size={20} color="#3b82f6" /> Doanh thu 12 tháng gần
              nhất
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}M`} />
                <Tooltip
                  formatter={(value: number) =>
                    `${(value / 1_000_000).toFixed(1)}M VNĐ`
                  }
                />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 16,
              boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
            }}
          >
            <h3 style={{ fontWeight: "bold", marginBottom: 12 }}>
              Phân bố danh mục sản phẩm
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                >
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ marginTop: 12 }}>
              {categoryData.map((item) => (
                <div
                  key={item.name}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 4,
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        background: item.color,
                      }}
                    ></span>
                    {item.name}
                  </span>
                  <span>{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* --- TABLES --- */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}
        >
          {/* Đơn hàng gần đây */}
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 16,
              boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
            }}
          >
            <h3 style={{ fontWeight: "bold", marginBottom: 12 }}>
              Đơn hàng gần đây
            </h3>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", color: "#6b7280" }}>
                  <th>Mã</th>
                  <th>Khách hàng</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} style={{ borderTop: "1px solid #e5e7eb" }}>
                    <td>#{o.orderNumber || o.id.slice(0, 6)}</td>
                    <td>{o.customerName}</td>
                    <td>{o.total.toLocaleString()}₫</td>
                    <td>
                      <span
                        style={{
                          background: "#d1fae5",
                          color: "#065f46",
                          fontSize: 12,
                          padding: "2px 6px",
                          borderRadius: 6,
                        }}
                      >
                        {o.paymentStatus === "paid"
                          ? "Đã thanh toán"
                          : "Chưa thanh toán"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Top sản phẩm */}
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 16,
              boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
            }}
          >
            <h3 style={{ fontWeight: "bold", marginBottom: 12 }}>
              Sản phẩm nổi bật
            </h3>
            <ul style={{ listStyle: "none", padding: 0 }}>
              {topProducts.map((p) => (
                <li
                  key={p.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "8px 0",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: "bold" }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: "#6b7280" }}>
                      {p.brand} | {p.category}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: "bold" }}>
                      {p.price.toLocaleString()}₫
                    </div>
                    <div style={{ fontSize: 12, color: "#9ca3af" }}>
                      {p.stock} tồn
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
