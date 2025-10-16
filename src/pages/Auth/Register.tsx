// src/pages/Auth/Register.tsx
import React, { useState } from "react";
import { auth, db } from "../../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, getDocs, collection, query, where } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

const Register: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    // Kiểm tra dữ liệu hợp lệ
    if (!name || !email || !password || !confirm || !phone || !address) {
      setMessage("Vui lòng nhập đầy đủ thông tin.");
      setIsError(true);
      return;
    }
    if (password.length < 6) {
      setMessage("Mật khẩu phải có ít nhất 6 ký tự.");
      setIsError(true);
      return;
    }
    if (password !== confirm) {
      setMessage("Mật khẩu xác nhận không khớp.");
      setIsError(true);
      return;
    }

    try {
      // Kiểm tra email trùng trong Firestore
      const q = query(collection(db, "users"), where("email", "==", email));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        setMessage("Email này đã được đăng ký.");
        setIsError(true);
        return;
      }

      // Tạo tài khoản trên Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Lưu thông tin người dùng vào Firestore
      await setDoc(doc(db, "users", user.uid), {
        id: user.uid,
        name,
        email,
        phone,
        address,
        createdAt: new Date(),
        role: "customer",
      });

      setMessage("🎉 Đăng ký thành công! Bạn có thể đăng nhập ngay.");
      setIsError(false);

      // Reset form
      setName("");
      setEmail("");
      setPassword("");
      setConfirm("");
      setPhone("");
      setAddress("");
    } catch (err) {
      console.error("Lỗi đăng ký:", err);
      setMessage("Đăng ký thất bại. Vui lòng thử lại sau.");
      setIsError(true);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(to bottom right, #f0f8ff, #ffffff)",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "16px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          padding: "40px 30px",
          width: "100%",
          maxWidth: "450px",
          textAlign: "center",
        }}
      >
        <img
          src="https://cdn-icons-png.flaticon.com/512/295/295128.png"
          alt="Logo cửa hàng"
          style={{ width: "70px", marginBottom: "10px" }}
        />
        <h1
          style={{
            fontSize: "22px",
            fontWeight: 700,
            color: "#333",
            marginBottom: "20px",
          }}
        >
          Đăng Ký Tài Khoản
        </h1>

        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="Họ tên"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={inputStyle}
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Xác nhận mật khẩu"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            style={inputStyle}
          />
          <input
            type="tel"
            placeholder="Số điện thoại"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="Địa chỉ"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            style={inputStyle}
          />

          {message && (
            <div
              style={{
                backgroundColor: isError ? "#ffe5e5" : "#e5ffe5",
                color: isError ? "#cc0000" : "#006600",
                padding: "10px",
                borderRadius: "8px",
                fontSize: "14px",
                marginBottom: "12px",
                fontWeight: 500,
              }}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "10px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontWeight: 600,
              cursor: "pointer",
              fontSize: "16px",
              transition: "0.3s",
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.backgroundColor = "#0056b3")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.backgroundColor = "#007bff")
            }
          >
            Đăng ký
          </button>
        </form>

        <p style={{ marginTop: "15px", fontSize: "14px", color: "#555" }}>
          Đã có tài khoản?{" "}
          <button
            onClick={() => navigate("/login")}
            style={{
              color: "#007bff",
              background: "none",
              border: "none",
              cursor: "pointer",
              textDecoration: "underline",
              fontSize: "14px",
            }}
          >
            Đăng nhập ngay
          </button>
        </p>
      </div>
    </div>
  );
};

// Style dùng chung cho input
const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid #ccc",
  marginBottom: "12px",
  fontSize: "15px",
  outline: "none",
};

export default Register;
