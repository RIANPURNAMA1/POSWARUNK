import { useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const Register = () => {
  const [form, setForm] = useState({
    name: "",
    username: "",
    password: "",
    role: "kasir",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post("/register", form);

      // Simpan token dan role ke localStorage
      if (res.data.token && res.data.role) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.role);

        await Swal.fire({
          icon: "success",
          title: "Register Berhasil",
          text: "Selamat datang di POSWARUNK!",
          timer: 1500,
          showConfirmButton: false,
        });

        // Redirect sesuai role
        if (res.data.role === "kasir") navigate("/kasir", { replace: true });
        else navigate("/", { replace: true });
      } else {
        throw new Error("Token atau role tidak ditemukan di response");
      }

      // Reset form
      setForm({ name: "", username: "", password: "", role: "kasir" });
    } catch (err: any) {
      console.error("Register error:", err);
      Swal.fire({
        icon: "error",
        title: "Register Gagal",
        text: err.response?.data?.message || "Terjadi kesalahan, coba lagi!",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-800">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-md shadow-2xl rounded-2xl p-8">
        {/* Brand */}
        <h1 className="text-3xl font-extrabold text-center text-indigo-700 mb-2">
          POSWARUNK
        </h1>
        <p className="text-center text-gray-600 mb-6">
          Point of Sale Warung Modern 🚀
        </p>

        {/* Title */}
        <h2 className="text-xl font-semibold text-center text-gray-800 mb-4">
          Register Akun
        </h2>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            name="name"
            placeholder="Nama Lengkap"
            value={form.name}
            onChange={handleChange}
          />
          <input
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          />
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          >
            <option value="kasir">Kasir</option>
            <option value="admin">Admin</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold shadow-md transition duration-200 ${
              loading ? "opacity-50 cursor-not-allowed" : "hover:bg-indigo-700"
            }`}
          >
            {loading ? "Mendaftar..." : "Register"}
          </button>
        </form>

        {/* Footer */}
        <p className="mt-6 text-center text-gray-500 text-sm">
          Sudah punya akun?{" "}
          <a href="/login" className="text-indigo-600 hover:underline font-medium">
            Login di sini
          </a>
        </p>
      </div>
    </div>
  );
};

export default Register;
