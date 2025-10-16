import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../contexts/AuthContext";
import { Product } from "../../types";
import { useNavigate } from "react-router-dom";

interface CartItem extends Product {
  quantity: number;
}

interface CartProps {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
}

const Cart: React.FC<CartProps> = ({ cart, setCart }) => {
  const { userInfo } = useAuth();
  const navigate = useNavigate();
  const [showCheckout, setShowCheckout] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    shippingAddress: "",
    paymentMethod: "cod",
    notes: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const updateQuantity = (id: string | undefined, quantity: number) => {
    setCart((prev) => prev.map((p) => (p.id === id ? { ...p, quantity } : p)));
  };

  const removeItem = (id: string | undefined) => {
    setCart((prev) => prev.filter((p) => p.id !== id));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!form.customerName || !form.customerPhone || !form.shippingAddress) {
      window.alert("⚠️ Vui lòng nhập đầy đủ thông tin giao hàng!");
      return;
    }
    if (cart.length === 0) {
      window.alert("❌ Giỏ hàng trống!");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "orders"), {
        userId: userInfo?.uid || "guest",
        ...form,
        paymentStatus: "unpaid",
        items: cart.map((item) => ({
          productId: item.id,
          productName: item.name,
          quantity: item.quantity,
          total: item.price * item.quantity,
        })),
        total: total,
        status: "pending",
        createdAt: serverTimestamp(),
      });

      alert("🎉 Đặt hàng thành công! Đơn hàng đã được gửi đi.");
      setCart([]);
      setShowCheckout(false);
      setForm({
        customerName: "",
        customerPhone: "",
        customerEmail: "",
        shippingAddress: "",
        paymentMethod: "cod",
        notes: "",
      });
      navigate("/customer");
    } catch (err) {
      console.error(err);
      alert("❌ Có lỗi khi đặt hàng, vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Style cơ bản
  const container: React.CSSProperties = {
    maxWidth: "900px",
    margin: "40px auto",
    padding: "30px",
    background: "#fff",
    borderRadius: "16px",
    boxShadow: "0 5px 20px rgba(0,0,0,0.1)",
    fontFamily: "'Segoe UI', sans-serif",
  };

  const title: React.CSSProperties = {
    textAlign: "center",
    fontSize: "28px",
    fontWeight: 700,
    marginBottom: "30px",
    color: "#1e3a8a",
  };

  const table: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
  };

  const thtd: React.CSSProperties = {
    borderBottom: "1px solid #ddd",
    padding: "12px",
    textAlign: "left",
  };

  const btn: React.CSSProperties = {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "12px 20px",
    fontSize: "16px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "0.3s",
  };

  const input: React.CSSProperties = {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "15px",
  };

  return (
    <div style={container}>
      <button
        onClick={() => navigate("/customer")}
        style={{
          border: "none",
          background: "none",
          color: "#2563eb",
          fontSize: "16px",
          cursor: "pointer",
          marginBottom: "10px",
        }}
      >
        ← Quay lại trang chủ
      </button>

      <h1 style={title}>🛍️ Xác nhận đơn hàng</h1>

      {cart.length === 0 ? (
        <p style={{ textAlign: "center", fontSize: "18px", color: "#555" }}>
          Giỏ hàng của bạn đang trống.
        </p>
      ) : (
        <>
          {/* Tóm tắt giỏ hàng */}
          <table style={table}>
            <thead style={{ background: "#f1f5f9" }}>
              <tr>
                <th style={thtd}>Sản phẩm</th>
                <th style={thtd}>Giá</th>
                <th style={thtd}>Số lượng</th>
                <th style={thtd}>Tổng</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item) => (
                <tr key={item.id}>
                  <td style={thtd}>{item.name}</td>
                  <td style={thtd}>{item.price.toLocaleString()} ₫</td>
                  <td style={thtd}>
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) =>
                        updateQuantity(item.id, Number(e.target.value))
                      }
                      style={{ width: "60px", textAlign: "center" }}
                    />
                  </td>
                  <td style={thtd}>
                    {(item.price * item.quantity).toLocaleString()} ₫
                  </td>
                  <td style={thtd}>
                    <button
                      onClick={() => removeItem(item.id)}
                      style={{
                        border: "none",
                        background: "none",
                        color: "red",
                        cursor: "pointer",
                      }}
                    >
                      ❌
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Tổng cộng */}
          <div
            style={{
              textAlign: "right",
              fontSize: "18px",
              fontWeight: 600,
              marginTop: "20px",
              color: "#2563eb",
            }}
          >
            Tổng cộng: {total.toLocaleString("vi-VN")} ₫
          </div>

          <div style={{ textAlign: "center", marginTop: "30px" }}>
            <button
              onClick={() => setShowCheckout(!showCheckout)}
              style={{
                ...btn,
                background: showCheckout ? "#e11d48" : "#16a34a",
              }}
            >
              {showCheckout ? "❌ Hủy thanh toán" : "💳 Tiến hành thanh toán"}
            </button>
          </div>
        </>
      )}

      {/* Form xác nhận đơn */}
      {showCheckout && (
        <div
          style={{
            marginTop: "40px",
            borderTop: "2px solid #e5e7eb",
            paddingTop: "30px",
          }}
        >
          <h2
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#1f2937",
              marginBottom: "20px",
            }}
          >
            🚚 Thông tin giao hàng
          </h2>

          <div style={{ display: "grid", gap: "15px" }}>
            <input
              style={input}
              placeholder="Họ và tên"
              name="customerName"
              value={form.customerName}
              onChange={handleChange}
            />
            <input
              style={input}
              placeholder="Số điện thoại"
              name="customerPhone"
              value={form.customerPhone}
              onChange={handleChange}
            />
            <input
              style={input}
              placeholder="Email (tuỳ chọn)"
              name="customerEmail"
              value={form.customerEmail}
              onChange={handleChange}
            />
            <input
              style={input}
              placeholder="Địa chỉ giao hàng"
              name="shippingAddress"
              value={form.shippingAddress}
              onChange={handleChange}
            />
            <select
              style={input}
              name="paymentMethod"
              value={form.paymentMethod}
              onChange={handleChange}
            >
              <option value="cod">🚚 Thanh toán khi nhận hàng (COD)</option>
              <option value="cash">💵 Tiền mặt</option>
              <option value="momo">📱 Momo</option>
              <option value="bank">🏦 Chuyển khoản</option>
            </select>
            <textarea
              style={{ ...input, height: "100px", resize: "none" }}
              placeholder="Ghi chú thêm..."
              name="notes"
              value={form.notes}
              onChange={handleChange}
            />
          </div>

          <div style={{ textAlign: "center", marginTop: "30px" }}>
            <button
              onClick={handleCheckout}
              disabled={loading}
              style={{
                ...btn,
                width: "100%",
                background: loading ? "#9ca3af" : "#16a34a",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "⏳ Đang xử lý..." : "✅ Xác nhận đặt hàng"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
