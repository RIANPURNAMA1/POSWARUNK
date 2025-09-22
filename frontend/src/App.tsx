import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/Auth/Register";
import Login from "./pages/Auth/Login";
import Dashboard from "./pages/Admin/Dashboard";
import GuestProtected from "./middleware/GuestProtected";
import ProtectedRoute from "./middleware/ProtectedRoute";
import Product from "./pages/Admin/Product";
import Category from "./pages/Admin/Category";
import Transaksi from "./pages/kasir/Transaksi";
import LapTransaksi from "./pages/Admin/LapTransaksi";
import Kasir from "./pages/Admin/Kasir";
import NoteFound from "./components/NoteFound";

function App() {
  return (
<BrowserRouter>
  <Routes>
    <Route
      path="/register"
      element={
        <GuestProtected>
          <Register />
        </GuestProtected>
      }
    />
    <Route path="*" element={<NoteFound />} />
    <Route
      path="/login"
      element={
        <GuestProtected>
          <Login />
        </GuestProtected>
      }
    />

    {/* Halaman Admin */}
    <Route
      path="/"
      element={
        <ProtectedRoute allowedRoles={["admin"]}>
          <Dashboard />
        </ProtectedRoute>
      }
    />
    <Route
      path="/products"
      element={
        <ProtectedRoute allowedRoles={["admin"]}>
          <Product />
        </ProtectedRoute>
      }
    />
    <Route
      path="/category"
      element={
        <ProtectedRoute allowedRoles={["admin"]}>
          <Category />
        </ProtectedRoute>
      }
    />
    <Route
      path="/Laporan"
      element={
        <ProtectedRoute allowedRoles={["admin"]}>
          <LapTransaksi />
        </ProtectedRoute>
      }
    />

    {/* Halaman Kasir */}
    <Route
      path="/Transaksi"
      element={
        <ProtectedRoute allowedRoles={["kasir", "admin"]}>
          <Transaksi />
        </ProtectedRoute>
      }
    />
    <Route
      path="/Kasir"
      element={
        <ProtectedRoute allowedRoles={["admin"]}>
          <Kasir />
        </ProtectedRoute>
      }
    />
  </Routes>
</BrowserRouter>


  );
}

export default App;
