import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { addPet, getPets } from "../lib/api";
import {
  PawPrint,
  Scan,
  Shield,
  Heart,
  ChevronRight,
  ChevronLeft,
  Dog,
  Cat,
  Check,
  Plus,
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
} from "lucide-react";
import { Input, Progress, Chip } from "../components/ui";

export default function Onboarding() {
  const navigate = useNavigate();
  const [screen, setScreen] = useState("welcome"); // welcome, login, signup, pet-type, pet-details, allergies, complete
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Auth state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Pet state
  const [petType, setPetType] = useState(null); // 'dog' or 'cat'
  const [petName, setPetName] = useState("");
  const [petBreed, setPetBreed] = useState("");
  const [petAge, setPetAge] = useState("");
  const [petWeight, setPetWeight] = useState("");
  const [allergies, setAllergies] = useState([]);
  const [allergyInput, setAllergyInput] = useState("");

  const commonAllergies = ["Chicken", "Beef", "Wheat", "Corn", "Soy", "Dairy", "Eggs", "Fish"];

  // Check if user is already logged in
  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        try {
          const pets = await getPets();
          if (pets && pets.length > 0) {
            navigate("/");
          } else {
            setScreen("pet-type");
          }
        } catch {
          setScreen("pet-type");
        }
      }
    }
    checkUser();
  }, [navigate]);

  const handleLogin = async () => {
    if (!email || !password) {
      setAuthError("Please fill in all fields");
      return;
    }
    setLoading(true);
    setAuthError("");

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      setLoading(false);
      return;
    }

    // Check if user has pets
    try {
      const pets = await getPets();
      if (pets && pets.length > 0) {
        navigate("/");
      } else {
        setScreen("pet-type");
      }
    } catch {
      setScreen("pet-type");
    }
    setLoading(false);
  };

  const handleSignup = async () => {
    if (!name || !email || !password) {
      setAuthError("Please fill in all fields");
      return;
    }
    if (password.length < 6) {
      setAuthError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    setAuthError("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name,
          display_name: name,
        },
      },
    });

    if (error) {
      setAuthError(error.message);
      setLoading(false);
      return;
    }

    setScreen("pet-type");
    setLoading(false);
  };

  const handleSavePet = async () => {
    if (!petName) return;
    setLoading(true);

    try {
      await addPet({
        name: petName,
        species: petType,
        breed: petBreed || null,
        age: petAge ? parseInt(petAge) : null,
        weight_kg: petWeight ? parseFloat(petWeight) : null,
        allergies: allergies.length > 0 ? allergies.join(",") : null,
      });
      setScreen("complete");
    } catch (error) {
      console.error("Failed to save pet:", error);
      alert("Failed to save pet. Please try again.");
    }
    setLoading(false);
  };

  const addAllergy = (allergy) => {
    if (allergy && !allergies.includes(allergy)) {
      setAllergies([...allergies, allergy]);
    }
  };

  const removeAllergy = (allergy) => {
    setAllergies(allergies.filter((a) => a !== allergy));
  };

  // ============ WELCOME SCREEN ============
  if (screen === "welcome") {
    return (
      <div className="min-h-screen flex flex-col justify-center px-6 py-12 bg-gradient-to-b from-emerald-900 to-emerald-950 text-white">
        <div className="max-w-lg mx-auto w-full text-center space-y-8">
          {/* Logo */}
          <div className="flex justify-center">
            <div className="bg-amber-400 rounded-3xl p-6 shadow-2xl">
              <PawPrint size={64} className="text-emerald-900" />
            </div>
          </div>

          <div>
            <h1 className="text-4xl font-bold">PetScan</h1>
            <p className="text-emerald-200 text-lg mt-2">Keep your furry friends safe</p>
          </div>

          {/* Features */}
          <div className="bg-emerald-800/50 rounded-2xl p-6 space-y-4 text-left backdrop-blur">
            <Feature icon={<Scan size={24} />} title="Scan Any Product" desc="Instant barcode scanning" />
            <Feature icon={<Shield size={24} />} title="Check Safety" desc="Warnings tailored to your pet" />
            <Feature icon={<Heart size={24} />} title="Personalised Results" desc="Based on age, breed, allergies" />
          </div>

          <button
            onClick={() => setScreen("signup")}
            className="w-full bg-amber-400 hover:bg-amber-300 text-emerald-900 font-bold py-4 rounded-xl flex justify-center items-center gap-2 transition shadow-lg"
          >
            Get Started <ChevronRight size={20} />
          </button>

          <p className="text-sm text-emerald-300">
            Already have an account?{" "}
            <button onClick={() => setScreen("login")} className="text-amber-400 font-semibold hover:underline">
              Sign in
            </button>
          </p>
        </div>
      </div>
    );
  }

  // ============ LOGIN SCREEN ============
  if (screen === "login") {
    return (
      <div className="min-h-screen flex flex-col justify-center px-6 py-12 bg-[#faf8f5]">
        <div className="max-w-lg mx-auto w-full space-y-6">
          <button
            onClick={() => setScreen("welcome")}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition"
          >
            <ChevronLeft size={20} /> Back
          </button>

          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-slate-900">Welcome back</h2>
            <p className="text-slate-600">Sign in to continue</p>
          </div>

          {authError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
              {authError}
            </div>
          )}

          <Input
            icon={<Mail size={20} />}
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            icon={<Lock size={20} />}
            placeholder="Password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            trailing={
              <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            }
            onKeyPress={(e) => e.key === "Enter" && handleLogin()}
          />

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold py-4 rounded-xl transition disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <p className="text-center text-slate-500 text-sm">
            No account yet?{" "}
            <button onClick={() => setScreen("signup")} className="text-amber-600 font-semibold hover:underline">
              Create one
            </button>
          </p>
        </div>
      </div>
    );
  }

  // ============ SIGNUP SCREEN ============
  if (screen === "signup") {
    return (
      <div className="min-h-screen flex flex-col justify-center px-6 py-12 bg-[#faf8f5]">
        <div className="max-w-lg mx-auto w-full space-y-6">
          <button
            onClick={() => setScreen("welcome")}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition"
          >
            <ChevronLeft size={20} /> Back
          </button>

          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-slate-900">Create account</h2>
            <p className="text-slate-600">Get started with PetScan</p>
          </div>

          {authError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
              {authError}
            </div>
          )}

          <Input
            icon={<User size={20} />}
            placeholder="Your name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Input
            icon={<Mail size={20} />}
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            icon={<Lock size={20} />}
            placeholder="Password (min 6 characters)"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            trailing={
              <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            }
            onKeyPress={(e) => e.key === "Enter" && handleSignup()}
          />

          <button
            onClick={handleSignup}
            disabled={loading}
            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold py-4 rounded-xl transition disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <p className="text-center text-slate-500 text-sm">
            Already have an account?{" "}
            <button onClick={() => setScreen("login")} className="text-amber-600 font-semibold hover:underline">
              Sign in
            </button>
          </p>
        </div>
      </div>
    );
  }

  // ============ PET TYPE SELECTION ============
  if (screen === "pet-type") {
    return (
      <div className="min-h-screen flex flex-col justify-center px-6 py-12 bg-[#faf8f5]">
        <div className="max-w-lg mx-auto w-full space-y-8">
          <Progress step={1} total={3} />

          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-slate-900">What kind of pet do you have?</h2>
            <p className="text-slate-600">This helps personalise safety results</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <PetTypeCard
              label="Dog"
              icon={<Dog size={40} />}
              active={petType === "dog"}
              onClick={() => setPetType("dog")}
            />
            <PetTypeCard
              label="Cat"
              icon={<Cat size={40} />}
              active={petType === "cat"}
              onClick={() => setPetType("cat")}
            />
          </div>

          <button
            onClick={() => setScreen("pet-details")}
            disabled={!petType}
            className={`w-full font-bold py-4 rounded-xl flex justify-center items-center gap-2 transition ${
              petType
                ? "bg-amber-400 hover:bg-amber-300 text-slate-900"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
          >
            Continue <ChevronRight size={20} />
          </button>
        </div>
      </div>
    );
  }

  // ============ PET DETAILS ============
  if (screen === "pet-details") {
    return (
      <div className="min-h-screen flex flex-col justify-center px-6 py-12 bg-[#faf8f5]">
        <div className="max-w-lg mx-auto w-full space-y-6">
          <button
            onClick={() => setScreen("pet-type")}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition"
          >
            <ChevronLeft size={20} /> Back
          </button>

          <Progress step={2} total={3} />

          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-slate-900">
              Tell us about your {petType}
            </h2>
            <p className="text-slate-600">Used for accurate safety guidance</p>
          </div>

          <Input
            placeholder="Name"
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
          />

          <Input
            placeholder="Breed (optional)"
            value={petBreed}
            onChange={(e) => setPetBreed(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              placeholder="Age (years)"
              type="number"
              value={petAge}
              onChange={(e) => setPetAge(e.target.value)}
            />
            <Input
              placeholder="Weight (kg)"
              type="number"
              value={petWeight}
              onChange={(e) => setPetWeight(e.target.value)}
            />
          </div>

          <button
            onClick={() => setScreen("allergies")}
            disabled={!petName}
            className={`w-full font-bold py-4 rounded-xl flex justify-center items-center gap-2 transition ${
              petName
                ? "bg-amber-400 hover:bg-amber-300 text-slate-900"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
          >
            Continue <ChevronRight size={20} />
          </button>
        </div>
      </div>
    );
  }

  // ============ ALLERGIES ============
  if (screen === "allergies") {
    return (
      <div className="min-h-screen flex flex-col justify-center px-6 py-12 bg-[#faf8f5]">
        <div className="max-w-lg mx-auto w-full space-y-6">
          <button
            onClick={() => setScreen("pet-details")}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition"
          >
            <ChevronLeft size={20} /> Back
          </button>

          <Progress step={3} total={3} />

          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-slate-900">Any allergies?</h2>
            <p className="text-slate-600">We'll flag these when scanning products</p>
          </div>

          {/* Selected allergies */}
          {allergies.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {allergies.map((allergy) => (
                <Chip key={allergy} label={allergy} onRemove={() => removeAllergy(allergy)} />
              ))}
            </div>
          )}

          {/* Common allergies */}
          <div>
            <p className="text-sm text-slate-500 mb-3">Common allergies</p>
            <div className="flex flex-wrap gap-2">
              {commonAllergies.map((allergy) => (
                <Chip
                  key={allergy}
                  label={allergy}
                  active={allergies.includes(allergy)}
                  onClick={() => addAllergy(allergy)}
                />
              ))}
            </div>
          </div>

          {/* Custom allergy input */}
          <div className="flex gap-2">
            <Input
              placeholder="Add custom allergy"
              value={allergyInput}
              onChange={(e) => setAllergyInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter" && allergyInput.trim()) {
                  addAllergy(allergyInput.trim());
                  setAllergyInput("");
                }
              }}
              className="flex-1"
            />
            <button
              onClick={() => {
                if (allergyInput.trim()) {
                  addAllergy(allergyInput.trim());
                  setAllergyInput("");
                }
              }}
              className="bg-slate-200 hover:bg-slate-300 px-4 rounded-xl transition"
            >
              <Plus size={20} className="text-slate-600" />
            </button>
          </div>

          <button
            onClick={handleSavePet}
            disabled={loading}
            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold py-4 rounded-xl flex justify-center items-center gap-2 transition disabled:opacity-50"
          >
            {loading ? "Saving..." : "Finish Setup"}
          </button>

          <button
            onClick={handleSavePet}
            className="w-full text-slate-500 text-sm hover:text-slate-700 transition"
          >
            Skip for now
          </button>
        </div>
      </div>
    );
  }

  // ============ COMPLETE ============
  if (screen === "complete") {
    return (
      <div className="min-h-screen flex flex-col justify-center px-6 py-12 bg-white">
        <div className="max-w-lg mx-auto w-full text-center space-y-8">
          <div className="flex justify-center">
            <div className="bg-emerald-500 rounded-full p-6">
              <Check size={64} className="text-white" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-slate-900">You're all set!</h2>
            <p className="text-slate-600">{petName}'s profile is ready</p>
          </div>

          {/* Pet summary card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-left">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-amber-400 rounded-full p-3">
                {petType === "dog" ? (
                  <Dog size={28} className="text-slate-900" />
                ) : (
                  <Cat size={28} className="text-slate-900" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-xl">{petName}</h3>
                <p className="text-slate-500">{petBreed || petType}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-500">Age:</span>
                <span className="text-slate-900 ml-2">{petAge ? `${petAge} years` : "Not specified"}</span>
              </div>
              <div>
                <span className="text-slate-500">Weight:</span>
                <span className="text-slate-900 ml-2">{petWeight ? `${petWeight} kg` : "Not specified"}</span>
              </div>
            </div>
            {allergies.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-200">
                <span className="text-slate-500 text-sm">Allergies:</span>
                <div className="flex flex-wrap gap-1 mt-2">
                  {allergies.map((allergy) => (
                    <span key={allergy} className="bg-orange-100 text-orange-600 px-2 py-1 rounded text-xs">
                      {allergy}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => navigate("/")}
            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold py-4 rounded-xl flex justify-center items-center gap-2 transition shadow-lg"
          >
            <Scan size={20} /> Start Scanning
          </button>

          <button
            onClick={() => {
              setPetType(null);
              setPetName("");
              setPetBreed("");
              setPetAge("");
              setPetWeight("");
              setAllergies([]);
              setScreen("pet-type");
            }}
            className="text-slate-500 text-sm hover:text-slate-700 transition"
          >
            Add another pet
          </button>
        </div>
      </div>
    );
  }

  return null;
}

// ============ HELPER COMPONENTS ============

function Feature({ icon, title, desc }) {
  return (
    <div className="flex gap-4">
      <div className="bg-amber-400/20 p-3 rounded-xl text-amber-400 flex-shrink-0">{icon}</div>
      <div>
        <h3 className="font-bold text-white">{title}</h3>
        <p className="text-sm text-emerald-200">{desc}</p>
      </div>
    </div>
  );
}

function PetTypeCard({ label, icon, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-4 bg-white transition ${
        active ? "border-amber-400 shadow-md" : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className={`rounded-full p-4 transition ${active ? "bg-amber-400" : "bg-slate-100"}`}>
        <span className={active ? "text-slate-900" : "text-slate-500"}>{icon}</span>
      </div>
      <span className={`font-bold ${active ? "text-amber-600" : "text-slate-700"}`}>{label}</span>
      {active && (
        <div className="bg-amber-400 rounded-full p-1">
          <Check size={16} className="text-slate-900" />
        </div>
      )}
    </button>
  );
}
