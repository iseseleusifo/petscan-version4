import { ChevronRight } from "lucide-react";

// Text input with optional leading/trailing icons
export function Input({ 
  icon, 
  trailing, 
  placeholder, 
  type = "text", 
  value, 
  onChange,
  onKeyPress,
  className = ""
}) {
  return (
    <div className="relative">
      {icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </div>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyPress={onKeyPress}
        className={`w-full bg-white border border-slate-200 rounded-xl py-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition ${
          icon ? "pl-12" : "pl-4"
        } ${trailing ? "pr-12" : "pr-4"} ${className}`}
      />
      {trailing && (
        <button 
          type="button"
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
        >
          {trailing}
        </button>
      )}
    </div>
  );
}

// Settings-style card with title, description, and chevron
export function SettingsCard({ title, desc, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-white border border-slate-200 rounded-xl p-4 flex justify-between items-center hover:bg-slate-50 transition text-left"
    >
      <div>
        <p className="font-medium text-slate-900">{title}</p>
        <p className="text-sm text-slate-500">{desc}</p>
      </div>
      <ChevronRight className="text-slate-400 flex-shrink-0" size={20} />
    </button>
  );
}

// Row with icon, title, and value
export function InfoRow({ icon, title, value, onClick }) {
  const Wrapper = onClick ? "button" : "div";
  return (
    <Wrapper
      onClick={onClick}
      className={`w-full bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 ${
        onClick ? "hover:bg-slate-50 transition text-left" : ""
      }`}
    >
      <span className="text-slate-500">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-slate-900">{title}</p>
        <p className="text-sm text-slate-500 truncate">{value}</p>
      </div>
      {onClick && <ChevronRight className="text-slate-400 flex-shrink-0" size={20} />}
    </Wrapper>
  );
}

// Pet row for settings/lists
export function PetRow({ name, type, icon, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full bg-white border rounded-xl p-4 flex items-center gap-4 hover:bg-slate-50 transition text-left ${
        isActive ? "border-amber-400 ring-1 ring-amber-400" : "border-slate-200"
      }`}
    >
      <div className={`p-2.5 rounded-full ${isActive ? "bg-amber-400" : "bg-slate-100"}`}>
        <span className={isActive ? "text-slate-900" : "text-slate-600"}>{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-slate-900">{name}</p>
        <p className="text-sm text-slate-500">{type}</p>
      </div>
      {isActive && (
        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-amber-100 text-amber-700">
          Active
        </span>
      )}
      <ChevronRight className="text-slate-400 flex-shrink-0" size={20} />
    </button>
  );
}

// Horizontal pet selector chip
export function PetChip({ name, icon, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition ${
        active
          ? "bg-amber-50 border-amber-400"
          : "bg-white border-slate-200 hover:border-slate-300"
      }`}
    >
      <span className={`p-2 rounded-full ${active ? "bg-amber-400" : "bg-slate-100"}`}>
        {icon}
      </span>
      <span className={`font-medium ${active ? "text-amber-700" : "text-slate-700"}`}>
        {name}
      </span>
    </button>
  );
}

// Action row (clickable, optionally destructive)
export function ActionRow({ icon, label, danger, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full bg-white border rounded-xl p-4 flex items-center gap-4 transition text-left ${
        danger 
          ? "border-red-200 text-red-600 hover:bg-red-50" 
          : "border-slate-200 text-slate-700 hover:bg-slate-50"
      }`}
    >
      {icon}
      <p className="font-medium">{label}</p>
    </button>
  );
}

// Toggle row for preferences
export function ToggleRow({ icon, title, desc, enabled, onToggle }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-slate-500">{icon}</span>
        <div>
          <p className="font-medium text-slate-900">{title}</p>
          <p className="text-sm text-slate-500">{desc}</p>
        </div>
      </div>
      <button
        onClick={onToggle}
        className={`w-11 h-6 rounded-full transition-colors relative ${
          enabled ? "bg-amber-400" : "bg-slate-200"
        }`}
      >
        <div
          className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
            enabled ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

// Allergy/tag chip
export function Chip({ label, active, onRemove, onClick }) {
  if (onRemove) {
    return (
      <span className="bg-orange-100 text-orange-600 px-3 py-2 rounded-full text-sm font-medium flex items-center gap-2">
        {label}
        <button onClick={onRemove} className="hover:text-orange-800 transition">
          ×
        </button>
      </span>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 rounded-full text-sm font-medium transition ${
        active 
          ? "bg-orange-100 text-orange-600" 
          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      {label}
    </button>
  );
}

// Progress indicator for onboarding
export function Progress({ step, total = 3 }) {
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              step > i ? "bg-amber-400" : "bg-slate-200"
            }`}
          />
        ))}
      </div>
      <p className="text-xs text-slate-500 text-center">Step {step} of {total}</p>
    </div>
  );
}

// Section header with optional back button
export function SectionHeader({ title, onBack }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      {onBack && (
        <button 
          onClick={onBack}
          className="p-2 -ml-2 text-slate-400 hover:text-slate-600 transition"
        >
          <ChevronRight className="rotate-180" size={20} />
        </button>
      )}
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
    </div>
  );
}
