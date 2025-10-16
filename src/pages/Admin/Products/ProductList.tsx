import React, { useEffect, useState } from "react";
import Sidebar from "../../../components/layout/Sidebar";
import { useAuth } from "../../../contexts/AuthContext";
import { db } from "../../../firebase";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { Product } from "../../../types";
import { useNavigate } from "react-router-dom";
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from "firebase/storage";

// Danh mục
const categories = ["Điện thoại", "Laptop", "Máy tính bảng"];

const ProductList: React.FC = () => {
  const { userInfo, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Xóa hàng loạt
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Lấy danh sách sản phẩm
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snapshot = await getDocs(collection(db, "products"));
        const list: Product[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Product),
        }));
        setProducts(list);
      } catch (err) {
        console.error("Lỗi khi tải sản phẩm:", err);
      }
    };
    fetchProducts();
  }, []);

  // Lọc sản phẩm
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.origin?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchesCategory =
      selectedCategory === "all" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Hiện/Ẩn sản phẩm
  const toggleVisible = async (p: Product) => {
    if (!p.id) return;
    const newVisible = !p.visible;
    try {
      await updateDoc(doc(db, "products", p.id), { visible: newVisible });
      setProducts(
        products.map((pr) => (pr.id === p.id ? { ...pr, visible: newVisible } : pr))
      );
      setSelectedProduct({ ...p, visible: newVisible });
    } catch (err) {
      console.error(err);
      alert("Lỗi khi thay đổi trạng thái hiển thị");
    }
  };

  // Lưu sản phẩm sau chỉnh sửa
  const saveProduct = async () => {
    if (!selectedProduct?.id) return;

    try {
      let imageUrl = selectedProduct.imageUrl;

      if (imageFile) {
        setUploading(true);
        const storage = getStorage();
        const storageRef = ref(
          storage,
          `products/${selectedProduct.id}/${imageFile.name}`
        );
        const uploadTask = uploadBytesResumable(storageRef, imageFile);

        await new Promise<void>((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            () => {},
            (error) => reject(error),
            async () => {
              imageUrl = await getDownloadURL(uploadTask.snapshot.ref);
              resolve();
            }
          );
        });

        setUploading(false);
      }

      await updateDoc(doc(db, "products", selectedProduct.id), {
        name: selectedProduct.name,
        price: selectedProduct.price,
        stock: selectedProduct.stock,
        origin: selectedProduct.origin,
        category: selectedProduct.category,
        status: selectedProduct.status,
        description: selectedProduct.description,
        specs: selectedProduct.specs,
        imageUrl,
      });

      setProducts(
        products.map((p) =>
          p.id === selectedProduct.id ? { ...selectedProduct, imageUrl } : p
        )
      );
      alert("Cập nhật sản phẩm thành công!");
      setSelectedProduct(null);
      setImageFile(null);
    } catch (err) {
      console.error(err);
      setUploading(false);
      alert("Lỗi khi lưu sản phẩm");
    }
  };

  // Xóa sản phẩm đơn
  const deleteProduct = async (id: string) => {
    if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này không?")) return;
    try {
      await deleteDoc(doc(db, "products", id));
      setProducts(products.filter((p) => p.id !== id));
      setSelectedProduct(null);
      alert("Đã xóa sản phẩm!");
    } catch (err) {
      console.error(err);
      alert("Lỗi khi xóa sản phẩm");
    }
  };

  // Chọn / bỏ chọn sản phẩm trong chế độ xóa hàng loạt
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Xóa hàng loạt
  const deleteSelectedProducts = async () => {
    if (selectedIds.length === 0) return alert("Chưa chọn sản phẩm nào!");
    if (!window.confirm(`Xóa ${selectedIds.length} sản phẩm đã chọn?`)) return;

    try {
      await Promise.all(selectedIds.map((id) => deleteDoc(doc(db, "products", id))));
      setProducts(products.filter((p) => !selectedIds.includes(p.id!)));
      setSelectedIds([]);
      setSelectionMode(false);
      alert("Đã xóa các sản phẩm được chọn!");
    } catch (err) {
      console.error(err);
      alert("Lỗi khi xóa hàng loạt");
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
        <h1 style={{ fontSize: 28, fontWeight: "bold", marginBottom: 16 }}>
          Quản lý sản phẩm
        </h1>

        {/* Search + Filter + Buttons */}
        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <input
            type="text"
            placeholder="Tìm kiếm tên, xuất xứ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              padding: 8,
              borderRadius: 6,
              border: "1px solid #d1d5db",
            }}
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{
              padding: 8,
              borderRadius: 6,
              border: "1px solid #d1d5db",
              background: "#fff",
            }}
          >
            <option value="all">Tất cả</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button
            onClick={() => navigate("/admin/products/add")}
            style={{
              padding: "8px 16px",
              background: "#3b82f6",
              color: "#fff",
              fontWeight: 600,
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
            }}
          >
            Thêm sản phẩm
          </button>

          <button
            onClick={() => setSelectionMode(!selectionMode)}
            style={{
              padding: "8px 16px",
              background: selectionMode ? "#f59e0b" : "#6b7280",
              color: "#fff",
              fontWeight: 600,
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
            }}
          >
            {selectionMode ? "Hủy chọn" : "Chọn để xóa"}
          </button>

          {selectionMode && selectedIds.length > 0 && (
            <button
              onClick={deleteSelectedProducts}
              style={{
                padding: "8px 16px",
                background: "#ef4444",
                color: "#fff",
                fontWeight: 600,
                borderRadius: 6,
                border: "none",
                cursor: "pointer",
              }}
            >
              Xóa đã chọn ({selectedIds.length})
            </button>
          )}
        </div>

        {/* Product Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",
            gap: 16,
          }}
        >
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              style={{
                position: "relative",
                background: "#fff",
                borderRadius: 8,
                overflow: "hidden",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                display: "flex",
                flexDirection: "column",
                transition: "transform 0.2s",
                cursor: "pointer",
              }}
              onClick={() => !selectionMode && setSelectedProduct(p)}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform =
                  "translateY(-4px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.transform =
                  "translateY(0)";
              }}
            >
              {selectionMode && (
                <input
                  type="checkbox"
                  checked={selectedIds.includes(p.id!)}
                  onChange={() => toggleSelect(p.id!)}
                  style={{
                    position: "absolute",
                    top: 8,
                    left: 8,
                    width: 20,
                    height: 20,
                    zIndex: 5,
                  }}
                />
              )}
              <img
                src={p.imageUrl}
                alt={p.name}
                style={{ width: "100%", height: 160, objectFit: "cover" }}
              />
              <div
                style={{
                  padding: 12,
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{p.name}</div>
                <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}>
                  {p.category || "N/A"} - {p.origin || "N/A"}
                </div>
                <div
                  style={{
                    color: "#10b981",
                    fontWeight: 600,
                    marginBottom: 4,
                  }}
                >
                  {p.price.toLocaleString()}₫
                </div>
                <div style={{ fontSize: 12, marginBottom: 4 }}>
                  Kho: {p.stock} |{" "}
                  <span
                    style={{
                      fontWeight: "bold",
                      color: p.visible ? "#10b981" : "#f59e0b",
                    }}
                  >
                    {p.visible ? "Đang hiển thị" : "Đang ẩn"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Modal chi tiết / chỉnh sửa sản phẩm */}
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
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: 24,
              borderRadius: 12,
              width: "600px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h2 style={{ marginBottom: 12 }}>{selectedProduct.name}</h2>

            {/* Hình ảnh + upload */}
            <div style={{ marginBottom: 12 }}>
              {selectedProduct.imageUrl && (
                <img
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                  style={{
                    width: 120,
                    height: 120,
                    objectFit: "cover",
                    display: "block",
                    marginBottom: 8,
                  }}
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </div>

            <label>Tên sản phẩm</label>
            <input
              type="text"
              value={selectedProduct.name}
              onChange={(e) =>
                setSelectedProduct({ ...selectedProduct, name: e.target.value })
              }
              style={{ width: "100%", padding: 8, marginBottom: 8 }}
            />

            <label>Giá</label>
            <input
              type="number"
              value={selectedProduct.price}
              onChange={(e) =>
                setSelectedProduct({
                  ...selectedProduct,
                  price: Number(e.target.value),
                })
              }
              style={{ width: "100%", padding: 8, marginBottom: 8 }}
            />

            <label>Tồn kho</label>
            <input
              type="number"
              value={selectedProduct.stock}
              onChange={(e) =>
                setSelectedProduct({
                  ...selectedProduct,
                  stock: Number(e.target.value),
                })
              }
              style={{ width: "100%", padding: 8, marginBottom: 8 }}
            />

            <label>Xuất xứ</label>
            <input
              type="text"
              value={selectedProduct.origin}
              onChange={(e) =>
                setSelectedProduct({ ...selectedProduct, origin: e.target.value })
              }
              style={{ width: "100%", padding: 8, marginBottom: 8 }}
            />

            <label>Danh mục</label>
            <select
              value={selectedProduct.category}
              onChange={(e) =>
                setSelectedProduct({ ...selectedProduct, category: e.target.value })
              }
              style={{ width: "100%", padding: 8, marginBottom: 8 }}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <label>Trạng thái</label>
            <select
              value={selectedProduct.status}
              onChange={(e) =>
                setSelectedProduct({
                  ...selectedProduct,
                  status: e.target.value as Product["status"],
                })
              }
              style={{ width: "100%", padding: 8, marginBottom: 8 }}
            >
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
              <option value="out_of_stock">Hết hàng</option>
            </select>

            <label>Mô tả</label>
            <textarea
              value={selectedProduct.description}
              onChange={(e) =>
                setSelectedProduct({
                  ...selectedProduct,
                  description: e.target.value,
                })
              }
              style={{ width: "100%", padding: 8, minHeight: 60, marginBottom: 8 }}
            />

            {/* Thông số kỹ thuật */}
            {selectedProduct.specs &&
              Object.keys(selectedProduct.specs).length > 0 && (
                <div
                  style={{ maxHeight: 200, overflowY: "auto", marginBottom: 8 }}
                >
                  <h4>Thông số kỹ thuật</h4>
                  {Object.entries(selectedProduct.specs).map(([key, value]) => (
                    <div
                      key={key}
                      style={{ display: "flex", gap: 8, marginBottom: 4 }}
                    >
                      <div style={{ width: 120, fontWeight: 600 }}>{key}:</div>
                      <input
                        type="text"
                        value={value}
                        onChange={(e) =>
                          setSelectedProduct({
                            ...selectedProduct,
                            specs: {
                              ...selectedProduct.specs,
                              [key]: e.target.value,
                            },
                          })
                        }
                        style={{ flex: 1, padding: 4 }}
                      />
                    </div>
                  ))}
                </div>
              )}

            {/* Nút */}
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button
                onClick={() => toggleVisible(selectedProduct)}
                style={{
                  flex: 1,
                  padding: "8px 16px",
                  border: "none",
                  borderRadius: 6,
                  background: selectedProduct.visible ? "#3b82f6" : "#f59e0b",
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                {selectedProduct.visible ? "Ẩn sản phẩm" : "Hiển thị"}
              </button>

              <button
                onClick={saveProduct}
                disabled={uploading}
                style={{
                  flex: 1,
                  padding: "8px 16px",
                  border: "none",
                  borderRadius: 6,
                  background: "#10b981",
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                {uploading ? "Đang lưu..." : "Lưu"}
              </button>

              <button
                onClick={() => deleteProduct(selectedProduct.id!)}
                style={{
                  flex: 1,
                  padding: "8px 16px",
                  border: "none",
                  borderRadius: 6,
                  background: "#ef4444",
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                Xóa
              </button>

              <button
                onClick={() => setSelectedProduct(null)}
                style={{
                  flex: 1,
                  padding: "8px 16px",
                  border: "none",
                  borderRadius: 6,
                  background: "#6b7280",
                  color: "#fff",
                  cursor: "pointer",
                }}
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

export default ProductList;
