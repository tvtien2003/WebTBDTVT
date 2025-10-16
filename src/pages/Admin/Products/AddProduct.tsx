// src/pages/Admin/Products/AddProduct.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "../../../contexts/AuthContext";
import { Product } from "../../../types";
import * as XLSX from "xlsx";

// Danh mục & trạng thái
const categories = ["Điện thoại", "Laptop", "Máy tính bảng"];
const statusOptions: Product["status"][] = ["active", "inactive", "out_of_stock"];

// Upload lên Cloudinary
const uploadImageToCloudinary = async (file: File): Promise<string> => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", "Products");

  const res = await fetch("https://api.cloudinary.com/v1_1/dftn30jyb/image/upload", {
    method: "POST",
    body: data,
  });
  if (!res.ok) throw new Error("Upload thất bại");
  const result = await res.json();
  return result.secure_url;
};

// Thông số kỹ thuật theo danh mục
const specsTemplates: Record<string, Record<string, string>> = {
  "Điện thoại": {
    "Kích thước màn hình": "",
    "Công nghệ màn hình": "",
    "Camera sau": "",
    "Camera trước": "",
    "Chipset": "",
    "Công nghệ NFC": "",
    "Bộ nhớ trong": "",
    "Thẻ SIM": "",
    "Hệ điều hành": "",
    "Độ phân giải màn hình": "",
    "Tính năng màn hình": "",
    "Loại CPU": "",
    "Tương thích": "",
  },
  "Laptop": {
    "Loại card đồ họa": "",
    "Dung lượng RAM": "",
    "Loại RAM": "",
    "Số khe RAM": "",
    "Ổ cứng": "",
    "Kích thước màn hình": "",
    "Công nghệ màn hình": "",
    "Pin": "",
    "Hệ điều hành": "",
    "Độ phân giải màn hình": "",
    "Loại CPU": "",
    "Cổng giao tiếp": "",
  },
  "Máy tính bảng": {
    "Kích thước màn hình": "",
    "Công nghệ màn hình": "",
    "Camera sau": "",
    "Camera trước": "",
    "Chipset": "",
    "Bộ nhớ trong": "",
    "Pin": "",
    "Hệ điều hành": "",
    "Độ phân giải màn hình": "",
    "Tính năng màn hình": "",
    "Loại CPU": "",
    "Tương thích": "",
  },
};

const AddProduct: React.FC = () => {
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"manual" | "excel">("manual");

  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: "",
    price: 0,
    stock: 0,
    origin: "",
    category: "",
    status: "active",
    file: undefined,
    description: "",
    visible: true,
    specs: {},
  });

  // ✅ Khi đổi danh mục
  const handleCategoryChange = (category: string) => {
    setNewProduct({
      ...newProduct,
      category,
      specs: specsTemplates[category] ? { ...specsTemplates[category] } : {},
    });
  };

  // ✅ Thêm sản phẩm thủ công
  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.price) {
      alert("Tên và giá sản phẩm là bắt buộc!");
      return;
    }

    try {
      let imageUrl = "";
      if (newProduct.file) {
        imageUrl = await uploadImageToCloudinary(newProduct.file);
      }

      await addDoc(collection(db, "products"), {
        name: newProduct.name,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock || 0),
        origin: newProduct.origin || "",
        category: newProduct.category || "",
        status: newProduct.status || "active",
        sellerId: userInfo?.uid || "",
        imageUrl,
        description: newProduct.description || "",
        specs: newProduct.specs || {},
        createdAt: serverTimestamp(),
        visible: newProduct.visible ?? true,
      });

      alert("Thêm sản phẩm thành công!");
      navigate("/admin/products");
    } catch (err) {
      console.error(err);
      alert("Lỗi khi thêm sản phẩm");
    }
  };

  // ✅ Nhập Excel (có thông số kỹ thuật)
  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);

      if (!rows.length) {
        alert("File không có dữ liệu!");
        return;
      }

      const knownKeys = [
        "name",
        "price",
        "stock",
        "origin",
        "category",
        "status",
        "imageUrl",
        "description",
        "visible",
      ];

      const batchPromises = (rows as any[]).map(async (row) => {
        const specs: Record<string, string> = {};
        Object.keys(row).forEach((key) => {
          if (!knownKeys.includes(key) && row[key] !== undefined && row[key] !== "") {
            specs[key] = String(row[key]);
          }
        });

        const newItem: Product = {
          name: row.name || "",
          price: Number(row.price || 0),
          stock: Number(row.stock || 0),
          origin: row.origin || "",
          category: row.category || "",
          status: row.status || "active",
          sellerId: userInfo?.uid || "",
          imageUrl: row.imageUrl || "",
          description: row.description || "",
          specs,
          visible: true,
          createdAt: serverTimestamp() as any,
        };

        return addDoc(collection(db, "products"), newItem);
      });

      await Promise.all(batchPromises);
      alert(`Đã thêm ${rows.length} sản phẩm thành công!`);
      navigate("/admin/products");
    } catch (err) {
      console.error(err);
      alert("Lỗi khi nhập file Excel!");
    }
  };

  return (
    <div
      style={{
        padding: 32,
        maxWidth: 1000,
        margin: "0 auto",
        background: "#f3f4f6",
        minHeight: "100vh",
      }}
    >
      {/* Nút quay lại */}
      <button
        onClick={() => navigate("/admin/products")}
        style={{
          background: "#6b7280",
          color: "#fff",
          padding: "10px 16px",
          border: "none",
          borderRadius: 6,
          cursor: "pointer",
          marginBottom: 24,
          fontWeight: 600,
        }}
      >
        ← Quay lại
      </button>

      <h1 style={{ marginBottom: 24, fontSize: 32, fontWeight: 700 }}>
        Thêm sản phẩm mới
      </h1>

      {/* Thanh chọn chế độ */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        <button
          onClick={() => setMode("manual")}
          style={{
            flex: 1,
            padding: "12px 20px",
            borderRadius: 8,
            border: "none",
            background: mode === "manual" ? "#3b82f6" : "#d1d5db",
            color: mode === "manual" ? "#fff" : "#374151",
            fontWeight: 700,
            cursor: "pointer",
            transition: "0.2s",
          }}
        >
          ➕ Thêm sản phẩm thủ công
        </button>
        <button
          onClick={() => setMode("excel")}
          style={{
            flex: 1,
            padding: "12px 20px",
            borderRadius: 8,
            border: "none",
            background: mode === "excel" ? "#3b82f6" : "#d1d5db",
            color: mode === "excel" ? "#fff" : "#374151",
            fontWeight: 700,
            cursor: "pointer",
            transition: "0.2s",
          }}
        >
          📂 Nhập từ file Excel
        </button>
      </div>

      {/* ========== CHẾ ĐỘ THỦ CÔNG ========== */}
      {mode === "manual" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Thông tin cơ bản */}
          <div
            style={{
              background: "#fff",
              padding: 24,
              borderRadius: 12,
              boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <h2 style={{ fontSize: 20, fontWeight: 600 }}>Thông tin cơ bản</h2>
            <label>Tên sản phẩm</label>
            <input
              type="text"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              style={{ padding: 10, borderRadius: 6, border: "1px solid #d1d5db" }}
            />

            <label>Giá bán</label>
            <input
              type="number"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
              style={{ padding: 10, borderRadius: 6, border: "1px solid #d1d5db" }}
            />

            <label>Tồn kho</label>
            <input
              type="number"
              value={newProduct.stock}
              onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
              style={{ padding: 10, borderRadius: 6, border: "1px solid #d1d5db" }}
            />

            <label>Xuất xứ</label>
            <input
              type="text"
              value={newProduct.origin}
              onChange={(e) => setNewProduct({ ...newProduct, origin: e.target.value })}
              style={{ padding: 10, borderRadius: 6, border: "1px solid #d1d5db" }}
            />

            <label>Danh mục</label>
            <select
              value={newProduct.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              style={{ padding: 10, borderRadius: 6, border: "1px solid #d1d5db" }}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Thông số kỹ thuật */}
          {newProduct.specs && Object.keys(newProduct.specs).length > 0 && (
            <div
              style={{
                background: "#fff",
                padding: 24,
                borderRadius: 12,
                boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
              }}
            >
              <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>
                Thông số kỹ thuật
              </h2>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                  {Object.entries(newProduct.specs).map(([key, value]) => (
                    <tr key={key}>
                      <td
                        style={{
                          padding: 8,
                          border: "1px solid #e5e7eb",
                          width: "35%",
                          background: "#f9fafb",
                          fontWeight: 600,
                        }}
                      >
                        {key}
                      </td>
                      <td style={{ padding: 8, border: "1px solid #e5e7eb" }}>
                        <input
                          type="text"
                          value={value}
                          onChange={(e) =>
                            setNewProduct({
                              ...newProduct,
                              specs: { ...newProduct.specs, [key]: e.target.value },
                            })
                          }
                          style={{
                            width: "100%",
                            padding: 6,
                            borderRadius: 4,
                            border: "1px solid #d1d5db",
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Mô tả, hình ảnh, trạng thái */}
          <div
            style={{
              background: "#fff",
              padding: 24,
              borderRadius: 12,
              boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <label>Trạng thái</label>
            <select
              value={newProduct.status}
              onChange={(e) =>
                setNewProduct({ ...newProduct, status: e.target.value as Product["status"] })
              }
              style={{ padding: 10, borderRadius: 6, border: "1px solid #d1d5db" }}
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s === "active" ? "Đang bán" : s === "inactive" ? "Ngừng bán" : "Hết hàng"}
                </option>
              ))}
            </select>

            <label>Mô tả</label>
            <textarea
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              style={{
                padding: 10,
                borderRadius: 6,
                border: "1px solid #d1d5db",
                minHeight: 80,
              }}
            />

            <label>Hình ảnh</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setNewProduct({ ...newProduct, file: e.target.files?.[0] })}
            />

            <button
              onClick={handleAddProduct}
              style={{
                background: "#10b981",
                color: "#fff",
                padding: "12px 20px",
                border: "none",
                borderRadius: 8,
                fontWeight: 700,
                cursor: "pointer",
                marginTop: 12,
              }}
            >
              💾 Lưu sản phẩm
            </button>
          </div>
        </div>
      )}

      {/* ========== CHẾ ĐỘ NHẬP EXCEL ========== */}
      {mode === "excel" && (
        <div
          style={{
            background: "#fff",
            padding: 24,
            borderRadius: 12,
            boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
          }}
        >
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>
            Nhập sản phẩm hàng loạt
          </h2>
          <p style={{ marginBottom: 16 }}>
            Tải file mẫu, điền thông tin sản phẩm rồi tải lên để thêm hàng loạt.
          </p>

          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <a
              href="/sample_products_full.xlsx"
              download
              style={{
                background: "#3b82f6",
                color: "#fff",
                padding: "10px 16px",
                borderRadius: 6,
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              ⬇️ Tải file mẫu đầy đủ (có thông số kỹ thuật)
            </a>

            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleImportExcel}
              style={{
                background: "#fff",
                padding: 10,
                border: "1px solid #d1d5db",
                borderRadius: 6,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AddProduct;
