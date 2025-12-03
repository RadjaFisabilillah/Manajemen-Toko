import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { User, Store, Plus, Trash2, MapPin, Loader2 } from "lucide-react";

export default function ProfilePage({ session, onLogout }) {
  const [stores, setStores] = useState([]);
  const [newStoreName, setNewStoreName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    const { data } = await supabase
      .from("stores")
      .select("*")
      .order("created_at");
    setStores(data || []);
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    if (!newStoreName.trim()) return;

    setLoading(true);

    try {
      // 1. CEK DUPLIKASI: Cari apakah nama toko sudah ada (Case Insensitive)
      const { data: existingStore, error: searchError } = await supabase
        .from("stores")
        .select("id")
        .ilike("name", newStoreName.trim()) // ilike = insensitive like
        .maybeSingle();

      if (searchError) throw searchError;

      if (existingStore) {
        alert("Gagal: Nama toko sudah digunakan. Harap pilih nama lain.");
        setLoading(false);
        return;
      }

      // 2. INSERT: Jika belum ada, tambahkan toko baru
      const { error: insertError } = await supabase.from("stores").insert([
        {
          name: newStoreName.trim(),
          user_id: session.user.id,
        },
      ]);

      if (insertError) throw insertError;

      // Sukses
      setNewStoreName("");
      fetchStores();
      alert("Toko berhasil ditambahkan!");
    } catch (error) {
      alert("Terjadi kesalahan: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStore = async (id) => {
    if (
      !confirm(
        "Hapus toko ini? Peringatan: Data ini adalah data bersama. Menghapus toko akan menghilangkannya untuk SEMUA user."
      )
    )
      return;

    const { error } = await supabase.from("stores").delete().eq("id", id);
    if (!error) fetchStores();
    else alert(error.message);
  };

  return (
    <div className="p-4 max-w-2xl mx-auto pt-40 pb-32">
      {/* Profile Card */}
      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-8 mb-8 border border-gray-100 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-primary text-white rounded-full mx-auto flex items-center justify-center mb-6 text-3xl font-bold shadow-lg shadow-primary/30">
          {session.user.email[0].toUpperCase()}
        </div>
        <h2 className="text-2xl font-bold text-primary mb-1">Pengguna</h2>
        <p className="text-gray-500 mb-6 font-medium">{session.user.email}</p>
        <button
          onClick={onLogout}
          className="w-full bg-white border-2 border-red-100 text-red-500 py-3.5 rounded-xl font-bold hover:bg-red-50 hover:border-red-200 transition-colors"
        >
          KELUAR APLIKASI
        </button>
      </div>

      {/* Store Management */}
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-700">
        <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
          <h3 className="text-lg font-bold text-primary flex items-center gap-2">
            <Store className="text-secondary" /> Data Toko Bersama
          </h3>
          <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-1 rounded font-bold uppercase tracking-wider">
            Shared
          </span>
        </div>

        <div className="p-6">
          <form onSubmit={handleAddStore} className="flex gap-2 mb-6">
            <input
              type="text"
              placeholder="Nama Toko Baru..."
              value={newStoreName}
              onChange={(e) => setNewStoreName(e.target.value)}
              className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all font-medium text-gray-800"
            />
            <button
              disabled={loading}
              className="bg-primary text-white p-3 rounded-xl hover:bg-gray-800 transition-colors shadow-lg shadow-primary/20 flex items-center justify-center min-w-[50px]"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <Plus size={24} />
              )}
            </button>
          </form>

          <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
            {stores.length === 0 && (
              <p className="text-gray-400 text-center text-sm py-4">
                Belum ada toko terdaftar.
              </p>
            )}

            {stores.map((store) => (
              <div
                key={store.id}
                className="flex justify-between items-center p-4 bg-white rounded-xl border border-gray-100 hover:border-secondary/30 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-50 rounded-full text-secondary shadow-sm group-hover:bg-secondary group-hover:text-white transition-colors">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <span className="font-bold text-gray-800 block text-sm">
                      {store.name}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      ID: {store.id}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteStore(store.id)}
                  className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  title="Hapus Toko"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
