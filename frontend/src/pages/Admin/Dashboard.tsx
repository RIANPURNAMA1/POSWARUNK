import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../api/axios";

// Import icon
import { HiShoppingCart, HiUsers, HiCash, HiCurrencyRupee } from "react-icons/hi";

interface Product {
  id: number;
  name: string;
}

interface Transaction {
  id: number;
  total: string | number; // decimal dari Laravel bisa string
  created_at: string;
}

const Dashboard = () => {
  const [message, setMessage] = useState("");
  const [totalProduk, setTotalProduk] = useState(0);
  const [totalKaryawan, setTotalKaryawan] = useState(0);
  const [transaksiHariIni, setTransaksiHariIni] = useState(0);
  const [pendapatanHariIni, setPendapatanHariIni] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    setMessage("Selamat datang di Dashboard 🚀");
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      // Ambil produk
      const produkRes = await api.get<Product[]>("/products");
      setTotalProduk(produkRes.data.length);

      // Ambil transaksi
      const transaksiRes = await api.get<Transaction[]>("/transactions");
      const today = new Date().toISOString().split("T")[0];

      // Filter hanya transaksi hari ini
      const transaksiHariIniData = transaksiRes.data.filter((trx) => {
        const trxDate = trx.created_at.split("T")[0];
        return trxDate === today;
      });

      // Ambil karyawan (users)
      const userRes = await api.get("/users");
      if (userRes.data.users) {
        setTotalKaryawan(userRes.data.users.length);
      } else {
        console.warn("Response /users tidak sesuai:", userRes.data);
      }

      // Jumlah transaksi hari ini
      setTransaksiHariIni(transaksiHariIniData.length);

      // Hitung pendapatan hari ini
      const pendapatan = transaksiHariIniData.reduce(
        (acc, trx) => acc + Number(trx.total),
        0
      );
      setPendapatanHariIni(pendapatan);
    } catch (error) {
      console.error("Gagal ambil data dashboard:", error);
    }
  };

  const formatRupiah = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(value);
  };
  

  return (
    <div className="min-h-screen bg-gray-100 mt-[60px]">
      <Navbar />

      <main className="p-8 mt-6">
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Dashboard</h2>
          <p className="text-gray-600 mt-2">{message}</p>
        </header>

        {/* Statistik Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition flex items-center gap-4">
            <HiShoppingCart className="text-indigo-600 w-10 h-10" />
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Total Produk
              </h3>
              <p className="text-2xl font-bold text-indigo-600">{totalProduk}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition flex items-center gap-4">
            <HiUsers className="text-purple-600 w-10 h-10" />
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Users</h3>
              <p className="text-2xl font-bold text-purple-600">{totalKaryawan}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition flex items-center gap-4">
            <HiCash className="text-green-600 w-10 h-10" />
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Transaksi Hari Ini
              </h3>
              <p className="text-2xl font-bold text-green-600">{transaksiHariIni}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition flex items-center gap-4">
            <HiCurrencyRupee className="text-yellow-600 w-10 h-10" />
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Pendapatan Hari Ini
              </h3>
              <p className="text-2xl font-bold text-yellow-600">
                {formatRupiah(pendapatanHariIni)}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
