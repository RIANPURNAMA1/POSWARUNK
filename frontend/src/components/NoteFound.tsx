import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <div className="text-center">
        <h1 className="text-9xl font-extrabold text-red-500 mb-4 animate-pulse">404</h1>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Oops! Halaman tidak ditemukan</h2>
        <p className="text-gray-600 mb-6">
          Maaf, halaman yang kamu cari tidak ada atau telah dipindahkan.
        </p>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-300"
        >
          Kembali ke Beranda
        </button>
      </div>
      <div className="mt-10">
        {/* Bisa ditambahkan ilustrasi */}
        <img
          src="https://cdn-icons-png.flaticon.com/512/564/564619.png"
          alt="404 illustration"
          className="w-64 mx-auto opacity-80 animate-bounce"
        />
      </div>
    </div>
  );
};

export default NotFound;
