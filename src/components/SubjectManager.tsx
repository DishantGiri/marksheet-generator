"use client";

import React, { useState } from "react";
import { Subject } from "@/types/marksheet";
import { Plus, Edit2, Trash2, Save, X, AlertCircle } from "lucide-react";

interface SubjectManagerProps {
  subjects: Subject[];
  onSaveSubject: (subject: Subject) => void;
  onDeleteSubject: (id: string) => void;
}

export const SubjectManager: React.FC<SubjectManagerProps> = ({
  subjects, onSaveSubject, onDeleteSubject,
}) => {
  const [editing, setEditing] = useState<Subject | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openAdd = () => {
    setEditing({ id: `sub-${Date.now()}`, name: "", code: `SUB-${subjects.length + 101}`, theoryMaximum: 80, practicalMaximum: 0, internalMaximum: 20, passingMarks: 35, isOptional: false, order: subjects.length + 1 });
    setError(null); setOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim()) { setError("Subject name is required."); return; }
    if (!editing.code.trim()) { setError("Subject code is required."); return; }
    const total = editing.theoryMaximum + editing.practicalMaximum + editing.internalMaximum;
    if (total <= 0) { setError("Total marks must be > 0."); return; }
    if (editing.passingMarks > total) { setError(`Passing marks cannot exceed total maximum (${total}).`); return; }
    onSaveSubject(editing);
    setOpen(false);
  };

  const sorted = [...subjects].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-4 animate-slideUp">
      <div className="glass-card rounded-xl p-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold" style={{ color: "rgb(var(--fg))" }}>Subject Configuration</h2>
          <p className="text-xs mt-0.5" style={{ color: "rgb(var(--fg-muted))" }}>Define subjects, marks structure, and passing thresholds.</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus className="h-3.5 w-3.5" />Add Subject</button>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th className="w-8">#</th><th>Code</th><th>Subject Name</th>
              <th className="text-right">Theory</th><th className="text-right">Practical</th><th className="text-right">Internal</th>
              <th className="text-right">Total Max</th><th className="text-right">Pass Marks</th>
              <th className="text-center">Optional</th><th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((sub) => {
              const total = sub.theoryMaximum + sub.practicalMaximum + sub.internalMaximum;
              return (
                <tr key={sub.id}>
                  <td className="font-mono text-xs" style={{ color: "rgb(var(--fg-muted))" }}>{sub.order}</td>
                  <td>
                    <span className="font-mono text-xs font-bold text-indigo-500 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded px-1.5 py-0.5">
                      {sub.code}
                    </span>
                  </td>
                  <td className="font-semibold" style={{ color: "rgb(var(--fg))" }}>{sub.name}</td>
                  <td className="text-right" style={{ color: "rgb(var(--fg-muted))" }}>{sub.theoryMaximum}</td>
                  <td className="text-right" style={{ color: "rgb(var(--fg-muted))" }}>{sub.practicalMaximum || "—"}</td>
                  <td className="text-right" style={{ color: "rgb(var(--fg-muted))" }}>{sub.internalMaximum || "—"}</td>
                  <td className="text-right font-bold" style={{ color: "rgb(var(--fg))" }}>{total}</td>
                  <td className="text-right font-bold text-emerald-600 dark:text-emerald-400">{sub.passingMarks}</td>
                  <td className="text-center">
                    {sub.isOptional
                      ? <span className="inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/25">Yes</span>
                      : <span style={{ color: "rgb(var(--fg-subtle))" }} className="text-xs">—</span>
                    }
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button onClick={() => { setEditing({ ...sub }); setError(null); setOpen(true); }} className="btn-icon" data-tooltip="Edit"><Edit2 className="h-3.5 w-3.5" /></button>
                      <button onClick={() => onDeleteSubject(sub.id)} className="btn-icon btn-icon-danger" data-tooltip="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {open && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }}>
          <div className="glass-card rounded-2xl w-full max-w-md shadow-2xl animate-slideUp">
            <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "rgb(var(--border))" }}>
              <h3 className="text-sm font-bold" style={{ color: "rgb(var(--fg))" }}>{editing.name || "New Subject"}</h3>
              <button onClick={() => setOpen(false)} className="btn-icon"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              {error && (
                <div className="flex items-center gap-2 rounded-lg border p-3 text-xs font-medium" style={{ borderColor: "rgba(239,68,68,0.25)", background: "rgba(239,68,68,0.08)", color: "#dc2626" }}>
                  <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />{error}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Subject Name *</label>
                  <input type="text" value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} className="input-base" placeholder="e.g. Physics" />
                </div>
                <div>
                  <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Subject Code *</label>
                  <input type="text" value={editing.code} onChange={e => setEditing({ ...editing, code: e.target.value })} className="input-base font-mono" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Theory Max",   key: "theoryMaximum" },
                  { label: "Practical Max", key: "practicalMaximum" },
                  { label: "Internal Max",  key: "internalMaximum" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>{label}</label>
                    <input type="number" min={0}
                      value={(editing as unknown as Record<string, number>)[key]}
                      onChange={e => setEditing({ ...editing, [key]: Number(e.target.value) })}
                      className="input-base text-center" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Passing Marks</label>
                  <input type="number" min={0} value={editing.passingMarks} onChange={e => setEditing({ ...editing, passingMarks: Number(e.target.value) })} className="input-base" />
                </div>
                <div>
                  <label className="block mb-1 font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Display Order</label>
                  <input type="number" min={1} value={editing.order} onChange={e => setEditing({ ...editing, order: Number(e.target.value) })} className="input-base" />
                </div>
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={editing.isOptional} onChange={e => setEditing({ ...editing, isOptional: e.target.checked })} className="h-4 w-4 rounded accent-indigo-500 cursor-pointer" />
                <span className="font-semibold" style={{ color: "rgb(var(--fg-muted))" }}>Mark as optional subject</span>
              </label>
              <div className="flex justify-end gap-2 border-t pt-4" style={{ borderColor: "rgb(var(--border))" }}>
                <button type="button" onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
                <button type="submit" className="btn-primary"><Save className="h-3.5 w-3.5" />Save Subject</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
