// src/pages/Home/Home.tsx
import React from "react";
import { useNavigate } from "react-router-dom";

const Home: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div style={{ padding: 20, textAlign: "center" }}>
      <h1>Welcome to Home Page</h1>
      <button style={{ margin: 8, padding: 8 }} onClick={() => navigate("/login")}>
        Login
      </button>
      <button style={{ margin: 8, padding: 8 }} onClick={() => navigate("/register")}>
        Register
      </button>
    </div>
  );
};

export default Home;
