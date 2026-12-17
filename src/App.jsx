
import './App.css';
import { Routes, Route, Navigate } from 'react-router-dom';

import SellerLayout from './components/SellerLayout';
import BuyerLayout from './components/BuyerLayout';

import Login from './pages/Login';
import Signup from './pages/Signup';

// Seller Pages
import Dashboard from './pages/seller/Dashboard';
import ShopProfile from './pages/seller/ShopProfile';
import ProductList from './pages/seller/ProductList';
import ProductForm from './pages/seller/ProductForm';
import Orders from './pages/seller/Orders';
import SalesReport from './pages/seller/SalesReport';

// Buyer Pages
import Home from './pages/buyer/Home';
import Results from './pages/buyer/Results';
import ProductDetails from './pages/buyer/ProductDetails';
import Cart from './pages/buyer/Cart';
import MyOrders from './pages/buyer/MyOrders';
import Profile from './pages/buyer/Profile';

export default function App() {
  return (
    <Routes>

      {/* DEFAULT ROUTE */}
      <Route path="/" element={<Navigate to="/shop" replace />} />

      {/* AUTH PAGES - UI ONLY */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* SELLER ROUTES */}
      <Route path="/seller" element={<SellerLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="shop" element={<ShopProfile />} />
        <Route path="products" element={<ProductList />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id/edit" element={<ProductForm />} />
        <Route path="orders" element={<Orders />} />
        <Route path="sales" element={<SalesReport />} />
      </Route>

      {/* BUYER ROUTES */}
      <Route path="/shop" element={<BuyerLayout />}>
        <Route index element={<Home />} />
        <Route path="results" element={<Results />} />
        <Route path="product/:id" element={<ProductDetails />} />
        <Route path="cart" element={<Cart />} />
        <Route path="orders" element={<MyOrders />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* 404 - REDIRECT TO SHOP */}
      <Route path="*" element={<Navigate to="/shop" replace />} />

    </Routes>
  );
}
