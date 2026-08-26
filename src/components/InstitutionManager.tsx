"use client";

import React, { useState } from "react";
import { Institution } from "@/types/marksheet";
import { Save, Building2, CheckCircle2, Globe, Phone, Mail, User2, Stamp } from "lucide-react";

interface InstitutionManagerProps {
  institution: Institution;
  onSaveInstitution: (inst: Institution) => void;
}

export const InstitutionManager: React.FC<InstitutionManagerProps> = ({
  institution, onSaveInstitution,
}) => {
  const [form, setForm]     = useState<Institution>({ ...institution });
  const [saved, setSaved]   = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveInstitution(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const field = (label: string, key: keyof Institution, opts?: {
    type?: string; placeholder?: string; icon?: React.ReactNode; span?: boolean;
  }) => (
    <div className={opts?.span ? "sm:col-span-2" : ""}>
      <label className="block mb-1.5 text-xs font-semibold text-slate-400 flex items-center gap-1.5">
        {opts?.icon}
        {label}
      </label>
      <input
        type={opts?.type ?? "text"}
        value={form[key] as string}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="input-base"
        placeholder={opts?.placeholder}
      />
    </div>
  );

  return (
    <div className="space-y-4 animate-slideUp">
      <div className="glass-card rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center">
            <Building2 className="h-4 w-4 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Institution Profile</h2>
            <p className="text-xs text-slate-500 mt-0.5">Customize branding shown on generated marksheets.</p>
          </div>
        </div>
        {saved && (
          <div className="flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400 animate-fadeIn">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Saved
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="glass-card rounded-xl p-6">
          {/* Logo Preview */}
          <div className="mb-6 flex items-center gap-4 p-4 rounded-xl bg-slate-900/60 border border-white/[0.06]">
            <div className="h-16 w-16 rounded-xl border border-white/10 bg-slate-800 flex items-center justify-center overflow-hidden flex-shrink-0">
              {form.logoUrl ? (
                <img src={form.logoUrl} alt="Logo" className="h-full w-full object-contain" />
              ) : (
                <Building2 className="h-8 w-8 text-slate-600" />
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-white">{form.name || "Institution Name"}</p>
              <p className="text-xs text-slate-500 mt-0.5 italic">{form.motto || "Motto / Tagline"}</p>
              <p className="text-[10px] text-slate-600 mt-1">{form.address || "Address"}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {field("Institution Name", "name", { span: false })}
            {field("Institution Code / Reg", "code", { placeholder: "e.g. AIA-2026" })}
            {field("Tagline / Motto", "motto", { span: true, placeholder: "e.g. Excellence Through Knowledge" })}
            {field("Logo Image URL", "logoUrl", { type: "url", span: true, placeholder: "https://...", icon: <Globe className="h-3 w-3" /> })}
            {field("Full Address", "address", { span: true, placeholder: "Street, City, State, ZIP" })}
            {field("Phone Number", "phone", { placeholder: "+1 (555) 000-0000", icon: <Phone className="h-3 w-3" /> })}
            {field("Email Address", "email", { type: "email", placeholder: "admin@school.edu", icon: <Mail className="h-3 w-3" /> })}
            {field("Website URL", "website", { type: "url", placeholder: "https://...", icon: <Globe className="h-3 w-3" /> })}
            {field("Principal / Head Name", "principalName", { icon: <User2 className="h-3 w-3" /> })}
            {field("Authorized Signatory Label", "authorizedSignatory", { placeholder: "e.g. Controller of Examinations", icon: <Stamp className="h-3 w-3" /> })}
          </div>

          <div className="flex justify-end mt-6 pt-4 border-t border-white/[0.06]">
            <button type="submit" className="btn-primary">
              <Save className="h-3.5 w-3.5" />
              Save Institution Profile
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
