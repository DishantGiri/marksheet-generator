"use client";

import React, { useState } from "react";
import { GradeRule } from "@/types/marksheet";
import { Plus, Edit2, Trash2, Save, X, ChevronDown } from "lucide-react";

interface GradingManagerProps {
  gradeRules: GradeRule[];
  onSaveRule: (rule: GradeRule) => void;
  onDeleteRule: (id: string) => void;
}

export const GradingManager: React.FC<GradingManagerProps> = ({
  gradeRules, onSaveRule, onDeleteRule,
}) => {
  const [editing, setEditing] = useState<GradeRule | null>(null);
  const [open, setOpen]       = useState(false);

  const openAdd = () => {
    setEditing({
      id: `gr-${Date.now()}`, grade: "", minimumPercentage: 0,
      maximumPercentage: 100, gradePoint: 0, description: "", isPassing: true,
    });
    setOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    onSaveRule(editing);
    setOpen(false);
  };

  const sorted = [...gradeRules].sort((a, b) => b.minimumPercentage - a.minimumPercentage);

  return (
    <div className="space-y-4 animate-slideUp">
      <div className="glass-card rounded-xl p-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white">Grading Scale</h2>
          <p className="text-xs text-slate-500 mt-0.5">Configure letter grades, percentage thresholds and GPA points.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus className="h-3.5 w-3.5" />
          Add Rule
        </button>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Grade</th>
              <th>Percentage Range</th>
              <th className="text-right">GPA Points</th>
              <th>Description</th>
              <th className="text-center">Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((rule) => (
              <tr key={rule.id}>
                <td>
                  <span className="text-base font-black text-white">{rule.grade}</span>
                </td>
                <td>
                  <span className="font-mono text-xs text-slate-400">
                    {rule.minimumPercentage}% &mdash; {rule.maximumPercentage}%
                  </span>
                </td>
                <td className="text-right font-bold text-indigo-400">{rule.gradePoint}</td>
                <td className="text-slate-500">{rule.description}</td>
                <td className="text-center">
                  {rule.isPassing ? (
                    <span className="badge-pass inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase">Pass</span>
                  ) : (
                    <span className="badge-fail inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase">Fail</span>
                  )}
                </td>
                <td>
                  <div className="flex justify-end gap-1">
                    <button onClick={() => { setEditing({ ...rule }); setOpen(true); }} className="btn-icon" data-tooltip="Edit">
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => onDeleteRule(rule.id)} className="btn-icon btn-icon-danger" data-tooltip="Delete">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="glass-card rounded-2xl w-full max-w-md shadow-2xl border border-indigo-500/15 animate-slideUp">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <h3 className="text-sm font-bold text-white">{editing.grade || "New Grade Rule"}</h3>
              <button onClick={() => setOpen(false)} className="btn-icon"><X className="h-4 w-4" /></button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold text-slate-400">Grade Letter <span className="text-indigo-400">*</span></label>
                  <input type="text" value={editing.grade}
                    onChange={(e) => setEditing({ ...editing, grade: e.target.value })}
                    className="input-base font-bold text-center text-base" placeholder="A+" required />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-slate-400">Grade Point</label>
                  <input type="number" step="0.1" min={0} max={4}
                    value={editing.gradePoint}
                    onChange={(e) => setEditing({ ...editing, gradePoint: Number(e.target.value) })}
                    className="input-base" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold text-slate-400">Min Percentage</label>
                  <input type="number" step="0.01" min={0} max={100}
                    value={editing.minimumPercentage}
                    onChange={(e) => setEditing({ ...editing, minimumPercentage: Number(e.target.value) })}
                    className="input-base" />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-slate-400">Max Percentage</label>
                  <input type="number" step="0.01" min={0} max={100}
                    value={editing.maximumPercentage}
                    onChange={(e) => setEditing({ ...editing, maximumPercentage: Number(e.target.value) })}
                    className="input-base" />
                </div>
              </div>
              <div>
                <label className="block mb-1 font-semibold text-slate-400">Description</label>
                <input type="text" value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="input-base" placeholder="e.g. Outstanding / Distinction" />
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={editing.isPassing}
                  onChange={(e) => setEditing({ ...editing, isPassing: e.target.checked })}
                  className="h-4 w-4 rounded accent-indigo-500 cursor-pointer" />
                <span className="font-semibold text-slate-400">Is a passing grade</span>
              </label>
              <div className="flex justify-end gap-2 border-t border-white/[0.06] pt-4">
                <button type="button" onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
                <button type="submit" className="btn-primary"><Save className="h-3.5 w-3.5" />Save Rule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
