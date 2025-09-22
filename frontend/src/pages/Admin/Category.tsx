import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Swal from "sweetalert2";
import DataTable from "react-data-table-component";
import type { TableColumn } from "react-data-table-component";

interface Category {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

const Category: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form, setForm] = useState<{ name: string }>({ name: "" });
  const [search, setSearch] = useState<string>("");

  const API_BASE = "http://localhost:8000/api/categories";

  // Ambil kategori
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_BASE);
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error("Gagal ambil kategori:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Input handler
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Simpan kategori
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = editingCategory
        ? `${API_BASE}/${editingCategory.id}`
        : API_BASE;
      const method = editingCategory ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errData = await res
          .json()
          .catch(() => ({ message: "Gagal menyimpan kategori" }));
        throw new Error(errData.message || "Terjadi kesalahan");
      }

      await fetchCategories();
      Swal.fire({
        icon: "success",
        title: editingCategory ? "Berhasil Update" : "Berhasil Tambah",
        text: "Kategori berhasil disimpan",
      });

      setForm({ name: "" });
      setEditingCategory(null);
      setShowModal(false);
    } catch (err: any) {
      Swal.fire({ icon: "error", title: "Gagal", text: err.message });
    }
  };

  // Edit kategori
  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setForm({ name: category.name });
    setShowModal(true);
  };

  // Hapus kategori
  const handleDelete = (id: number) => {
    Swal.fire({
      title: "Apakah yakin ingin menghapus kategori ini?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
          if (!res.ok) throw new Error("Gagal menghapus kategori");

          setCategories((prev) => prev.filter((c) => c.id !== id));
          Swal.fire("Terhapus!", "Kategori berhasil dihapus.", "success");
        } catch (err: any) {
          Swal.fire("Gagal", err.message, "error");
        }
      }
    });
  };

  // Kolom tabel
  const columns: TableColumn<Category & { no: number }>[] = [
    { name: "#", selector: (row) => row.no, width: "60px" },
    { name: "Nama Kategori", selector: (row) => row.name, sortable: true },
    {
      name: "Aksi",
      cell: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleEdit(row)}
            className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          >
            Edit
          </button>
          <button
            onClick={() => handleDelete(row.id)}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Hapus
          </button>
        </div>
      ),
    },
  ];

  // Tambahkan nomor urut & filter data sesuai pencarian
  const filteredData = categories
    .map((c, i) => ({ ...c, no: i + 1 }))
    .filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));

  return (
    < >
      <Navbar />
      <div className="p-6 min-h-screen bg-gray-50 mt-[60px]" >
        <div className="bg-white shadow-lg rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-indigo-700">
              📂 Daftar Kategori
            </h2>
            <div className="flex  items-center gap-2">
              {/* Search box */}
              <div className="">
                <input
                  type="text"
                  placeholder="Cari kategori..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-[200px] border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <button
                onClick={() => {
                  setShowModal(true);
                  setEditingCategory(null);
                  setForm({ name: "" });
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Tambah Kategori
              </button>
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filteredData}
            progressPending={loading}
            pagination
            highlightOnHover
            striped
          />
        </div>
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0  bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 rounded-xl shadow-lg w-full max-w-md p-6 relative">
            <button
              onClick={() => {
                setShowModal(false);
                setEditingCategory(null);
              }}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              ✖
            </button>
            <h3 className="text-lg font-bold mb-4">
              {editingCategory ? "Edit Kategori" : "Tambah Kategori"}
            </h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  Nama Kategori
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="Masukkan nama kategori"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                {editingCategory ? "Update" : "Simpan"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Category;
