"use client";

import React, { useState } from "react";
import {
  GraduationCap, Users, BookOpen, Award,
  Building2, FileSpreadsheet, Printer, Sparkles,
  Menu, X,
} from "lucide-react";
import { ModeToggle } from "@/components/ModeToggle";

const NAV_ITEMS = [
  { id: "standalone",   label: "Quick Creator", icon: Sparkles },
  { id: "students",     label: "Students",      icon: Users },
  { id: "subjects",     label: "Subjects",      icon: BookOpen },
  { id: "grading",      label: "Grading",       icon: Award },
  { id: "institution",  label: "Institution",   icon: Building2 },
  { id: "importexport", label: "Data",          icon: FileSpreadsheet },
];

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  studentCount: number;
  openBulkPreview: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab, setActiveTab, studentCount, openBulkPreview,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleTab = (id: string) => { setActiveTab(id); setMobileOpen(false); };

  return (
    <header className="navbar no-print sticky top-0 z-40 border-b transition-colors duration-200"
      style={{ borderColor: "rgb(var(--border))", background: "rgba(var(--bg-header)/0.85)", backdropFilter: "blur(16px)" }}>
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between gap-4">

          {/* Brand */}
          <button
            onClick={() => handleTab("students")}
            className="flex items-center gap-2.5 flex-shrink-0 group"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/30 group-hover:shadow-indigo-500/50 transition-shadow">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <div className="leading-none">
              <p className="text-sm font-bold tracking-tight" style={{ color: "rgb(var(--fg))" }}>
                Marksheet Pro
              </p>
              <p className="text-[10px] font-medium mt-px" style={{ color: "rgb(var(--fg-muted))" }}>
                Grade Management System
              </p>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-0.5">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => handleTab(id)}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                    active ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-600/15 border border-indigo-200 dark:border-indigo-500/25" : ""
                  }`}
                  style={!active ? { color: "rgb(var(--fg-muted))" } : undefined}
                  onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.color = "rgb(var(--fg))"; }}
                  onMouseLeave={e => { if (!active) (e.currentTarget as HTMLElement).style.color = "rgb(var(--fg-muted))"; }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                  {id === "students" && studentCount > 0 && (
                    <span className="ml-0.5 rounded-full bg-indigo-500/15 px-1.5 py-px text-[9px] font-bold text-indigo-500 dark:text-indigo-400 border border-indigo-500/20">
                      {studentCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <ModeToggle />
            <button onClick={openBulkPreview} className="btn-primary hidden sm:flex">
              <Printer className="h-3.5 w-3.5" />
              Preview & Export
            </button>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="btn-icon md:hidden">
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t animate-fadeIn px-4 py-3 space-y-1"
          style={{ borderColor: "rgb(var(--border))", background: "rgb(var(--bg-card))" }}>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => handleTab(id)}
              className={`flex w-full items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === id
                  ? "bg-indigo-50 dark:bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/25"
                  : ""
              }`}
              style={activeTab !== id ? { color: "rgb(var(--fg-muted))" } : undefined}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
          <button onClick={() => { openBulkPreview(); setMobileOpen(false); }} className="btn-primary w-full justify-center mt-2">
            <Printer className="h-4 w-4" />
            Preview & Export
          </button>
        </div>
      )}
    </header>
  );
};
