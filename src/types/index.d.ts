import { db } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

/* ==============================
   USER MODEL
   ============================== */
export interface User {
  uid: string;
  email: string;
  role: "admin" | "seller" | "customer";
}

/* ==============================
   PRODUCT MODEL
   ============================== */
export interface Product {
  id?: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  sellerId: string;
  createdAt: Date;
  stock: number;
  origin: string;
  category?: string; // danh mục sản phẩm
  status: "active" | "inactive" | "out_of_stock"; // trạng thái sản phẩm
  file?: File; // file upload (khi thêm/sửa sản phẩm)
  visible?: boolean; // hiển thị hay không
  specs?: Record<string, string>; // thông số kỹ thuật
}

/* ==============================
   ORDER MODEL
   ============================== */
export interface OrderItem {
  productId: string;
  quantity: number;
  price: number; // giá tại thời điểm đặt
  product?: Product; // dữ liệu sản phẩm đầy đủ
}

export interface Order {
  id?: string;
  customerId: string;
  items: OrderItem[];
  total: number;
  createdAt: Date;
  status: "pending" | "paid" | "shipped" | "completed" | "cancelled";
  paymentMethod?: "cod" | "bank" | "momo" | "zalopay";
  address?: string;
  note?: string;
}

/* ==============================
   CART FUNCTIONS
   ============================== */

/**
 * Lấy giỏ hàng từ Firestore hoặc LocalStorage (nếu offline)
 */
export const getCartItems = async (userId: string): Promise<OrderItem[]> => {
  try {
    const q = query(collection(db, "carts"), where("userId", "==", userId));
    const snapshot = await getDocs(q);
    const items: OrderItem[] = [];

    snapshot.forEach((doc) => {
      const data = doc.data();
      items.push({
        productId: data.productId,
        quantity: data.quantity,
        price: data.price,
      });
    });

    // Nếu không có dữ liệu Firestore thì lấy từ localStorage
    if (items.length === 0) {
      const localData = localStorage.getItem(`cart_${userId}`);
      if (localData) {
        return JSON.parse(localData) as OrderItem[];
      }
    }

    // Lưu giỏ hàng xuống localStorage để có thể dùng offline
    localStorage.setItem(`cart_${userId}`, JSON.stringify(items));
    return items;
  } catch (error) {
    console.error("Lỗi khi lấy giỏ hàng:", error);
    const localData = localStorage.getItem(`cart_${userId}`);
    return localData ? (JSON.parse(localData) as OrderItem[]) : [];
  }
};

/**
 * Lưu giỏ hàng hiện tại xuống LocalStorage
 */
export const saveCartToLocal = (userId: string, items: OrderItem[]) => {
  localStorage.setItem(`cart_${userId}`, JSON.stringify(items));
};

/**
 * Xóa giỏ hàng LocalStorage
 */
export const clearLocalCart = (userId: string) => {
  localStorage.removeItem(`cart_${userId}`);
};
