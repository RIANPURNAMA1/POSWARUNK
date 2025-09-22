import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { Link, useNavigate } from "react-router-dom";
import { FaTachometerAlt, FaBoxOpen, FaLayerGroup, FaFileInvoiceDollar, FaCashRegister, FaSignOutAlt } from "react-icons/fa";

const MySwal = withReactContent(Swal);

const Navbar = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const savedRole = localStorage.getItem("role");
    setRole(savedRole);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    MySwal.fire({
      icon: "success",
      title: "Logout Berhasil",
      text: "Sampai jumpa lagi 👋",
      timer: 1500,
      showConfirmButton: false,
    }).then(() => {
      navigate("/login", { replace: true });
    });
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-indigo-700 text-white px-6 py-4 flex justify-between items-center shadow-md">
      <h1 className="text-xl font-bold flex items-center gap-2">
        <FaCashRegister /> POSWARUNK
      </h1>

      <div className="flex space-x-6">
        {role === "admin" && (
          <>
            <Link to={"/"} className="flex items-center gap-1 hover:text-gray-300 transition">
              <FaTachometerAlt /> Dashboard
            </Link>
            <Link to={"/products"} className="flex items-center gap-1 hover:text-gray-300 transition">
              <FaBoxOpen /> Produk
            </Link>
            <Link to={"/category"} className="flex items-center gap-1 hover:text-gray-300 transition">
              <FaLayerGroup /> Category
            </Link>
            <Link to={"/Laporan"} className="flex items-center gap-1 hover:text-gray-300 transition">
              <FaFileInvoiceDollar /> Laporan
            </Link>
            <Link to={"/kasir"} className="flex items-center gap-1 hover:text-gray-300 transition">
              <FaCashRegister /> Kasir
            </Link>
          </>
        )}

        {(role === "kasir" || role === "admin") && (
          <Link to={"/Transaksi"} className="flex items-center gap-1 hover:text-gray-300 transition">
            <FaCashRegister /> Transaksi
          </Link>
        )}
      </div>

      <button
        onClick={handleLogout}
        className="bg-red-700 hover:bg-red-600 px-4 py-2 rounded-lg flex items-center gap-2 transition"
      >
        <FaSignOutAlt /> Logout
      </button>
    </nav>
  );
};

export default Navbar;
