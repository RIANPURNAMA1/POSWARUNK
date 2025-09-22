import React, { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Swal from "sweetalert2";
import DataTable from "react-data-table-component";
import type { TableColumn } from 'react-data-table-component';

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  category_id: number;
  code: string;
  name: string;
  description: string;
  price: string;
  stock: string;
  created_at: string;
  updated_at: string;
  category?: Category;
}

const ProductPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [filterText, setFilterText] = useState<string>("");

  const [form, setForm] = useState({
    code: "",
    name: "",
    category_id: 0,
    description: "",
    price: "",
    stock: "",
  });

  const API_BASE = "http://localhost:8000/api";

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/products`);
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("Gagal mengambil produk:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE}/categories`);
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error("Gagal mengambil kategori:", err);
    }
  };

  // generate kode otomatis
  const generateProductCode = () => {
  if (products.length === 0) {
    return "P001";
  }
  const lastProduct = products[products.length - 1];
  const lastCode = lastProduct.code.replace("P", "");
  const newNumber = parseInt(lastCode) + 1;
  return "P" + newNumber.toString().padStart(3, "0");
};

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    let value: string | number = e.target.value;
    if (["category_id", "price", "stock"].includes(e.target.name)) {
      value = Number(value);
    }
    setForm({ ...form, [e.target.name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.category_id === 0) {
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: "Pilih kategori terlebih dahulu",
      });
      return;
    }

    try {
      const url = editingProduct
        ? `${API_BASE}/products/${editingProduct.id}`
        : `${API_BASE}/products`;
      const method = editingProduct ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errData = await res
          .json()
          .catch(() => ({ message: "Gagal menyimpan produk" }));
        throw new Error(errData.message);
      }

      const data = await res.json();

      if (editingProduct) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === editingProduct.id
              ? { ...data.product, category: data.product.category }
              : p
          )
        );
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Produk berhasil diupdate",
        });
      } else {
        setProducts((prev) => [
          ...prev,
          { ...data.product, category: data.product.category },
        ]);
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Produk berhasil ditambahkan",
        });
      }

      setForm({
        code: "",
        name: "",
        category_id: 0,
        description: "",
        price: "",
        stock: "",
      });
      setEditingProduct(null);
      setShowModal(false);
    } catch (err: any) {
      console.error(err);
      Swal.fire({ icon: "error", title: "Gagal", text: err.message });
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setForm({
      code: product.code,
      name: product.name,
      category_id: product.category_id,
      description: product.description,
      price : product.price,
      stock: product.stock,
    });
    setShowModal(true);
  };

  const handleDelete = (id: number) => {
    Swal.fire({
      title: "Apakah yakin ingin menghapus produk ini?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await fetch(`${API_BASE}/products/${id}`, {
            method: "DELETE",
          });
          if (!res.ok) throw new Error("Gagal menghapus produk");
          setProducts((prev) => prev.filter((p) => p.id !== id));
          Swal.fire("Terhapus!", "Produk berhasil dihapus.", "success");
        } catch (err: any) {
          Swal.fire("Gagal", err.message, "error");
        }
      }
    });
  };

  const filteredProducts = products.filter((p) => {
    const lower = filterText.toLowerCase();
    return (
      p.name.toLowerCase().includes(lower) ||
      p.code.toLowerCase().includes(lower) ||
      (p.category?.name.toLowerCase().includes(lower) ?? false)
    );
  });

  // Kolom tabel
  const columns: TableColumn<Product>[] = [
    {
      name: "#",
      cell: (_row, index) => <span>{index + 1}</span>, // nomor urut aman
      width: "60px",
    },
    { name: "Kode", selector: (row) => row.code, sortable: true },
    { name: "Nama", selector: (row) => row.name, sortable: true },
    {
      name: "Kategori",
      selector: (row) => row.category?.name || "-",
      sortable: true,
    },
    {
      name: "Harga",
      selector: (row) => `Rp ${row.price.toLocaleString()}`,
      sortable: true,
    },
    { name: "Stok", selector: (row) => row.stock, sortable: true },
    { name: "Deskripsi", selector: (row) => row.description },
    {
      name: "Aksi",
      cell: (row: Product) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleEdit(row)}
            className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          >
            Edit
          </button>
          <button
            onClick={() => handleDelete(row.id)}
            className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Navbar />
      <div className="p-6 min-h-screen bg-gray-50 mt-[60px]">
        <div className="bg-white shadow-lg rounded-2xl p-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-indigo-700">
              📦 Daftar Produk
            </h2>
            <div className="flex gap-2 items-center w-full md:w-auto">
              <input
                type="text"
                placeholder="Cari produk..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className="border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 flex-1"
              />
              <button
                onClick={() => {
                  setForm({
                    code: generateProductCode(),
                    name: "",
                    category_id: 0,
                    description: "",
                    price: "",
                    stock: "",
                  });
                  setEditingProduct(null);
                  setShowModal(true);
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                Tambah Produk
              </button>
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filteredProducts}
            progressPending={loading}
            pagination
            highlightOnHover
            striped
            responsive
          />
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 rounded-xl shadow-lg w-full max-w-3xl p-6 relative">
            <button
              onClick={() => {
                setShowModal(false);
                setEditingProduct(null);
              }}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              ✖
            </button>
            <h3 className="text-xl font-bold mb-4">
              {editingProduct ? "Edit Produk" : "Tambah Produk"}
            </h3>
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">
                  Kode Produk
                </label>
                <input
                  type="text"
                  name="code"
                  value={form.code}
                  readOnly
                  className="border border-gray-300 px-3 py-2 rounded-lg bg-gray-100 cursor-not-allowed"
                />
              </div>
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">
                  Nama Produk
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="Sabun Mandi"
                  required
                />
              </div>
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">
                  Kategori
                </label>
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  className="border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  required
                >
                  <option value={0}>Pilih Kategori</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">
                  Deskripsi
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className="border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="Deskripsi singkat produk"
                />
              </div>
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">Harga</label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  className="border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  min={0}
                  required
                />
              </div>
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">Stok</label>
                <input
                  type="number"
                  name="stock"
                  value={form.stock}
                  onChange={handleChange}
                  className="border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  min={0}
                  required
                />
              </div>
              <div className="col-span-1 md:col-span-3 flex justify-end mt-4">
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                  {editingProduct ? "Update Produk" : "Tambah Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductPage;
