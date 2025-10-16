// src/pages/Customer/Dashboard.tsx
import React, { useEffect, useState } from "react";
import { db } from "../../firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { useAuth } from "../../contexts/AuthContext";
import { Product } from "../../types";
import { useNavigate } from "react-router-dom";

interface CartItem extends Product {
  quantity: number;
}

interface DashboardProps {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
}

const Dashboard: React.FC<DashboardProps> = ({ cart, setCart }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { userInfo, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => {
          const d = doc.data();
          return {
            id: doc.id,
            name: d.name || "",
            price: d.price || 0,
            imageUrl: d.imageUrl || "",
            category: d.category || "Khác",
            stock: d.stock ?? 0,
            status: d.status || "inactive",
            visible: d.visible ?? true,
            specs: d.specs || {},
            origin: d.origin || "",
          } as Product;
        });
        setProducts(data);
      } catch (err) {
        console.error("Lỗi tải sản phẩm:", err);
      }
    };
    fetchProducts();
  }, []);

  const categories = [
    "Tất cả",
    ...Array.from(new Set(products.map((p) => p.category || "Khác"))),
  ];

  const addToCart = (product: Product) => {
    if (!userInfo) {
      alert("Bạn cần đăng nhập để thêm vào giỏ hàng!");
      return;
    }
    if (product.status !== "active" || product.stock <= 0) {
      alert("Sản phẩm hiện không thể mua!");
      return;
    }
    setCart((prev) => {
      const exist = prev.find((p) => p.id === product.id);
      if (exist) {
        return prev.map((p) =>
          p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const filteredProducts = products.filter(
    (p) =>
      p.visible &&
      p.status === "active" &&
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (selectedCategory === "Tất cả" || p.category === selectedCategory)
  );

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.error("Lỗi đăng xuất:", err);
    }
  };

  return (
    <div style={{ fontFamily: "Arial, sans-serif", background: "#f5f5f5", minHeight: "100vh" }}>
      {/* Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 1000,
          background: "#fff",
          padding: "10px 40px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
        }}
      >
        <h1
          style={{ margin: 0, fontSize: 22, color: "#ff6600", cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          ShopVT
        </h1>

        <div style={{ flex: 1, margin: "0 20px", display: "flex", justifyContent: "center" }}>
          <input
            type="text"
            placeholder="Tìm kiếm sản phẩm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: 200,
              maxWidth: "100%",
              padding: "6px 12px",
              borderRadius: 20,
              border: "1px solid #ccc",
              transition: "0.3s",
            }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
          <button
            onClick={() => navigate("/cart")}
            style={{
              background: "#ff6600",
              border: "none",
              padding: "8px 12px",
              borderRadius: 6,
              color: "#fff",
              fontWeight: "bold",
              cursor: "pointer",
              transition: "0.3s",
            }}
          >
            🛒 {cart.reduce((sum, item) => sum + item.quantity, 0)}
          </button>

          <div style={{ position: "relative" }}>
            <div
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: "#007bff",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              {userInfo?.name?.[0] || "U"}
            </div>
            {showProfileMenu && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "110%",
                  background: "#fff",
                  borderRadius: 6,
                  boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                  overflow: "hidden",
                  minWidth: 140,
                }}
              >
                <button
                  onClick={() => navigate("/profile")}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "none",
                    background: "transparent",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  Trang cá nhân
                </button>
                <button
                  onClick={handleLogout}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "none",
                    background: "transparent",
                    textAlign: "left",
                    cursor: "pointer",
                    color: "red",
                  }}
                >
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Body */}
      <div style={{ display: "flex", padding: "20px 40px", gap: 20 }}>
        {/* Sidebar danh mục */}
        <div style={{ width: 200 }}>
          <div
            style={{
              background: "#fff",
              borderRadius: 8,
              padding: 15,
              boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
            }}
          >
            <h4 style={{ borderBottom: "1px solid #eee", paddingBottom: 5 }}>Danh mục</h4>
            <ul style={{ listStyle: "none", padding: 0, marginTop: 10 }}>
              {categories.map((cat) => (
                <li
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: "8px 5px",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontWeight: selectedCategory === cat ? "bold" : "normal",
                    backgroundColor: selectedCategory === cat ? "#ff6600" : "transparent",
                    color: selectedCategory === cat ? "white" : "black",
                    marginBottom: 5,
                    transition: "0.3s",
                  }}
                >
                  {cat}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Products Grid */}
        <div style={{ flex: 1 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: 20,
            }}
          >
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                style={{
                  background: "#fff",
                  borderRadius: 8,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  cursor: "pointer",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                  transition: "transform 0.2s, box-shadow 0.2s",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget;
                  el.style.transform = "translateY(-5px)";
                  el.style.boxShadow = "0 8px 20px rgba(0,0,0,0.2)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  el.style.transform = "translateY(0)";
                  el.style.boxShadow = "0 2px 6px rgba(0,0,0,0.1)";
                }}
              >
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  style={{ width: "100%", height: 180, objectFit: "cover", transition: "0.3s" }}
                />
                <div style={{ padding: 10, flex: 1, display: "flex", flexDirection: "column" }}>
                  <h4 style={{ margin: "5px 0", fontSize: 16 }}>{product.name}</h4>
                  <p style={{ color: "#e91e63", fontWeight: "bold", margin: "5px 0" }}>
                    {product.price.toLocaleString()} đ
                  </p>
                  <p style={{ color: product.stock > 0 ? "green" : "red", fontSize: 14 }}>
                    {product.stock > 0 ? "Còn hàng" : "Hết hàng"}
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product);
                    }}
                    style={{
                      marginTop: "auto",
                      background: "#ff6600",
                      border: "none",
                      color: "#fff",
                      padding: "6px 0",
                      borderRadius: 6,
                      cursor: "pointer",
                      fontWeight: "bold",
                      transition: "0.3s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#ff8533")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "#ff6600")}
                  >
                    Thêm vào giỏ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Product - 2 Columns */}
      {selectedProduct && (
        <div
          onClick={() => setSelectedProduct(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
            padding: 20,
            boxSizing: "border-box",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 20,
              width: "90%",
              maxWidth: 800,
              maxHeight: "90vh",
              overflowY: "auto",
              display: "flex",
              gap: 20,
              boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
            }}
          >
            {/* Left: Image */}
            <div style={{ flex: 1 }}>
              <img
                src={selectedProduct.imageUrl}
                alt={selectedProduct.name}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: 8,
                }}
              />
            </div>

            {/* Right: Info */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <h2 style={{ marginTop: 0, marginBottom: 10 }}>{selectedProduct.name}</h2>
              <p style={{ fontWeight: "bold", color: "#e91e63", margin: "5px 0" }}>
                💰 {selectedProduct.price.toLocaleString()} đ
              </p>
              <p
                style={{
                  color: selectedProduct.stock > 0 ? "green" : "red",
                  fontWeight: "bold",
                  margin: "5px 0",
                }}
              >
                📦 {selectedProduct.stock > 0 ? "Còn hàng" : "Hết hàng"}
              </p>
              <p style={{ margin: "5px 0" }}>
                🏷️ <strong>Danh mục:</strong> {selectedProduct.category}
              </p>
              <p style={{ margin: "5px 0" }}>
                🌏 <strong>Xuất xứ:</strong> {selectedProduct.origin}
              </p>

              {selectedProduct.specs && Object.keys(selectedProduct.specs).length > 0 && (
                <div
                  style={{
                    border: "1px solid #eee",
                    borderRadius: 8,
                    padding: 12,
                    background: "#fafafa",
                    marginTop: 10,
                    flex: 1,
                    overflowY: "auto",
                  }}
                >
                  <p style={{ margin: "0 0 8px 0", fontWeight: "bold", color: "#333" }}>
                    ⚙️ Thông số kỹ thuật:
                  </p>
                  <ul style={{ paddingLeft: 20, margin: 0 }}>
                    {Object.entries(selectedProduct.specs).map(([key, value]) => (
                      <li key={key} style={{ marginBottom: 4 }}>
                        <span style={{ fontWeight: 500 }}>{key}:</span> {String(value)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                onClick={() => setSelectedProduct(null)}
                style={{
                  width: "100%",
                  marginTop: 20,
                  background: "#ff4444",
                  border: "none",
                  padding: "12px 0",
                  borderRadius: 6,
                  color: "#fff",
                  fontWeight: "bold",
                  cursor: "pointer",
                  transition: "0.3s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#ff6666")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#ff4444")}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
