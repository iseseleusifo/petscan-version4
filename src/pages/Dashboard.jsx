import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { getPets, setActivePet, getScanHistory } from "../lib/api";
import {
  Dog,
  Cat,
  Scan,
  ChevronRight,
  Settings,
  CheckCircle,
  AlertTriangle,
  ShieldX,
  Lightbulb,
} from "lucide-react";
import BottomNav from "../components/BottomNav";
import { PetChip } from "../components/ui";

export default function Dashboard() {
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [recentScans, setRecentScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState("Good day");
  const [userName, setUserName] = useState("");

  // Tips that rotate
  const tips = [
    { text: "Dogs should never eat chocolate, grapes, or xylitol", pet: "dog" },
    { text: "Onions and garlic are toxic to both dogs and cats", pet: "all" },
    { text: "Cats are obligate carnivores and need meat-based diets", pet: "cat" },
    { text: "Always check treats for artificial sweeteners", pet: "all" },
    { text: "Macadamia nuts are toxic to dogs but safe for cats", pet: "dog" },
  ];

  useEffect(() => {
    // Set greeting based on time
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 18) setGreeting("Good afternoon");
    else setGreeting("Good evening");

    // Get user name from metadata or fallback to email
    async function loadUserData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Try to get name from user metadata first
        const displayName = user.user_metadata?.name || 
                           user.user_metadata?.display_name ||
                           user.email?.split("@")[0];
        if (displayName) {
          // Capitalize first letter
          setUserName(displayName.charAt(0).toUpperCase() + displayName.slice(1));
        }
      }
    }
    loadUserData();
  }, []);

  useEffect(() => {
    async function loadData() {
      try {
        // Load pets
        const petsData = await getPets();
        const petsArray = Array.isArray(petsData) ? petsData : petsData?.data || [];

        // Ensure one pet is active
        if (petsArray.length > 0 && !petsArray.some((p) => p.is_active)) {
          await setActivePet(petsArray[0].id);
          petsArray[0].is_active = true;
        }
        setPets(petsArray);

        // Load recent scans
        const scansData = await getScanHistory();
        setRecentScans((scansData || []).slice(0, 3)); // Only show 3 most recent
      } catch (err) {
        console.error("Failed to load data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const activePet = pets.find((p) => p.is_active);

  async function handleSetActive(petId) {
    try {
      await setActivePet(petId);
      setPets(pets.map((p) => ({ ...p, is_active: p.id === petId })));
    } catch (err) {
      console.error("Failed to set active pet:", err);
    }
  }

  // Get relevant tip based on active pet
  const relevantTip = tips.find(
    (t) => t.pet === "all" || t.pet === activePet?.species
  ) || tips[0];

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
      <div className="bg-emerald-900 px-6 pt-10 pb-8">
        <div className="max-w-lg mx-auto">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-emerald-300 text-sm">{greeting}</p>
              <h1 className="text-3xl font-bold text-white">{userName || "Pet Parent"}</h1>
            </div>
            <button
              onClick={() => navigate("/settings")}
              className="p-2 hover:bg-emerald-800 rounded-lg transition"
            >
              <Settings className="text-emerald-300" size={24} />
            </button>
          </div>

          {/* Pet Selector Chips */}
          {pets.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-6 px-6 scrollbar-hide">
              {pets.map((pet) => (
                <PetChip
                  key={pet.id}
                  name={pet.name}
                  icon={pet.species === "dog" ? <Dog size={18} /> : <Cat size={18} />}
                  active={pet.is_active}
                  onClick={() => handleSetActive(pet.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-6 -mt-4">
        {/* Primary Scan Action */}
        <button
          onClick={() => activePet && navigate("/scan")}
          disabled={!activePet}
          className={`w-full rounded-2xl p-6 mb-6 flex items-center gap-4 transition transform hover:scale-[1.02] active:scale-[0.98] shadow-lg ${
            activePet
              ? "bg-amber-400 hover:bg-amber-300"
              : "bg-slate-300 cursor-not-allowed"
          }`}
        >
          <div className="bg-white/40 p-3 rounded-xl flex-shrink-0">
            <Scan size={28} className={activePet ? "text-slate-900" : "text-slate-500"} />
          </div>
          <div className="flex-1 text-left">
            <p className={`font-semibold text-lg ${activePet ? "text-slate-900" : "text-slate-500"}`}>
              {activePet ? "Scan a Product" : "Add a pet to scan"}
            </p>
            <p className={`text-sm ${activePet ? "text-slate-700" : "text-slate-400"}`}>
              {activePet ? `Check if it's safe for ${activePet.name}` : "Create a pet profile first"}
            </p>
          </div>
          <ChevronRight size={24} className={activePet ? "text-slate-900" : "text-slate-400"} />
        </button>

        {/* Quick Tip */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <div className="bg-amber-100 p-2 rounded-lg flex-shrink-0">
              <Lightbulb size={18} className="text-amber-600" />
            </div>
            <div>
              <p className="font-medium text-slate-900 mb-1">Quick Tip</p>
              <p className="text-sm text-slate-600">{relevantTip.text}</p>
            </div>
          </div>
        </div>

        {/* Recent Scans */}
        {activePet && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                Recent Scans · {activePet.name}
              </h2>
              {recentScans.length > 0 && (
                <button
                  onClick={() => navigate("/history")}
                  className="text-sm text-amber-600 font-medium hover:text-amber-700 transition"
                >
                  See all
                </button>
              )}
            </div>

            {recentScans.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-center">
                <p className="text-slate-500 text-sm">No scans yet</p>
                <p className="text-slate-400 text-xs mt-1">Scanned products will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentScans.map((scan) => (
                  <ScanRow
                    key={scan.id}
                    label={scan.product_name || "Unknown Product"}
                    status={scan.verdict}
                    petName={activePet.name}
                    onClick={() => navigate("/scan-result", {
                      state: {
                        product: { name: scan.product_name, image: scan.product_image },
                        evaluation: { overall: scan.verdict, results: [] },
                        ingredientsRaw: scan.ingredients,
                      }
                    })}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* No pets state */}
        {pets.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Dog size={32} className="text-amber-600" />
            </div>
            <h3 className="text-slate-900 font-bold text-lg mb-2">Add your first pet</h3>
            <p className="text-slate-500 text-sm mb-4">
              Create a pet profile to start scanning products
            </p>
            <button
              onClick={() => navigate("/onboarding")}
              className="bg-amber-400 hover:bg-amber-300 text-slate-900 font-semibold py-3 px-6 rounded-xl transition"
            >
              Add Pet
            </button>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

function ScanRow({ label, status, petName, onClick }) {
  const statusConfig = {
    SAFE: { icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
    CAUTION: { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-50" },
    AVOID: { icon: ShieldX, color: "text-red-500", bg: "bg-red-50" },
  };

  const config = statusConfig[status] || statusConfig.SAFE;
  const Icon = config.icon;

  return (
    <button
      onClick={onClick}
      className="w-full bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between hover:bg-slate-50 transition text-left"
    >
      <div className="flex-1 min-w-0">
        <p className="font-medium text-slate-900 truncate">{label}</p>
        <p className="text-xs text-slate-500">Result for {petName}</p>
      </div>
      <div className={`p-2 rounded-full ${config.bg}`}>
        <Icon size={20} className={config.color} />
      </div>
    </button>
  );
}
