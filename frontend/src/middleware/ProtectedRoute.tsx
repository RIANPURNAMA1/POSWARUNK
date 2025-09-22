
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[]; // opsional, jika kosong semua role boleh
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Jika belum login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Jika role tidak diizinkan
  if (allowedRoles && role && !allowedRoles.includes(role)) {
    // Jika kasir mencoba akses halaman admin → redirect ke /Transaksi
    if (role === "kasir") {
      return <Navigate to="/Transaksi" replace />;
    }
    // Jika role lain tidak diizinkan → redirect ke halaman default
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
