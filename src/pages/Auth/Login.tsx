// src/pages/Auth/Login.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Vui lòng nhập đầy đủ Email và Mật khẩu.");
      return;
    }

    try {
      await login(email, password);
      console.log("Đăng nhập thành công");

      if (email.includes("admin")) navigate("/admin");
      else if (email.includes("seller")) navigate("/seller");
      else navigate("/customer");
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);
      setError("Email hoặc mật khẩu không đúng. Vui lòng thử lại.");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(to bottom right, #e0f2ff, #ffffff)",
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
          maxWidth: "400px",
          textAlign: "center",
        }}
      >
        {/* Logo và tên cửa hàng */}
        <img
          src="https://cdn-icons-png.flaticon.com/512/3081/3081648.png"
          alt="Logo cửa hàng"
          style={{
            width: "80px",
            marginBottom: "15px",
          }}
        />
        <h1
          style={{
            fontSize: "22px",
            fontWeight: 700,
            color: "#333",
            marginBottom: "25px",
          }}
        >
         CỬA HÀNG THIẾT BỊ ĐIỆN TỬ VT
        </h1>

        {/* Form đăng nhập */}
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: "15px", textAlign: "left" }}>
            <label style={{ fontWeight: 500, color: "#555" }}>Email</label>
            <input
              type="email"
              placeholder="Nhập email của bạn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                marginTop: "5px",
                outline: "none",
                fontSize: "15px",
              }}
            />
          </div>

          <div style={{ marginBottom: "15px", textAlign: "left" }}>
            <label style={{ fontWeight: 500, color: "#555" }}>Mật khẩu</label>
            <input
              type="password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                marginTop: "5px",
                outline: "none",
                fontSize: "15px",
              }}
            />
          </div>

          {error && (
            <div
              style={{
                backgroundColor: "#ffe5e5",
                color: "#cc0000",
                padding: "8px",
                borderRadius: "6px",
                fontSize: "14px",
                marginBottom: "12px",
              }}
            >
              {error}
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
            Đăng nhập
          </button>
        </form>

        {/* Liên kết */}
        <div
          style={{
            marginTop: "15px",
            display: "flex",
            justifyContent: "space-between",
            fontSize: "14px",
          }}
        >
          <button
            onClick={() => navigate("/register")}
            style={{
              color: "#007bff",
              background: "none",
              border: "none",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Đăng ký
          </button>
          <button
            onClick={() => navigate("/forgot-password")}
            style={{
              color: "#007bff",
              background: "none",
              border: "none",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Quên mật khẩu?
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
