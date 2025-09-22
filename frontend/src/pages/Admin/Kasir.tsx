import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Swal from "sweetalert2";
import api from "../../api/axios";

interface User {
  id: number;
  name: string;
  username: string;
  role: string;
  created_at?: string;
  updated_at?: string;
}

const Kasir: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState<{ name: string; username: string; password: string }>({
    name: "",
    username: "",
    password: "",
  });
  const [search, setSearch] = useState<string>("");

  const API_BASE = "http://localhost:8000/api/users";

  // Ambil data user kasir
  const fetchUsers = async () => {
    try {
      const res = await api.get(API_BASE);
      const allUsers: User[] = res.data.users;
      setUsers(allUsers);
    } catch (err) {
      console.error("Gagal ambil data user:", err);
    } finally {
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingUser ? `${API_BASE}/${editingUser.id}` : API_BASE;
      const method = editingUser ? "put" : "post";
      const payload = {
        name: form.name,
        username: form.username,
        role: "kasir",
        ...(form.password ? { password: form.password } : {}),
      };
      await api[method](url, payload);
      Swal.fire({
        icon: "success",
        title: editingUser ? "Berhasil Update" : "Berhasil Tambah",
        text: "User kasir berhasil disimpan",
      });
      setForm({ name: "", username: "", password: "" });
      setEditingUser(null);
      setShowModal(false);
      fetchUsers();
    } catch (err: any) {
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: err.response?.data?.message || "Terjadi kesalahan",
      });
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setForm({ name: user.name, username: user.username, password: "" });
    setShowModal(true);
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: "Apakah yakin ingin menghapus user ini?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`${API_BASE}/${id}`);
          setUsers((prev) => prev.filter((u) => u.id !== id));
          Swal.fire("Terhapus!", "User kasir berhasil dihapus.", "success");
        } catch (err: any) {
          Swal.fire("Gagal", err.response?.data?.message || "Gagal hapus user", "error");
        }
      }
    });
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Navbar />
      <div className="p-6 min-h-screen bg-gray-50 mt-[60px]">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-indigo-700">👨‍💼 Manajemen Kasir</h1>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Cari kasir..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button
              onClick={() => {
                setShowModal(true);
                setEditingUser(null);
                setForm({ name: "", username: "", password: "" });
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Tambah Kasir
            </button>
          </div>
        </div>

        <div className="overflow-x-auto bg-white shadow-lg rounded-xl">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left w-12">#</th>
                <th className="px-4 py-2 text-left">Nama</th>
                <th className="px-4 py-2 text-left">Username</th>
                <th className="px-4 py-2 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user, idx) => (
                  <tr key={user.id}>
                    <td className="px-4 py-2">{idx + 1}</td>
                    <td className="px-4 py-2">{user.name}</td>
                    <td className="px-4 py-2">{user.username}</td>
                    <td className="px-4 py-2 flex gap-2">
                      <button
                        onClick={() => handleEdit(user)}
                        className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                    Belum ada data kasir
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0  bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white border-2 rounded-xl shadow-lg w-full max-w-md p-6 relative">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={() => {
                setShowModal(false);
                setEditingUser(null);
              }}
            >
              ✖
            </button>
            <h2 className="text-xl font-bold mb-4">
              {editingUser ? "Edit Kasir" : "Tambah Kasir"}
            </h2>
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <input
                type="text"
                name="name"
                placeholder="Nama kasir"
                value={form.name}
                onChange={handleChange}
                className="border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                required
              />
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={form.username}
                onChange={handleChange}
                className="border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                required
              />
              <input
                type="password"
                name="password"
                placeholder={editingUser ? "Kosongkan jika tidak ingin diubah" : "Password"}
                value={form.password}
                onChange={handleChange}
                className="border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                required={!editingUser}
              />
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                {editingUser ? "Update" : "Simpan"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Kasir;
