// src/pages/Admin/Orders/Orders.tsx
import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  DocumentData,
  DocumentSnapshot,
} from "firebase/firestore";
import { db } from "../../../firebase";
import { Eye } from "lucide-react";
import Sidebar from "../../../components/layout/Sidebar";
import { useAuth } from "../../../contexts/AuthContext";

type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  category?: string;
  stock: number;
  origin: string;
  status: string;
  specs?: Record<string, string>;
};

type OrderItem = {
  productId: string;
  productName: string;
  quantity: number;
  total: number;
};

type Order = {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  items: OrderItem[];
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  notes?: string;
  status: string;
  createdAt: any;
  deliveredAt?: any;
};

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const { userInfo, logout } = useAuth();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // 🔹 Thêm state mới
  const [ordersFilter, setOrdersFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 Lấy danh sách đơn hàng
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "orders"));
      const orderList: Order[] = querySnapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as Order[];
      setOrders(orderList);
    } catch (err) {
      console.error("Lỗi tải đơn hàng:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // 🔵 Dịch trạng thái đơn hàng sang tiếng Việt
  const translateStatus = (status: string) => {
    switch (status) {
      case "pending":
        return "Chờ xác nhận";
      case "confirmed":
        return "Đã xác nhận";
      case "processing":
        return "Đang xử lý";
      case "shipped":
        return "Đang giao hàng";
      case "delivered":
        return "Đã giao hàng";
      case "cancelled":
        return "Đã hủy";
      default:
        return "Không xác định";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "confirmed":
        return "bg-blue-100 text-blue-700";
      case "processing":
        return "bg-purple-100 text-purple-700";
      case "shipped":
        return "bg-orange-100 text-orange-700";
      case "delivered":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // 🔵 Dịch phương thức thanh toán
  const translatePaymentMethod = (method: string) => {
    switch (method) {
      case "cash":
        return "Tiền mặt";
      case "momo":
        return "Momo";
      case "bank":
        return "Chuyển khoản ngân hàng";
      case "cod":
        return "Thanh toán khi nhận hàng (COD)";
      default:
        return "Khác";
    }
  };

  // 🔵 Dịch trạng thái thanh toán
  const translatePaymentStatus = (status: string) => {
    switch (status) {
      case "paid":
        return "Đã thanh toán";
      case "unpaid":
        return "Chưa thanh toán";
      default:
        return "Không xác định";
    }
  };

  // ✅ Xem chi tiết sản phẩm
  const handleViewProduct = async (id: string) => {
    try {
      const ref = doc(db, "products", id);
      const snap: DocumentSnapshot<DocumentData> = await getDoc(ref);

      if (!snap.exists()) {
        alert("Không tìm thấy thông tin sản phẩm!");
        return;
      }

      const data = snap.data() as unknown as Omit<Product, "id">;
      const product: Product = {
        id: snap.id,
        ...data,
      };

      setSelectedProduct(product);
    } catch (error) {
      console.error("Lỗi khi lấy sản phẩm:", error);
      alert("Đã xảy ra lỗi khi tải thông tin sản phẩm.");
    }
  };

  // ✅ Cập nhật trạng thái đơn hàng
const updateOrderStatus = async (orderId: string, newStatus: string) => {
  try {
    const orderRef = doc(db, "orders", orderId);

    // Nếu đơn đã giao => cập nhật thêm paymentStatus = "paid"
    const updateData: any = { status: newStatus };
    if (newStatus === "delivered") {
      updateData.paymentStatus = "paid";
      updateData.deliveredAt = new Date(); // cập nhật thời gian giao hàng luôn (nếu muốn)
    }

    await setDoc(orderRef, updateData, { merge: true });

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, ...updateData }
          : o
      )
    );

    setSelectedOrder((prev) =>
      prev ? { ...prev, ...updateData } : prev
    );

    if (newStatus === "delivered") {
      alert("Đơn hàng đã giao và được đánh dấu là ĐÃ THANH TOÁN ✅");
    }

  } catch (err) {
    console.error("Lỗi cập nhật trạng thái:", err);
    alert("Không thể cập nhật trạng thái!");
  }
};

  // 🔹 Hàm format ngày an toàn
  const formatDate = (timestamp: any) => {
    if (!timestamp) return "—";
    try {
      if (timestamp.toDate) return timestamp.toDate().toLocaleString("vi-VN");
      return new Date(timestamp).toLocaleString("vi-VN");
    } catch {
      return "—";
    }
  };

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
          overflowY: "auto",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <h1 style={{ fontSize: 28, fontWeight: "bold", color: "#1f2937" }}>
            Quản lý đơn hàng
          </h1>
          <span style={{ color: "#6b7280" }}>
            Tổng đơn: {orders.length.toLocaleString()}
          </span>
        </div>

        {/* 🔹 Thống kê nhanh */}
        <div
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            marginBottom: 16,
          }}
        >
          {[
            { key: "pending", color: "#facc15" },
            { key: "confirmed", color: "#3b82f6" },
            { key: "shipped", color: "#fb923c" },
            { key: "delivered", color: "#10b981" },
          ].map((s) => {
            const total = orders
              .filter((o) => o.status === s.key)
              .reduce((sum, o) => sum + o.total, 0);
            return (
              <div
                key={s.key}
                style={{
                  background: s.color,
                  color: "#fff",
                  borderRadius: 8,
                  padding: "8px 12px",
                  fontWeight: 600,
                }}
              >
                {translateStatus(s.key)}: {total.toLocaleString("vi-VN")} ₫
              </div>
            );
          })}
        </div>

        {/* 🔹 Ô tìm kiếm */}
        <div
          style={{
            marginBottom: 16,
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
          }}
        >
          <input
            type="text"
            placeholder="Tìm kiếm theo tên khách hoặc SĐT..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              maxWidth: 320,
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid #d1d5db",
            }}
          />
        </div>

        {/* 🔹 Bộ lọc trạng thái */}
        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            marginBottom: 16,
            alignItems: "center",
          }}
        >
          <label style={{ fontWeight: 600 }}>Lọc theo trạng thái:</label>
          {[
            "all",
            "pending",
            "confirmed",
            "processing",
            "shipped",
            "delivered",
            "cancelled",
          ].map((status) => (
            <button
              key={status}
              onClick={() =>
                setOrdersFilter(status === "all" ? "" : status)
              }
              style={{
                background:
                  ordersFilter === status ||
                  (status === "all" && ordersFilter === "")
                    ? "#2563eb"
                    : "#e5e7eb",
                color:
                  ordersFilter === status ||
                  (status === "all" && ordersFilter === "")
                    ? "#fff"
                    : "#374151",
                padding: "6px 12px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                fontWeight: 500,
              }}
            >
              {status === "all" ? "Tất cả" : translateStatus(status)}
            </button>
          ))}
        </div>

        {/* Danh sách đơn hàng */}
        {loading ? (
          <p style={{ textAlign: "center", color: "#6b7280" }}>
            Đang tải dữ liệu...
          </p>
        ) : orders.length === 0 ? (
          <p style={{ color: "#6b7280", fontStyle: "italic" }}>
            Không có đơn hàng nào.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))",
              gap: 16,
            }}
          >
            {orders
              .filter((o) => (ordersFilter ? o.status === ordersFilter : true))
              .filter(
                (o) =>
                  o.customerName
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                  o.customerPhone.includes(searchQuery)
              )
              .map((order) => (
                <div
                  key={order.id}
                  style={{
                    background: "#fff",
                    borderRadius: 12,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    padding: 16,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <div>
                      <h3 style={{ fontWeight: 600, color: "#111827" }}>
                        {order.customerName}
                      </h3>
                      <p style={{ fontSize: 13, color: "#6b7280" }}>
                        {order.customerPhone}
                        {order.customerEmail && ` • ${order.customerEmail}`}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {translateStatus(order.status)}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: "#6b7280" }}>
                    Địa chỉ giao: {order.shippingAddress}
                  </p>
                  <p style={{ fontSize: 13, color: "#6b7280" }}>
                    Ngày đặt: {formatDate(order.createdAt)}
                  </p>
                  {order.deliveredAt && (
                    <p style={{ fontSize: 13, color: "#10b981" }}>
                      Ngày giao: {formatDate(order.deliveredAt)}
                    </p>
                  )}

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 10,
                    }}
                  >
                    <span style={{ fontWeight: 600, color: "#2563eb" }}>
                      Tổng: {order.total.toLocaleString("vi-VN")} ₫
                    </span>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="bg-gray-100 text-gray-800 border border-gray-300 px-3 py-1 rounded-md text-sm"
                    >
                      <Eye size={14} /> Xem chi tiết
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* === MODAL CHI TIẾT ĐƠN HÀNG === */}
        {selectedOrder && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
            }}
            onClick={() => setSelectedOrder(null)}
          >
            <div
              style={{
                background: "#fff",
                borderRadius: 12,
                padding: 24,
                width: "90%",
                maxWidth: 700,
                maxHeight: "90vh",
                overflowY: "auto",
                position: "relative",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  marginBottom: 16,
                  textAlign: "center",
                }}
              >
                🧾 Chi tiết đơn hàng
              </h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 20,
                }}
              >
                <div>
                  <p><b>Tên khách hàng:</b> {selectedOrder.customerName}</p>
                  <p><b>SĐT:</b> {selectedOrder.customerPhone}</p>
                  <p><b>Email:</b> {selectedOrder.customerEmail || "—"}</p>
                </div>
                <div>
                  <p><b>Địa chỉ giao:</b> {selectedOrder.shippingAddress}</p>
                  <p><b>Ngày đặt:</b> {formatDate(selectedOrder.createdAt)}</p>
                  {selectedOrder.deliveredAt && (
                    <p><b>Ngày giao:</b> {formatDate(selectedOrder.deliveredAt)}</p>
                  )}
                  <p>
                    <b>Trạng thái:</b>{" "}
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(
                        selectedOrder.status
                      )}`}
                    >
                      {translateStatus(selectedOrder.status)}
                    </span>
                  </p>
                </div>
              </div>

              <h4
                style={{
                  fontWeight: 700,
                  fontSize: 16,
                  marginBottom: 8,
                  borderBottom: "1px solid #e5e7eb",
                  paddingBottom: 4,
                }}
              >
                🛍️ Sản phẩm đã đặt
              </h4>

              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  marginBottom: 16,
                }}
              >
                <thead>
                  <tr style={{ background: "#f9fafb", textAlign: "left" }}>
                    <th style={{ padding: 8 }}>Tên sản phẩm</th>
                    <th style={{ padding: 8 }}>Số lượng</th>
                    <th style={{ padding: 8 }}>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map((item, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #e5e7eb" }}>
                      <td
                        style={{
                          padding: 8,
                          color: "#2563eb",
                          cursor: "pointer",
                        }}
                        onClick={() => handleViewProduct(item.productId)}
                      >
                        {item.productName}
                      </td>
                      <td style={{ padding: 8 }}>{item.quantity}</td>
                      <td style={{ padding: 8, fontWeight: 600 }}>
                        {item.total.toLocaleString("vi-VN")} ₫
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <p>
                <b>Phương thức thanh toán:</b>{" "}
                {translatePaymentMethod(selectedOrder.paymentMethod)}
              </p>
              <p>
                <b>Trạng thái thanh toán:</b>{" "}
                {translatePaymentStatus(selectedOrder.paymentStatus)}
              </p>
              {selectedOrder.notes && (
                <p>
                  <b>Ghi chú:</b> {selectedOrder.notes}
                </p>
              )}

              <h3
                style={{
                  textAlign: "right",
                  marginTop: 12,
                  color: "#2563eb",
                  fontWeight: 700,
                }}
              >
                Tổng cộng: {selectedOrder.total.toLocaleString("vi-VN")} ₫
              </h3>

              {/* NÚT CẬP NHẬT TRẠNG THÁI */}
              <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
                {selectedOrder.status === "pending" && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, "confirmed")}
                    className="px-4 py-2 bg-blue-500 text-white rounded"
                  >
                    Xác nhận đơn
                  </button>
                )}
                {selectedOrder.status === "confirmed" && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, "shipped")}
                    className="px-4 py-2 bg-orange-500 text-white rounded"
                  >
                    Đang giao
                  </button>
                )}
                {selectedOrder.status === "shipped" && (
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, "delivered")}
                    className="px-4 py-2 bg-green-500 text-white rounded"
                  >
                    Hoàn tất
                  </button>
                )}
                {selectedOrder.status !== "delivered" &&
                  selectedOrder.status !== "cancelled" && (
                    <button
                      onClick={() => updateOrderStatus(selectedOrder.id, "cancelled")}
                      className="px-4 py-2 bg-red-500 text-white rounded"
                    >
                      Hủy đơn
                    </button>
                  )}
              </div>

              <div style={{ textAlign: "center", marginTop: 20 }}>
                <button
                  onClick={() => setSelectedOrder(null)}
                  style={{
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    padding: "10px 24px",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === MODAL CHI TIẾT SẢN PHẨM === */}
        {selectedProduct && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10000,
            }}
            onClick={() => setSelectedProduct(null)}
          >
            <div
              style={{
                background: "#fff",
                borderRadius: 12,
                padding: 24,
                width: "90%",
                maxWidth: 700,
                maxHeight: "90vh",
                overflowY: "auto",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2
                style={{
                  textAlign: "center",
                  fontWeight: 700,
                  fontSize: 22,
                  marginBottom: 16,
                }}
              >
                🏷️ Thông tin sản phẩm
              </h2>

              {/* Thông tin cơ bản */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <div>
                  <p><b>Tên:</b> {selectedProduct.name}</p>
                  <p><b>Giá:</b> {selectedProduct.price.toLocaleString("vi-VN")} ₫</p>
                  <p><b>Danh mục:</b> {selectedProduct.category || "—"}</p>
                </div>
                <div>
                  <p><b>Xuất xứ:</b> {selectedProduct.origin}</p>
                  <p><b>Tồn kho:</b> {selectedProduct.stock}</p>
                  <p><b>Trạng thái:</b> {selectedProduct.status}</p>
                </div>
              </div>

              {/* Thông số kỹ thuật */}
              {selectedProduct.specs &&
                Object.keys(selectedProduct.specs).length > 0 && (
                  <div>
                    <h3 style={{ fontWeight: 700, marginBottom: 8 }}>
                      Thông số kỹ thuật:
                    </h3>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        marginBottom: 16,
                        tableLayout: "fixed",
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#f3f4f6" }}>
                          <th
                            style={{
                              padding: 8,
                              border: "1px solid #e5e7eb",
                              textAlign: "left",
                              width: "40%",
                            }}
                          >
                            Thông số
                          </th>
                          <th
                            style={{
                              padding: 8,
                              border: "1px solid #e5e7eb",
                              textAlign: "left",
                            }}
                          >
                            Giá trị
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(selectedProduct.specs).map(
                          ([key, value]) => (
                            <tr key={key}>
                              <td
                                style={{
                                  padding: 8,
                                  border: "1px solid #e5e7eb",
                                }}
                              >
                                {key}
                              </td>
                              <td
                                style={{
                                  padding: 8,
                                  border: "1px solid #e5e7eb",
                                }}
                              >
                                {value}
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

              {/* Nút đóng */}
              <div style={{ textAlign: "center", marginTop: 16 }}>
                <button
                  onClick={() => setSelectedProduct(null)}
                  style={{
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    padding: "10px 24px",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
