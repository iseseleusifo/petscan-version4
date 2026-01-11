import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { getPets, deletePet } from "../lib/api";
import {
  User,
  Dog,
  Cat,
  Plus,
  ArrowLeft,
  Mail,
  Lock,
  LogOut,
  Bell,
  Shield,
  LifeBuoy,
  FileText,
  ChevronRight,
  Scan,
  Trash2,
} from "lucide-react";
import BottomNav from "../components/BottomNav";
import {
  SettingsCard,
  InfoRow,
  PetRow,
  ActionRow,
  ToggleRow,
  SectionHeader,
} from "../components/ui";

export default function Settings() {
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentSection, setCurrentSection] = useState("main"); // main, account, pets, preferences, support

  // Preferences state (could be persisted to backend later)
  const [safetyAlerts, setSafetyAlerts] = useState(true);
  const [strictMode, setStrictMode] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        setUser(user);

        const petsData = await getPets();
        setPets(Array.isArray(petsData) ? petsData : []);
      } catch (err) {
        console.error("Failed to load data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Get display name from user metadata
  const displayName =
    user?.user_metadata?.name ||
    user?.user_metadata?.display_name ||
    user?.email?.split("@")[0] ||
    "Pet Parent";

  async function handleLogout() {
    if (!confirm("Are you sure you want to sign out?")) return;
    await supabase.auth.signOut();
    navigate("/onboarding");
  }

  async function handleDeletePet(petId, petName) {
    if (!confirm(`Are you sure you want to remove ${petName}?`)) return;

    try {
      await deletePet(petId);
      setPets(pets.filter((p) => p.id !== petId));
    } catch (err) {
      console.error("Failed to delete pet:", err);
      alert("Failed to remove pet");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center">
        <div className="text-slate-500">Loading...</div>
      </div>
    );
  }

  // ============ MAIN SETTINGS VIEW ============
  if (currentSection === "main") {
    return (
      <div className="min-h-screen bg-[#faf8f5] pb-24">
        {/* Header */}
        <header className="bg-emerald-900 text-white px-6 py-6">
          <div className="max-w-lg mx-auto">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate("/")}
                className="p-2 hover:bg-emerald-800 rounded-lg transition -ml-2"
              >
                <ArrowLeft size={24} />
              </button>
              <div className="flex-1">
                <h1 className="text-2xl font-bold">Profile</h1>
              </div>
            </div>

            {/* User info */}
            <div className="flex items-center gap-4 mt-6">
              <div className="w-16 h-16 bg-amber-400 rounded-full flex items-center justify-center">
                <User size={32} className="text-emerald-900" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{displayName}</h2>
                <p className="text-emerald-300 text-sm">
                  {pets.length} pet{pets.length !== 1 ? "s" : ""} registered
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Settings Menu */}
        <main className="max-w-lg mx-auto px-6 py-6">
          <div className="space-y-3">
            <SettingsCard
              title="Account"
              desc="Email, password, sign out"
              onClick={() => setCurrentSection("account")}
            />
            <SettingsCard
              title="Pets"
              desc="Manage pet profiles"
              onClick={() => setCurrentSection("pets")}
            />
            <SettingsCard
              title="Preferences"
              desc="Notifications and safety alerts"
              onClick={() => setCurrentSection("preferences")}
            />
            <SettingsCard
              title="Support"
              desc="Help, contact, legal"
              onClick={() => setCurrentSection("support")}
            />
          </div>

          {/* Version */}
          <p className="text-center text-slate-400 text-xs mt-8">
            PetScan v1.0.0
          </p>
        </main>

        <BottomNav />
      </div>
    );
  }

  // ============ ACCOUNT SECTION ============
  if (currentSection === "account") {
    return (
      <div className="min-h-screen bg-[#faf8f5] pb-24">
        <header className="px-6 pt-6 pb-4">
          <div className="max-w-lg mx-auto">
            <SectionHeader
              title="Account"
              onBack={() => setCurrentSection("main")}
            />
          </div>
        </header>

        <main className="max-w-lg mx-auto px-6">
          <div className="space-y-3">
            <InfoRow
              icon={<Mail size={20} />}
              title="Email"
              value={user?.email || "Not set"}
            />
            <InfoRow
              icon={<Lock size={20} />}
              title="Password"
              value="Change password"
              onClick={() => alert("Password change coming soon")}
            />
          </div>

          <div className="mt-6">
            <ActionRow
              icon={<LogOut size={20} />}
              label="Sign out"
              danger
              onClick={handleLogout}
            />
          </div>
        </main>

        <BottomNav />
      </div>
    );
  }

  // ============ PETS SECTION ============
  if (currentSection === "pets") {
    return (
      <div className="min-h-screen bg-[#faf8f5] pb-24">
        <header className="px-6 pt-6 pb-4">
          <div className="max-w-lg mx-auto">
            <SectionHeader
              title="Pets"
              onBack={() => setCurrentSection("main")}
            />
          </div>
        </header>

        <main className="max-w-lg mx-auto px-6">
          {/* Pet list */}
          {pets.length > 0 ? (
            <div className="space-y-3 mb-6">
              {pets.map((pet) => (
                <div key={pet.id} className="relative">
                  <PetRow
                    name={pet.name}
                    type={pet.breed || (pet.species === "dog" ? "Dog" : "Cat")}
                    icon={
                      pet.species === "dog" ? (
                        <Dog size={20} />
                      ) : (
                        <Cat size={20} />
                      )
                    }
                    isActive={pet.is_active}
                    onClick={() => {
                      // Could navigate to pet detail/edit page
                    }}
                  />
                  {/* Delete button overlay */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePet(pet.id, pet.name);
                    }}
                    className="absolute right-14 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-red-500 transition"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-6 text-center mb-6">
              <p className="text-slate-500">No pets added yet</p>
            </div>
          )}

          {/* Pet actions */}
          <div className="space-y-3 mb-6">
            <ActionRow
              icon={<Scan size={20} />}
              label="View scan history"
              onClick={() => navigate("/history")}
            />
          </div>

          {/* Add pet button */}
          <button
            onClick={() => navigate("/onboarding")}
            className="w-full bg-white border-2 border-dashed border-slate-300 hover:border-amber-400 rounded-xl py-4 flex items-center justify-center gap-2 text-slate-600 hover:text-amber-600 transition"
          >
            <Plus size={20} />
            Add another pet
          </button>
        </main>

        <BottomNav />
      </div>
    );
  }

  // ============ PREFERENCES SECTION ============
  if (currentSection === "preferences") {
    return (
      <div className="min-h-screen bg-[#faf8f5] pb-24">
        <header className="px-6 pt-6 pb-4">
          <div className="max-w-lg mx-auto">
            <SectionHeader
              title="Preferences"
              onBack={() => setCurrentSection("main")}
            />
          </div>
        </header>

        <main className="max-w-lg mx-auto px-6">
          <div className="space-y-3">
            <ToggleRow
              icon={<Bell size={20} />}
              title="Safety alerts"
              desc="Get notified when ingredients are risky"
              enabled={safetyAlerts}
              onToggle={() => setSafetyAlerts(!safetyAlerts)}
            />
            <ToggleRow
              icon={<Shield size={20} />}
              title="Strict mode"
              desc="More conservative safety warnings"
              enabled={strictMode}
              onToggle={() => setStrictMode(!strictMode)}
            />
          </div>

          <p className="text-slate-400 text-xs mt-6 text-center">
            Preferences are saved automatically
          </p>
        </main>

        <BottomNav />
      </div>
    );
  }

  // ============ SUPPORT SECTION ============
  if (currentSection === "support") {
    return (
      <div className="min-h-screen bg-[#faf8f5] pb-24">
        <header className="px-6 pt-6 pb-4">
          <div className="max-w-lg mx-auto">
            <SectionHeader
              title="Support"
              onBack={() => setCurrentSection("main")}
            />
          </div>
        </header>

        <main className="max-w-lg mx-auto px-6">
          <div className="space-y-3">
            <ActionRow
              icon={<LifeBuoy size={20} />}
              label="Help & FAQs"
              onClick={() => alert("Help center coming soon")}
            />
            <ActionRow
              icon={<FileText size={20} />}
              label="Privacy & Terms"
              onClick={() => alert("Legal docs coming soon")}
            />
          </div>

          {/* Contact info */}
          <div className="mt-8 bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-slate-500 text-sm mb-2">Need help?</p>
            <p className="text-slate-900 font-medium">support@petscan.app</p>
          </div>
        </main>

        <BottomNav />
      </div>
    );
  }

  return null;
}
