import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import DataTable from "react-data-table-component";

interface Product {
  id: number;
  name: string;
  price: number;
}

interface TransactionItem {
  id: number;
  product_id: number;
  quantity: number;
  price: number;
  product: Product;
}

interface Transaction {
  id: number;
  total: number;
  metode: string;
  bayar: number;
  kembalian: number;
  created_at: string;
  items: TransactionItem[];
}

const LapTransaksi = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState<string>("");

  const API_TRANSACTIONS = "http://localhost:8000/api/transactions";

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        const res = await fetch(API_TRANSACTIONS);
        if (!res.ok) throw new Error("Gagal mengambil transaksi");
        const data = await res.json();
        setTransactions(data);

        // Set default filter ke hari ini
        const today = new Date().toISOString().split("T")[0];
        setFilterDate(today);
        filterByDate(data, today);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  const filterByDate = (data: Transaction[], date: string) => {
    const filtered = data.filter(
      (trx) => trx.created_at.split("T")[0] === date
    );
    setFilteredTransactions(filtered);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedDate = e.target.value;
    setFilterDate(selectedDate);
    filterByDate(transactions, selectedDate);
  };

  const getTotalPendapatan = (data: Transaction[]) => {
    return data.reduce((total, trx) => total + Number(trx.total), 0);
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Laporan Transaksi - ${filterDate}`, 14, 20);

    const body = filteredTransactions.map((trx, idx) => [
      idx + 1,
      trx.metode.toUpperCase(),
      `Rp ${trx.total.toLocaleString()}`,
      `Rp ${trx.bayar.toLocaleString()}`,
      `Rp ${trx.kembalian.toLocaleString()}`,
      trx.items
        .map((i) => `${i.product?.name} x ${i.quantity} @ Rp ${i.price.toLocaleString()}`)
        .join(", "),
    ]);

    const totalPendapatan = getTotalPendapatan(filteredTransactions);

    autoTable(doc, {
      head: [["#", "Metode", "Total", "Bayar", "Kembalian", "Detail Item"]],
      body,
      startY: 30,
      theme: "grid",
      headStyles: { fillColor: [49, 46, 129], halign: "center" },
      bodyStyles: { fontSize: 10, valign: "top" },
      foot: [["", "TOTAL HARI INI", `Rp ${totalPendapatan.toLocaleString()}`, "", "", ""]],
      footStyles: { fillColor: [49, 46, 129], fontStyle: "bold", halign: "right" },
    });

    doc.save(`laporan_transaksi_${filterDate.replace(/-/g, "-")}.pdf`);
  };

  return (
    <div>
      <Navbar />
      <div className="p-6 bg-gray-100 min-h-screen mt-[60px]">
        <h1 className="text-2xl font-bold mb-4 text-indigo-700">
          📊 Laporan Transaksi
        </h1>

        <div className="flex items-center gap-4 mb-4">
          <label className="font-semibold">Filter Tanggal:</label>
          <input
            type="date"
            value={filterDate}
            onChange={handleDateChange}
            className="border p-2 rounded"
          />
          <button
            onClick={downloadPDF}
            className="flex items-center gap-2 bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-indigo-700 transition duration-300 transform hover:scale-105"
          >
            Unduh PDF
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading laporan...</p>
        ) : filteredTransactions.length === 0 ? (
          <p className="text-gray-500">Belum ada transaksi pada tanggal ini</p>
        ) : (
          <>
         <DataTable
  columns={[
    { name: "#", selector: (row) => row.no, width: "60px" }, // pakai row.no
    { name: "Metode", selector: (row) => row.metode.toUpperCase(), sortable: true },
    { name: "Total", selector: (row) => `Rp ${row.total.toLocaleString()}`, sortable: true, right: true },
    { name: "Bayar", selector: (row) => `Rp ${row.bayar.toLocaleString()}`, right: true },
    { name: "Kembalian", selector: (row) => `Rp ${row.kembalian.toLocaleString()}`, right: true },
    {
      name: "Detail Item",
      selector: (row) =>
        row.items
          .map((i) => `${i.product?.name} x ${i.quantity} @ Rp ${i.price.toLocaleString()}`)
          .join(", "),
      wrap: true,
    },
  ]}
  data={filteredTransactions.map((trx, idx) => ({ ...trx, no: idx + 1 }))} // tambahkan properti no
  pagination
  paginationPerPage={10}
  paginationRowsPerPageOptions={[10, 20, 50]}
  highlightOnHover
  dense
  persistTableHead
  noHeader
/>


            <div className="text-right font-bold mt-2">
              TOTAL HARI INI: Rp {getTotalPendapatan(filteredTransactions).toLocaleString()}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LapTransaksi;
