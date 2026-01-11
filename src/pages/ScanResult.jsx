import { useLocation, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  ArrowLeft,
  Scan,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import BottomNav from "../components/BottomNav";

const STATUS_CONFIG = {
  SAFE: {
    label: "Safe",
    icon: ShieldCheck,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    headerBg: "bg-emerald-600",
    message: "This product appears safe for your pet!",
  },
  CAUTION: {
    label: "Use Caution",
    icon: ShieldAlert,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    headerBg: "bg-amber-500",
    message: "This product contains ingredients that may need attention.",
  },
  AVOID: {
    label: "Dangerous",
    icon: ShieldX,
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    headerBg: "bg-red-500",
    message: "This product contains ingredients that could be harmful!",
  },
  UNKNOWN: {
    label: "Unknown",
    icon: ShieldAlert,
    color: "text-slate-600",
    bg: "bg-slate-50",
    border: "border-slate-200",
    headerBg: "bg-slate-500",
    message: "Could not determine safety — please check manually.",
  },
};

export default function ScanResult() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [showAllIngredients, setShowAllIngredients] = useState(false);

  if (!state) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-slate-500 mb-4">No scan data available</p>
          <button
            onClick={() => navigate("/scan")}
            className="bg-amber-400 hover:bg-amber-300 text-slate-900 px-6 py-3 rounded-xl font-semibold transition"
          >
            Start Scanning
          </button>
        </div>
      </div>
    );
  }

  const { product, evaluation, ingredientsRaw, pet } = state;
  const config = STATUS_CONFIG[evaluation?.overall] || STATUS_CONFIG.UNKNOWN;
  const Icon = config.icon;

  const avoidItems = evaluation?.results?.filter((r) => r.status === "AVOID") || [];
  const cautionItems = evaluation?.results?.filter((r) => r.status === "CAUTION") || [];
  const safeItems = evaluation?.results?.filter((r) => r.status === "SAFE") || [];

  return (
    <div className="min-h-screen bg-[#faf8f5] pb-24">
      {/* Header with status */}
      <div className={`${config.headerBg} text-white`}>
        <div className="max-w-lg mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigate("/scan")}
              className="p-2 hover:bg-white/20 rounded-lg transition -ml-2"
            >
              <ArrowLeft size={24} />
            </button>
            <span className="text-sm opacity-80">Scan Result</span>
            <div className="w-10" /> {/* Spacer for alignment */}
          </div>

          {/* Safety Badge */}
          <div className="text-center pb-6">
            <div className="inline-flex bg-white/20 rounded-full p-4 mb-4">
              <Icon size={48} />
            </div>
            <h1 className="text-3xl font-bold mb-2">{config.label}</h1>
            <p className="text-white/90">{config.message}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-lg mx-auto px-6 -mt-4">
        {/* Product Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-4 shadow-sm">
          <div className="flex items-start gap-4">
            {product?.image && (
              <img
                src={product.image}
                alt={product.name}
                className="w-16 h-16 rounded-xl object-cover bg-slate-100"
                onError={(e) => (e.target.style.display = "none")}
              />
            )}
            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-slate-900 text-lg">
                {product?.name || "Unknown Product"}
              </h2>
              {product?.brand && (
                <p className="text-slate-500 text-sm">{product.brand}</p>
              )}
              {pet && (
                <p className="text-slate-500 text-xs mt-1">
                  Safety checked for <span className="font-medium">{pet.name}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Dangerous Ingredients */}
        {avoidItems.length > 0 && (
          <div className="bg-white border border-red-200 rounded-2xl mb-4 overflow-hidden">
            <div className="bg-red-50 px-4 py-3 border-b border-red-100">
              <h3 className="font-bold text-red-800 flex items-center gap-2">
                <XCircle size={18} />
                Dangerous ({avoidItems.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {avoidItems.map((item) => (
                <div key={item.ingredient} className="p-4">
                  <p className="font-semibold text-red-800 capitalize">{item.ingredient}</p>
                  <p className="text-slate-600 text-sm mt-1">{item.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Caution Ingredients */}
        {cautionItems.length > 0 && (
          <div className="bg-white border border-amber-200 rounded-2xl mb-4 overflow-hidden">
            <div className="bg-amber-50 px-4 py-3 border-b border-amber-100">
              <h3 className="font-bold text-amber-800 flex items-center gap-2">
                <AlertTriangle size={18} />
                Use Caution ({cautionItems.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {cautionItems.map((item) => (
                <div key={item.ingredient} className="p-4">
                  <p className="font-semibold text-amber-800 capitalize">{item.ingredient}</p>
                  <p className="text-slate-600 text-sm mt-1">{item.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Safe Ingredients (Collapsible) */}
        {safeItems.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl mb-4 overflow-hidden">
            <button
              onClick={() => setShowAllIngredients(!showAllIngredients)}
              className="w-full bg-emerald-50 px-4 py-3 border-b border-emerald-100 flex items-center justify-between"
            >
              <h3 className="font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle size={18} />
                Safe Ingredients ({safeItems.length})
              </h3>
              {showAllIngredients ? (
                <ChevronUp size={20} className="text-emerald-600" />
              ) : (
                <ChevronDown size={20} className="text-emerald-600" />
              )}
            </button>
            {showAllIngredients && (
              <div className="p-4">
                <div className="flex flex-wrap gap-2">
                  {safeItems.map((item) => (
                    <span
                      key={item.ingredient}
                      className="bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-full text-sm capitalize"
                    >
                      {item.ingredient}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Raw Ingredients (Expandable) */}
        {ingredientsRaw && (
          <details className="bg-white border border-slate-200 rounded-2xl mb-6 overflow-hidden">
            <summary className="px-4 py-3 cursor-pointer text-slate-600 font-medium hover:bg-slate-50 transition">
              View all ingredients
            </summary>
            <div className="px-4 pb-4">
              <p className="text-slate-500 text-sm bg-slate-50 p-3 rounded-lg">
                {ingredientsRaw}
              </p>
            </div>
          </details>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={() => navigate("/scan")}
            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold py-4 px-6 rounded-xl transition flex items-center justify-center gap-2"
          >
            <Scan size={20} />
            Scan Another Product
          </button>
          <button
            onClick={() => navigate("/")}
            className="w-full bg-white hover:bg-slate-50 text-slate-700 font-medium py-4 px-6 rounded-xl border border-slate-200 transition"
          >
            Back to Home
          </button>
        </div>

        {/* Disclaimer */}
        <p className="text-center text-slate-400 text-xs mt-6">
          Always consult your veterinarian for medical advice
        </p>
      </main>

      <BottomNav />
    </div>
  );
}
