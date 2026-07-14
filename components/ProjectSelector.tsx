"use client";

import { useState, useEffect, useRef } from "react";
import { Building2, ChevronDown, MapPin } from "lucide-react";

interface Project {
  id: number;
  name: string;
  client: string;
  location: string;
}

interface ProjectSelectorProps {
  activeProjectId?: number | null;
  onSelect: (project: Project | null) => void;
}

export default function ProjectSelector({ activeProjectId, onSelect }: ProjectSelectorProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (activeProjectId && projects.length > 0) {
      const found = projects.find((p) => p.id === activeProjectId) || null;
      setActiveProject(found);
    }
  }, [activeProjectId, projects]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function fetchProjects() {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.data) {
        setProjects(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch projects:", err);
    }
  }

  function handleSelect(project: Project) {
    setActiveProject(project);
    onSelect(project);
    setIsOpen(false);
  }

  function handleClearFilter() {
    setActiveProject(null);
    onSelect(null);
    setIsOpen(false);
  }

  return (
    <div ref={dropdownRef} className="relative">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="relative cursor-pointer flex items-center justify-between glass-sm border border-[var(--glass-border)] rounded-xl px-4 py-3 hover:bg-white/[0.04] btn-premium"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Building2 className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
          <span className="text-sm font-bold text-[var(--text-primary)] truncate">
            {activeProject ? activeProject.name : "Pilih Proyek"}
          </span>
        </div>
        <ChevronDown className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </div>

      {isOpen && (
        <div className="absolute bottom-full left-0 right-0 mb-2 glass border border-[var(--glass-border)] rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in-50 slide-in-from-bottom-2 duration-150">
          <div className="p-2 max-h-64 overflow-y-auto">
            <button
              onClick={handleClearFilter}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                !activeProject
                  ? "bg-white/[0.04] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:bg-white/[0.04] hover:text-[var(--text-primary)]"
              }`}
            >
              <Building2 className="h-4 w-4 shrink-0" />
              <span>Semua Proyek</span>
            </button>
            <div className="h-px bg-[var(--glass-border)] my-1"></div>
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => handleSelect(project)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  activeProject?.id === project.id
                    ? "bg-[var(--accent-primary)]/30 text-[var(--text-primary)] border border-[var(--accent-primary)]/30"
                    : "text-[var(--text-muted)] hover:bg-white/[0.04] hover:text-[var(--text-primary)]"
                }`}
              >
                <Building2 className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                <div className="text-left min-w-0">
                  <div className="font-bold truncate">{project.name}</div>
                  {project.location && (
                    <div className="text-[10px] text-[var(--text-muted)] font-medium flex items-center gap-1 mt-0.5">
                      <MapPin className="h-2.5 w-2.5" />
                      <span className="truncate">{project.location}</span>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
