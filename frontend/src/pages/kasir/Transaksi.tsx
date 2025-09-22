import { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import Swal from "sweetalert2";
import api from "../../api/axios";

interface Product {
  id: number;
  name: string;
  price: number;
}

interface User {
  id: number;
  name: string;
  username: string;
  role: string;
  created_at?: string;
  updated_at?: string;
}

const Transaksi = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [bayar, setBayar] = useState(0);
  const [metode, setMetode] = useState("cash");
  const [loading, setLoading] = useState<boolean>(true);
  const [struk, setStruk] = useState<any | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState(10); // Load More

  const API_PRODUCTS = "http://localhost:8000/api/products";
  const API_TRANSACTIONS = "http://localhost:8000/api/transactions";

  // Ambil data user login
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("http://localhost:8000/api/users/me", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        setUser(res.data.user);
      } catch (err) {
        console.error("Gagal ambil data user:", err);
      }
    };
    fetchUser();

    const timer = setInterval(() => {
      const now = new Date();
      const date = now.toLocaleDateString();
      const time = now.toLocaleTimeString();
      setCurrentTime(`${date} ${time}`);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Ambil data produk
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await fetch(API_PRODUCTS);
        if (!res.ok) throw new Error("Gagal ambil produk");
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Tambah produk ke cart
  const addToCart = (product: any) => {
    setCart((prev) => {
      const exist = prev.find((item) => item.id === product.id);
      if (exist)
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: number, qty: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: qty > 0 ? qty : 1 } : item
      )
    );
  };

  const removeFromCart = (id: number) =>
    setCart((prev) => prev.filter((item) => item.id !== id));

  const totalHarga = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const kembalian = bayar - totalHarga;

  // Simpan transaksi
  const handleSaveTransaction = async () => {
    try {
      const res = await fetch(API_TRANSACTIONS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          total: totalHarga,
          metode,
          bayar: metode === "cash" ? bayar : totalHarga,
          kembalian: metode === "cash" ? bayar - totalHarga : 0,
          items: cart.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
            price: item.price,
          })),
        }),
      });

      if (!res.ok) throw new Error(await res.text());

      const strukData = {
        items: cart,
        total: totalHarga,
        bayar: metode === "cash" ? bayar : totalHarga,
        kembalian: metode === "cash" ? bayar - totalHarga : 0,
        metode,
      };
      setStruk(strukData);

      await Swal.fire({
        title: "Transaksi Berhasil ✅",
        html: `Kembalian: Rp ${
          metode === "cash" ? bayar - totalHarga : 0
        }`,
        icon: "success",
      });

      printStruk();
      setShowModal(true);
      setCart([]);
      setBayar(0);
    } catch (err) {
      console.error(err);
      alert("❌ Gagal simpan transaksi");
    }
  };

  // Print struk
  const printStruk = () => {
    if (!struk || !user) return;
    const strukWindow = window.open("", "PRINT", "height=600,width=400");
    if (!strukWindow) return;

    strukWindow.document.write(`
      <html>
        <head>
          <title>Struk Belanja</title>
          <style>
            body { font-family: monospace; margin:0; padding:16px; color:#000; }
            h3 { text-align:center; margin-bottom:8px; }
            .header, .footer { display:flex; justify-content:space-between; font-size:14px; margin-bottom:8px; }
            .items { border-top:1px dashed #000; border-bottom:1px dashed #000; padding:8px 0; margin-bottom:8px; }
            .item { display:flex; justify-content:space-between; margin-bottom:4px; }
            .total, .bayar, .kembalian, .metode { display:flex; justify-content:space-between; font-weight:bold; margin-bottom:4px; }
            .kembalian { color:red; }
            .metode { font-weight:normal; }
            .line { border-top:1px dashed #000; margin:8px 0; }
          </style>
        </head>
        <body>
          <h3>🧾 STRUK BELANJA</h3>
          <div class="header">
            <span>Kasir: ${user.username}</span>
            <span>${currentTime}</span>
          </div>
          <div class="items">
            ${struk.items.map((item: any) => `
              <div class="item">
                <span>${item.name} x ${item.quantity}</span>
                <span>Rp ${(item.price * item.quantity).toLocaleString()}</span>
              </div>
            `).join("")}
          </div>
          <div class="total">
            <span>Total</span>
            <span>Rp ${struk.total.toLocaleString()}</span>
          </div>
          <div class="bayar">
            <span>Bayar</span>
            <span>Rp ${struk.bayar.toLocaleString()}</span>
          </div>
          ${struk.metode === "cash" ? `
          <div class="kembalian">
            <span>Kembalian</span>
            <span>Rp ${struk.kembalian.toLocaleString()}</span>
          </div>` : ""}
          <div class="metode">
            <span>Metode</span>
            <span>${struk.metode.toUpperCase()}</span>
          </div>
          <div class="line"></div>
          <p style="text-align:center;font-size:12px;">Terima kasih telah berbelanja!</p>
        </body>
      </html>
    `);

    strukWindow.document.close();
    strukWindow.focus();
    strukWindow.print();
    strukWindow.close();
  };

  return (
    <div>
      <Navbar />
      {/* Header Kasir */}
      <div className="flex justify-between items-center mb-4 p-4 bg-white rounded-xl shadow">
        <div className="text-lg font-semibold text-indigo-700">
          Kasir: {user ? user.username : "Loading..."}
        </div>
        <div className="text-sm text-gray-500">{currentTime}</div>
      </div>

      <div className="p-6 bg-gray-100 min-h-screen flex gap-6">
        {/* Produk */}
        <div className="flex-1 bg-white shadow-lg rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4 text-indigo-700">
            🛍️ Daftar Produk
          </h2>
          <input
            type="text"
            placeholder="Cari produk..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(10); // Reset visible saat search
            }}
            className="w-full border rounded-lg px-3 py-2 mb-4"
          />

          {loading ? (
            <p className="text-gray-500">Loading produk...</p>
          ) : (() => {
            const filteredProducts = products
              .filter((p) =>
                p.name.toLowerCase().includes(search.toLowerCase())
              )
              .slice(0, visibleCount);

            if (filteredProducts.length === 0) {
              return (
                <p className="text-red-500 font-semibold text-center">
                  Produk tidak ada 🔍
                </p>
              );
            }

            return (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filteredProducts.map((p) => (
                    <div
                      key={p.id}
                      className="border rounded-xl p-4 flex flex-col items-center shadow hover:shadow-lg transition cursor-pointer"
                      onClick={() => addToCart(p)}
                    >
                      <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-lg">
                        {p.name.charAt(0)}
                      </div>
                      <h3 className="mt-3 font-semibold text-gray-700">{p.name}</h3>
                      <p className="text-sm text-gray-500">
                        Rp {p.price.toLocaleString()}
                      </p>
                      <button className="mt-2 bg-indigo-600 text-white px-3 py-1 rounded-lg hover:bg-indigo-700">
                        Tambah
                      </button>
                    </div>
                  ))}
                </div>

                {visibleCount < products.filter((p) =>
                  p.name.toLowerCase().includes(search.toLowerCase())
                ).length && (
                  <button
                    onClick={() => setVisibleCount(visibleCount + 10)}
                    className="mt-4 w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
                  >
                    Load More
                  </button>
                )}
              </>
            );
          })()}
        </div>

        {/* Keranjang */}
        <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4 text-indigo-700">
            🛒 Keranjang
          </h2>
          {cart.length === 0 ? (
            <p className="text-gray-500">Keranjang masih kosong</p>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center border-b pb-2"
                >
                  <div>
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="text-sm text-gray-500">
                      Rp {item.price.toLocaleString()} x {item.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={item.quantity}
                      min={1}
                      onChange={(e) =>
                        updateQuantity(item.id, parseInt(e.target.value))
                      }
                      className="w-16 border rounded px-2 py-1 text-center"
                    />
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}

              <div className="flex justify-between font-bold text-lg mt-4">
                <span>Total</span>
                <span>Rp {totalHarga.toLocaleString()}</span>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium mb-2">
                  Metode Pembayaran
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="cash"
                      checked={metode === "cash"}
                      onChange={(e) => setMetode(e.target.value)}
                    />
                    Cash
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="debit"
                      checked={metode === "debit"}
                      onChange={(e) => setMetode(e.target.value)}
                    />
                    Debit
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="qris"
                      checked={metode === "qris"}
                      onChange={(e) => setMetode(e.target.value)}
                    />
                    QRIS
                  </label>
                </div>
              </div>

              {metode === "cash" && (
                <>
                  <div className="mt-4">
                    <label className="block text-sm font-medium mb-1">
                      Bayar
                    </label>
                    <input
                      type="number"
                      value={bayar}
                      onChange={(e) => setBayar(parseInt(e.target.value) || 0)}
                      className="w-full border rounded px-3 py-2"
                      placeholder="Masukkan jumlah bayar"
                    />
                  </div>
                  <div className="flex justify-between text-green-600 font-bold text-lg">
                    <span>Kembalian</span>
                    <span>
                      Rp {kembalian >= 0 ? kembalian.toLocaleString() : 0}
                    </span>
                  </div>
                </>
              )}

              <button
                onClick={handleSaveTransaction}
                disabled={
                  cart.length === 0 || (metode === "cash" && bayar < totalHarga)
                }
                className="w-full bg-indigo-600 text-white py-2 rounded-lg mt-4 hover:bg-indigo-700 disabled:bg-gray-400"
              >
                Simpan Transaksi
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Struk */}
      {showModal && struk && (
        <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-2 rounded-2xl p-6 w-96 shadow-lg relative">
            <h3 className="font-bold text-xl mb-4 text-indigo-700 text-center">
              🧾 STRUK BELANJA
            </h3>

            <div className="mb-4 text-sm text-gray-600 flex justify-between">
              <span>Kasir: {user?.username}</span>
              <span>{currentTime}</span>
            </div>

            <div className="border-t border-b divide-y divide-gray-200 max-h-64 overflow-y-auto">
              {struk.items.map((item: any) => (
                <div key={item.id} className="flex justify-between py-2 px-1">
                  <span className="font-medium">
                    {item.name} x {item.quantity}
                  </span>
                  <span className="font-semibold">
                    Rp {(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1 text-gray-700">
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>Rp {struk.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Bayar</span>
                <span>Rp {struk.bayar.toLocaleString()}</span>
              </div>
              {struk.metode === "cash" && (
                <div className="flex justify-between text-red-600">
                  <span>Kembalian</span>
                  <span>Rp {struk.kembalian.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Metode</span>
                <span>{struk.metode.toUpperCase()}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <button
                onClick={() => printStruk()}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
              >
                🖨️ Print Struk
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="w-full bg-gray-400 text-white py-2 rounded-lg hover:bg-gray-500 transition"
              >
                ❌ Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transaksi;
