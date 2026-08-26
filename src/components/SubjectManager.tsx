"use client";

import React, { useState } from "react";
import { Subject } from "@/types/marksheet";
import { Plus, Edit2, Trash2, Save, X, AlertCircle, ChevronDown, GripVertical } from "lucide-react";

interface SubjectManagerProps {
  subjects: Subject[];
  onSaveSubject: (subject: Subject) => void;
  onDeleteSubject: (id: string) => void;
}

export const SubjectManager: React.FC<SubjectManagerProps> = ({
  subjects, onSaveSubject, onDeleteSubject,
}) => {
  const [editing, setEditing] = useState<Subject | null>(null);
  const [open, setOpen]       = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const openAdd = () => {
    setEditing({
      id: `sub-${Date.now()}`,
      name: "", code: `SUB-${subjects.length + 101}`,
      theoryMaximum: 80, practicalMaximum: 0, internalMaximum: 20,
      passingMarks: 35, isOptional: false, order: subjects.length + 1,
    });
    setError(null);
    setOpen(true);
  };

  const openEdit = (s: Subject) => { setEditing({ ...s }); setError(null); setOpen(true); };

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
          <h2 className="text-sm font-bold text-white">Subject Configuration</h2>
          <p className="text-xs text-slate-500 mt-0.5">Define subjects, marks structure, and passing thresholds.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-3.5 w-3.5" />
          Add Subject
        </button>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th className="w-8">#</th>
              <th>Code</th>
              <th>Subject Name</th>
              <th className="text-right">Theory</th>
              <th className="text-right">Practical</th>
              <th className="text-right">Internal</th>
              <th className="text-right">Total Max</th>
              <th className="text-right">Pass Marks</th>
              <th className="text-center">Optional</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((sub) => {
              const total = sub.theoryMaximum + sub.practicalMaximum + sub.internalMaximum;
              return (
                <tr key={sub.id}>
                  <td className="text-slate-600 text-xs font-mono">{sub.order}</td>
                  <td>
                    <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded px-1.5 py-0.5">
                      {sub.code}
                    </span>
                  </td>
                  <td className="font-semibold text-slate-200">{sub.name}</td>
                  <td className="text-right text-slate-400">{sub.theoryMaximum}</td>
                  <td className="text-right text-slate-400">{sub.practicalMaximum || "—"}</td>
                  <td className="text-right text-slate-400">{sub.internalMaximum || "—"}</td>
                  <td className="text-right font-bold text-slate-300">{total}</td>
                  <td className="text-right">
                    <span className="font-bold text-emerald-400">{sub.passingMarks}</span>
                  </td>
                  <td className="text-center">
                    {sub.isOptional ? (
                      <span className="inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-500/15 text-amber-400 border border-amber-500/25">
                        Yes
                      </span>
                    ) : (
                      <span className="text-slate-700 text-xs">—</span>
                    )}
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(sub)} className="btn-icon" data-tooltip="Edit">
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => onDeleteSubject(sub.id)} className="btn-icon btn-icon-danger" data-tooltip="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {open && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="glass-card rounded-2xl w-full max-w-md shadow-2xl border border-indigo-500/15 animate-slideUp">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <h3 className="text-sm font-bold text-white">{editing.name || "New Subject"}</h3>
              <button onClick={() => setOpen(false)} className="btn-icon"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-500/25 bg-red-500/10 p-3 text-xs font-medium text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold text-slate-400">Subject Name <span className="text-indigo-400">*</span></label>
                  <input type="text" value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="input-base" placeholder="e.g. Physics" />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-slate-400">Subject Code <span className="text-indigo-400">*</span></label>
                  <input type="text" value={editing.code}
                    onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                    className="input-base font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Theory Max", key: "theoryMaximum" },
                  { label: "Practical Max", key: "practicalMaximum" },
                  { label: "Internal Max", key: "internalMaximum" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="block mb-1 font-semibold text-slate-400">{label}</label>
                    <input type="number" min={0}
                      value={(editing as Record<string, number>)[key]}
                      onChange={(e) => setEditing({ ...editing, [key]: Number(e.target.value) })}
                      className="input-base text-center" />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold text-slate-400">Passing Marks</label>
                  <input type="number" min={0} value={editing.passingMarks}
                    onChange={(e) => setEditing({ ...editing, passingMarks: Number(e.target.value) })}
                    className="input-base" />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-slate-400">Display Order</label>
                  <input type="number" min={1} value={editing.order}
                    onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
                    className="input-base" />
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                <input type="checkbox" checked={editing.isOptional}
                  onChange={(e) => setEditing({ ...editing, isOptional: e.target.checked })}
                  className="h-4 w-4 rounded accent-indigo-500 cursor-pointer" />
                <span className="font-semibold text-slate-400 group-hover:text-slate-200 transition-colors">
                  Mark as optional subject
                </span>
              </label>

              <div className="flex justify-end gap-2 border-t border-white/[0.06] pt-4">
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
