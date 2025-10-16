import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";

import Home from "./pages/Home/Home";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import AdminDashboard from "./pages/Admin/Dashboard";
import SellerDashboard from "./pages/Seller/Dashboard";
import CustomerDashboard from "./pages/Customer/Dashboard";
import ProductList from "./pages/Admin/Products/ProductList";
import AddProduct from "./pages/Admin/Products/AddProduct";
import Orders from "./pages/Admin/Products/Orders";
import Cart from "./pages/Customer/Cart";
import { Product } from "./types";
// Private Route
const PrivateRoute: React.FC<{ component: React.FC<any>; role: "admin" | "seller" | "customer"; props?: any }> = ({
  component: Component,
  role,
  props
}) => {
  const { userInfo } = useAuth();
  if (!userInfo) return <Navigate to="/login" replace />;
  return userInfo.role === role ? <Component {...props} /> : <Navigate to="/login" replace />;
};

const App: React.FC = () => {
  const [cart, setCart] = useState<(Product & { quantity: number })[]>([]);

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Private routes */}
        <Route path="/admin" element={<PrivateRoute component={AdminDashboard} role="admin" />} />
        <Route path="/admin/products" element={<PrivateRoute component={ProductList} role="admin" />} />
        <Route path="/admin/products/add" element={<PrivateRoute component={AddProduct} role="admin" />} />
        <Route path="/seller" element={<PrivateRoute component={SellerDashboard} role="seller" />} />
        <Route path="/admin/orders" element={<PrivateRoute component={Orders} role="admin" />} />
        <Route path="/customer" element={
            <PrivateRoute
              component={CustomerDashboard}
              role="customer"
              props={{ cart, setCart }}
            />
          }
        />
        <Route
          path="/cart"
          element={
            <PrivateRoute
              component={Cart}
              role="customer"
              props={{ cart, setCart }}
            />
          }
        />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
