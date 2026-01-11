import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { getPets, scanProduct } from "../lib/api";
import { useNavigate } from "react-router-dom";
import {
  Scan,
  Camera,
  X,
  Search,
  HelpCircle,
  RotateCcw,
  ArrowLeft,
  Dog,
  Cat,
} from "lucide-react";
import { Input } from "../components/ui";

export default function ScanPage() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [manualBarcode, setManualBarcode] = useState("");
  const [showManual, setShowManual] = useState(false);
  const [scanStatus, setScanStatus] = useState("scanning"); // scanning, processing, error
  const [activePet, setActivePet] = useState(null);
  const [showTips, setShowTips] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadActivePet() {
      try {
        const pets = await getPets();
        const active = pets.find((p) => p.is_active === true);
        if (!active) {
          setError("No active pet found");
          navigate("/");
        } else {
          setActivePet(active);
        }
      } catch {
        navigate("/");
      }
    }
    loadActivePet();
  }, [navigate]);

  async function processBarcode(barcode) {
    if (!barcode || !activePet) return;

    setScanStatus("processing");

    try {
      const result = await scanProduct(barcode.trim(), activePet.id);
      navigate("/scan-result", { state: result });
    } catch (err) {
      console.error("Scan failed:", err);
      setScanStatus("error");
      setError(err.message || "Product not found");
    }
  }

  useEffect(() => {
    if (showManual || !activePet) return;

    const codeReader = new BrowserMultiFormatReader();
    let stream = null;

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((mediaStream) => {
        stream = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();

          codeReader.decodeFromVideoElement(videoRef.current, (result) => {
            if (result && scanStatus === "scanning") {
              stream.getTracks().forEach((track) => track.stop());
              processBarcode(result.getText());
            }
          });
        }
      })
      .catch(() => {
        setShowManual(true);
      });

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [showManual, activePet, scanStatus]);

  const PetIcon = activePet?.species === "dog" ? Dog : Cat;

  // ============ MANUAL ENTRY SCREEN ============
  if (showManual) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex flex-col">
        <div className="flex-1 flex flex-col justify-center px-6 py-12">
          <div className="max-w-lg mx-auto w-full space-y-6">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition"
            >
              <ArrowLeft size={20} /> Back
            </button>

            <div className="text-center">
              <div className="inline-flex bg-amber-400 rounded-2xl p-4 mb-4">
                <Search size={32} className="text-slate-900" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">Enter Barcode</h1>
              {activePet && (
                <div className="flex items-center justify-center gap-2 text-slate-600">
                  <span>Checking safety for</span>
                  <span className="bg-amber-100 px-2 py-1 rounded-lg font-medium text-amber-700 flex items-center gap-1">
                    <PetIcon size={14} /> {activePet.name}
                  </span>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
                {error}
              </div>
            )}

            <Input
              placeholder="Enter barcode number"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && processBarcode(manualBarcode)}
            />

            <button
              onClick={() => processBarcode(manualBarcode)}
              disabled={!manualBarcode.trim() || scanStatus === "processing"}
              className={`w-full font-bold py-4 rounded-xl transition flex items-center justify-center gap-2 ${
                !manualBarcode.trim() || scanStatus === "processing"
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-amber-400 hover:bg-amber-300 text-slate-900"
              }`}
            >
              {scanStatus === "processing" ? "Checking..." : "Check Product"}
            </button>

            <button
              onClick={() => {
                setShowManual(false);
                setScanStatus("scanning");
                setError(null);
              }}
              className="w-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium py-4 rounded-xl transition flex items-center justify-center gap-2"
            >
              <Camera size={20} />
              Use Camera Instead
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============ CAMERA SCANNER SCREEN ============
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 text-white px-4 py-4 relative z-20 border-b border-slate-800">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="p-2 hover:bg-slate-800 rounded-lg transition"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="text-center">
            <h1 className="font-bold">Scan Product</h1>
            {activePet && (
              <p className="text-slate-400 text-xs flex items-center justify-center gap-1">
                for <PetIcon size={12} /> {activePet.name}
              </p>
            )}
          </div>
          <button
            onClick={() => setShowTips(!showTips)}
            className="p-2 hover:bg-slate-800 rounded-lg transition"
          >
            <HelpCircle size={24} className={showTips ? "text-amber-400" : "text-slate-400"} />
          </button>
        </div>
      </header>

      {/* Tips Panel */}
      {showTips && (
        <div className="bg-slate-800 text-white px-4 py-3 relative z-10">
          <div className="max-w-lg mx-auto">
            <div className="flex items-start justify-between mb-2">
              <p className="text-slate-200 text-sm font-medium">Scanning Tips</p>
              <button onClick={() => setShowTips(false)}>
                <X size={16} className="text-slate-400 hover:text-slate-200" />
              </button>
            </div>
            <ul className="text-slate-300 text-xs space-y-1.5">
              <li className="flex items-center gap-2">
                <span className="bg-amber-400 text-slate-900 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">1</span>
                Position the barcode within the frame
              </li>
              <li className="flex items-center gap-2">
                <span className="bg-amber-400 text-slate-900 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">2</span>
                Hold steady and ensure good lighting
              </li>
              <li className="flex items-center gap-2">
                <span className="bg-amber-400 text-slate-900 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">3</span>
                The scan will happen automatically
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Camera View */}
      <div className="flex-1 relative overflow-hidden">
        {/* Video Element */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          playsInline
          muted
        />

        {/* Dark overlay with cutout */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="absolute top-0 left-0 right-0 h-1/4 bg-black/60" />
          <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-black/60" />
          <div className="absolute top-1/4 left-0 w-8 bottom-1/3 bg-black/60" />
          <div className="absolute top-1/4 right-0 w-8 bottom-1/3 bg-black/60" />
        </div>

        {/* Scanning Frame */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-72 h-44">
            {/* Corner brackets - amber color */}
            <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-amber-400 rounded-tl-lg" />
            <div className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-amber-400 rounded-tr-lg" />
            <div className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-amber-400 rounded-bl-lg" />
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-amber-400 rounded-br-lg" />

            {/* Scanning line animation */}
            {scanStatus === "scanning" && (
              <div
                className="absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent animate-pulse"
                style={{
                  top: "50%",
                  boxShadow: "0 0 12px #fbbf24, 0 0 24px #fbbf24",
                }}
              />
            )}

            {/* Processing state */}
            {scanStatus === "processing" && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-amber-400 rounded-full p-4 animate-pulse">
                  <Scan className="text-slate-900" size={32} />
                </div>
              </div>
            )}

            {/* Error state */}
            {scanStatus === "error" && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-red-500 rounded-full p-4">
                  <X className="text-white" size={32} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status Message */}
        <div className="absolute bottom-1/4 left-0 right-0 text-center pb-4 px-6">
          {scanStatus === "scanning" && (
            <p className="text-white font-medium">Position barcode in frame</p>
          )}
          {scanStatus === "processing" && (
            <p className="text-amber-400 font-medium animate-pulse">Processing barcode...</p>
          )}
          {scanStatus === "error" && (
            <div>
              <p className="text-red-400 font-bold mb-1">{error || "Barcode not recognized"}</p>
              <p className="text-slate-400 text-sm">Try again or enter manually</p>
            </div>
          )}
        </div>

        {/* Reset button */}
        {(scanStatus === "error" || scanStatus === "processing") && (
          <div className="absolute bottom-8 left-0 right-0 flex justify-center">
            <button
              onClick={() => {
                setScanStatus("scanning");
                setError(null);
              }}
              className="bg-slate-800 hover:bg-slate-700 text-white p-4 rounded-full transition"
            >
              <RotateCcw size={24} />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Sheet */}
      <div className="bg-white rounded-t-3xl px-6 pt-4 pb-8 relative z-10">
        <div className="max-w-lg mx-auto">
          <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4" />

          <div className="flex gap-3">
            <button
              onClick={() => setShowManual(true)}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-4 px-4 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <Search size={20} />
              Enter Manually
            </button>
            <button
              onClick={() => navigate("/history")}
              className="flex-1 bg-amber-100 hover:bg-amber-200 text-amber-800 font-medium py-4 px-4 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <Scan size={20} />
              Recent Scans
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
