import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getScanHistory, getPets, clearHistory } from "../lib/api";
import {
  ShieldX,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Trash2,
  ArrowLeft,
  Scan,
  Dog,
  Cat,
} from "lucide-react";
import BottomNav from "../components/BottomNav";

const safetyConfig = {
  AVOID: {
    icon: ShieldX,
    color: "text-red-600",
    bg: "bg-red-50",
    label: "Dangerous",
  },
  CAUTION: {
    icon: ShieldAlert,
    color: "text-amber-500",
    bg: "bg-amber-50",
    label: "Caution",
  },
  SAFE: {
    icon: ShieldCheck,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    label: "Safe",
  },
};

export default function History() {
  const navigate = useNavigate();
  const [scans, setScans] = useState([]);
  const [activePet, setActivePet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        // Get active pet
        const pets = await getPets();
        const active = pets.find((p) => p.is_active);
        setActivePet(active);

        // Get scan history
        const data = await getScanHistory();
        setScans(data || []);
      } catch (err) {
        console.error("Failed to load history:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  async function handleClearHistory() {
    if (!confirm("Are you sure you want to clear all scan history?")) return;

    try {
      await clearHistory();
      setScans([]);
    } catch (err) {
      console.error("Failed to clear history:", err);
      alert("Failed to clear history");
    }
  }

  function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }

  const PetIcon = activePet?.species === "dog" ? Dog : Cat;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center">
        <div className="text-slate-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] pb-24">
      {/* Header */}
      <header className="bg-emerald-900 text-white px-6 py-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-4 mb-2">
            <button
              onClick={() => navigate("/")}
              className="p-2 hover:bg-emerald-800 rounded-lg transition -ml-2"
            >
              <ArrowLeft size={24} />
            </button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">History</h1>
              {activePet && (
                <p className="text-emerald-300 text-sm flex items-center gap-1">
                  <PetIcon size={14} /> {activePet.name}'s scan history
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-lg mx-auto px-6 py-6">
        {scans.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock size={32} className="text-amber-600" />
            </div>
            <h3 className="text-slate-900 font-bold text-lg mb-2">No scans yet</h3>
            <p className="text-slate-500 text-sm mb-4">Products you scan will appear here</p>
            <button
              onClick={() => navigate("/scan")}
              className="bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold py-3 px-6 rounded-xl transition flex items-center justify-center gap-2 mx-auto"
            >
              <Scan size={20} />
              Start Scanning
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {scans.map((scan) => {
                const config = safetyConfig[scan.verdict] || safetyConfig.SAFE;
                const Icon = config.icon;

                return (
                  <button
                    key={scan.id}
                    onClick={() => {
                      navigate("/scan-result", {
                        state: {
                          product: {
                            name: scan.product_name,
                            image: scan.product_image,
                          },
                          evaluation: {
                            overall: scan.verdict,
                            results: [],
                          },
                          ingredientsRaw: scan.ingredients,
                        },
                      });
                    }}
                    className="w-full bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 hover:bg-slate-50 transition text-left"
                  >
                    <div className={`w-12 h-12 ${config.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <Icon size={24} className={config.color} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-900 truncate">
                        {scan.product_name || "Unknown Product"}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${config.bg} ${config.color}`}>
                          {config.label}
                        </span>
                        <span className="text-slate-400 text-xs flex items-center gap-1">
                          <Clock size={12} />
                          {formatDate(scan.created_at)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Clear History Button */}
            <button
              onClick={handleClearHistory}
              className="w-full mt-6 py-3 px-4 rounded-xl border-2 border-slate-200 text-slate-500 font-medium flex items-center justify-center gap-2 hover:border-red-300 hover:text-red-500 transition"
            >
              <Trash2 size={18} />
              Clear History
            </button>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
