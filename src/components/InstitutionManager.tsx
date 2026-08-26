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
  const [form, setForm]   = useState<Institution>({ ...institution });
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveInstitution(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const Field = ({ label, fieldKey, opts }: {
    label: string;
    fieldKey: keyof Institution;
    opts?: { type?: string; placeholder?: string; icon?: React.ReactNode; span?: boolean };
  }) => (
    <div className={opts?.span ? "sm:col-span-2" : ""}>
      <label className="block mb-1.5 text-xs font-semibold flex items-center gap-1.5" style={{ color: "rgb(var(--fg-muted))" }}>
        {opts?.icon}{label}
      </label>
      <input
        type={opts?.type ?? "text"}
        value={form[fieldKey] as string}
        onChange={e => setForm({ ...form, [fieldKey]: e.target.value })}
        className="input-base"
        placeholder={opts?.placeholder}
      />
    </div>
  );

  return (
    <div className="space-y-4 animate-slideUp">
      <div className="glass-card rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
            <Building2 className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold" style={{ color: "rgb(var(--fg))" }}>Institution Profile</h2>
            <p className="text-xs mt-0.5" style={{ color: "rgb(var(--fg-muted))" }}>Customize branding shown on generated marksheets.</p>
          </div>
        </div>
        {saved && (
          <div className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold animate-fadeIn"
            style={{ borderColor: "rgba(16,185,129,0.25)", background: "rgba(16,185,129,0.08)", color: "#059669" }}>
            <CheckCircle2 className="h-3.5 w-3.5" />Saved
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="glass-card rounded-xl p-6">
          {/* Logo Preview & File Upload */}
          <div className="mb-6 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4" style={{ background: "rgb(var(--bg-page))", border: "1px solid rgb(var(--border))" }}>
            <div className="flex items-center gap-4 min-w-0">
              <div className="h-16 w-16 rounded-xl border flex items-center justify-center overflow-hidden flex-shrink-0" style={{ borderColor: "rgb(var(--border))", background: "rgb(var(--bg-input))" }}>
                {form.logoUrl
                  ? <img src={form.logoUrl} alt="Logo" className="h-full w-full object-contain" />
                  : <Building2 className="h-8 w-8" style={{ color: "rgb(var(--fg-subtle))" }} />
                }
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate" style={{ color: "rgb(var(--fg))" }}>{form.name || "Institution Name"}</p>
                <p className="text-xs mt-0.5 italic truncate" style={{ color: "rgb(var(--fg-muted))" }}>{form.motto || "Motto / Tagline"}</p>
                <p className="text-[10px] mt-1 truncate" style={{ color: "rgb(var(--fg-subtle))" }}>{form.address || "Address"}</p>
              </div>
            </div>

            {/* Direct File Upload Button */}
            <label className="btn-primary cursor-pointer text-xs py-2 px-3 flex-shrink-0">
              <Globe className="h-3.5 w-3.5" />
              Upload Logo File
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (ev) => setForm({ ...form, logoUrl: ev.target?.result as string });
                  reader.readAsDataURL(file);
                }}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <Field label="Institution Name"       fieldKey="name" />
            <Field label="Institution Code / Reg" fieldKey="code" opts={{ placeholder: "e.g. AIA-2026" }} />
            <Field label="Tagline / Motto"        fieldKey="motto" opts={{ span: true, placeholder: "e.g. Excellence Through Knowledge" }} />
            <Field label="Logo Image URL / Base64" fieldKey="logoUrl" opts={{ type: "text", span: true, placeholder: "https://... or uploaded image base64", icon: <Globe className="h-3 w-3" /> }} />
            <Field label="Full Address"           fieldKey="address" opts={{ span: true, placeholder: "Street, City, State, ZIP" }} />
            <Field label="Phone Number"           fieldKey="phone" opts={{ placeholder: "+1 (555) 000-0000", icon: <Phone className="h-3 w-3" /> }} />
            <Field label="Email Address"          fieldKey="email" opts={{ type: "email", placeholder: "admin@school.edu", icon: <Mail className="h-3 w-3" /> }} />
            <Field label="Website URL"            fieldKey="website" opts={{ type: "url", placeholder: "https://...", icon: <Globe className="h-3 w-3" /> }} />
            <Field label="Principal / Head Name"  fieldKey="principalName" opts={{ icon: <User2 className="h-3 w-3" /> }} />
            <Field label="Authorized Signatory"   fieldKey="authorizedSignatory" opts={{ placeholder: "e.g. Controller of Examinations", icon: <Stamp className="h-3 w-3" /> }} />
          </div>

          <div className="flex justify-end mt-6 pt-4 border-t" style={{ borderColor: "rgb(var(--border))" }}>
            <button type="submit" className="btn-primary">
              <Save className="h-3.5 w-3.5" />Save Institution Profile
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
