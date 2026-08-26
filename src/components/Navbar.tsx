"use client";

import React, { useState } from "react";
import {
  GraduationCap,
  Users,
  BookOpen,
  Award,
  Building2,
  FileSpreadsheet,
  Printer,
  Layers,
  BarChart3,
  Menu,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "students",  label: "Students",  icon: Users },
  { id: "subjects",  label: "Subjects",  icon: BookOpen },
  { id: "grading",   label: "Grading",   icon: Award },
  { id: "institution", label: "Institution", icon: Building2 },
  { id: "importexport", label: "Data",   icon: FileSpreadsheet },
];

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  studentCount: number;
  openBulkPreview: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  studentCount,
  openBulkPreview,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleTabClick = (id: string) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <>
      <header className="navbar no-print sticky top-0 z-40 border-b border-white/[0.06] bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between gap-4">

            {/* Brand */}
            <button
              onClick={() => handleTabClick("dashboard")}
              className="flex items-center gap-2.5 flex-shrink-0 group"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/30 group-hover:shadow-indigo-500/50 transition-shadow">
                <GraduationCap className="h-4 w-4 text-white" />
              </div>
              <div className="leading-none">
                <p className="text-sm font-bold text-white tracking-tight">Marksheet Pro</p>
                <p className="text-[10px] text-slate-500 font-medium mt-px">Grade Management System</p>
              </div>
            </button>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-0.5">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => handleTabClick(id)}
                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150
                      ${active
                        ? "text-white bg-indigo-600/20 border border-indigo-500/30"
                        : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                      }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                    {id === "students" && studentCount > 0 && (
                      <span className="ml-0.5 rounded-full bg-indigo-500/20 px-1.5 py-px text-[9px] font-bold text-indigo-300 border border-indigo-500/20">
                        {studentCount}
                      </span>
                    )}
                    {active && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px w-6 bg-indigo-400 rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={openBulkPreview}
                className="btn-primary hidden sm:flex"
              >
                <Printer className="h-3.5 w-3.5" />
                Preview & Export
              </button>

              {/* Mobile Hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="btn-icon md:hidden"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/[0.06] bg-slate-950/95 px-4 py-3 space-y-1 animate-fadeIn">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => handleTabClick(id)}
                className={`flex w-full items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                  ${activeTab === id
                    ? "bg-indigo-600/20 text-white border border-indigo-500/25"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
            <button
              onClick={() => { openBulkPreview(); setMobileOpen(false); }}
              className="btn-primary w-full justify-center mt-2"
            >
              <Printer className="h-4 w-4" />
              Preview & Export
            </button>
          </div>
        )}
      </header>
    </>
  );
};
