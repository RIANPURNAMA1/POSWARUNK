import { useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

interface LoginForm {
  username: string;
  password: string;
}

const Login = () => {
  const [form, setForm] = useState<LoginForm>({
    username: "",
    password: "",
  });
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/login", form);

      // Simpan token & role di localStorage
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);

      Swal.fire({
        icon: "success",
        title: "Login berhasil",
        text: `Selamat datang ${res.data.user.name}!`,
        timer: 1500,
        showConfirmButton: false,
      });

      // Redirect berdasarkan role
      if (res.data.user.role === "kasir") {
        navigate("/Transaksi");
      } else {
        navigate("/"); // admin ke dashboard
      }

    } catch (err: any) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: err.response?.data?.message || "Login gagal, periksa kembali akun Anda",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-800">
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-8">
        <h1 className="text-3xl font-extrabold text-center text-indigo-600 mb-2">
          POSWARUNK
        </h1>
        <h2 className="text-xl font-semibold text-center text-gray-800 mb-6">
          Login Akun
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition duration-200"
          >
            Login
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Belum punya akun?{" "}
          <a
            href="/register"
            className="text-indigo-600 hover:text-indigo-800 font-semibold"
          >
            Daftar disini
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;
