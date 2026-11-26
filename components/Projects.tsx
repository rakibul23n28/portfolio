"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, CalendarDays } from "lucide-react";
import visibleProjects from "@/data/projects.json";

type Project = {
  image: string;
  category: string;
  title: string;
  description: string;
  date: string;
  readMoreUrl: string;
  languages?: string[];
};

type DatedProject = Project & {
  timestamp: number;
  year: number;
  month: number;
};

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const datedProjects: DatedProject[] = visibleProjects.map((project: Project) => {
  const timestamp = new Date(project.date).getTime();
  const date = new Date(timestamp);

  return {
    ...project,
    timestamp,
    year: date.getFullYear(),
    month: date.getMonth(),
  };
});

const availableYears = [...new Set(datedProjects.map((project) => project.year))]
  .filter(Number.isFinite)
  .sort((first, second) => second - first);

export default function Projects() {
  const [selectedYear, setSelectedYear] = useState(availableYears[0]);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const yearProjects = useMemo(
    () =>
      datedProjects
        .filter((project) => project.year === selectedYear)
        .sort((first, second) => second.timestamp - first.timestamp),
    [selectedYear],
  );

  const monthCounts = useMemo(
    () =>
      yearProjects.reduce<Record<number, number>>((counts, project) => {
        counts[project.month] = (counts[project.month] ?? 0) + 1;
        return counts;
      }, {}),
    [yearProjects],
  );

  const filteredProjects = yearProjects.filter(
    (project) => selectedMonth === null || project.month === selectedMonth,
  );

  const selectYear = (year: number) => {
    setSelectedYear(year);
    setSelectedMonth(null);
  };

  return (
    <section className="py-20 sm:py-24" id="projects">
      <div className="mb-10 flex flex-col gap-3 sm:mb-12">
        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[var(--muted)]">
          Selected work · A living archive
        </span>
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <h2 className="text-[clamp(2.5rem,5vw,4.5rem)] leading-none tracking-[-0.06em] text-[var(--text)]">
            Projects, over time.
          </h2>
          <p className="max-w-sm text-sm leading-6 text-[var(--muted)]">
            Pick a year, trace the months, and explore what was made along the
            way.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--card)] p-4 shadow-[0_24px_80px_var(--shadow)] sm:p-7">
        <div className="flex flex-col gap-4 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            <CalendarDays className="h-4 w-4 text-[var(--accent)]" />
            Choose a year
          </div>
          <div
            aria-label="Filter projects by year"
            className="flex max-w-full gap-2 overflow-x-auto pb-1"
            role="group"
          >
            {availableYears.map((year) => {
              const count = datedProjects.filter(
                (project) => project.year === year,
              ).length;
              const isSelected = selectedYear === year;

              return (
                <button
                  key={year}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => selectYear(year)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 font-[var(--font-mono)] text-xs transition-all duration-300 ${
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_6px_24px_color-mix(in_srgb,var(--accent)_28%,transparent)]"
                      : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--text)]"
                  }`}
                >
                  {year}
                  <span className={isSelected ? "opacity-75" : "opacity-60"}>
                    {String(count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="py-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              {selectedYear} · Month by month
            </span>
            <span className="font-[var(--font-mono)] text-[10px] text-[var(--muted)]">
              {filteredProjects.length}{" "}
              {filteredProjects.length === 1 ? "project" : "projects"}
            </span>
          </div>
          <div
            aria-label="Filter projects by month"
            className="flex gap-2 overflow-x-auto pb-2"
            role="group"
          >
            <button
              type="button"
              aria-pressed={selectedMonth === null}
              onClick={() => setSelectedMonth(null)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors ${
                selectedMonth === null
                  ? "bg-[var(--surface-hi)] text-[var(--text)]"
                  : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
              }`}
            >
              All months
            </button>
            {monthNames.map((month, index) => {
              const count = monthCounts[index] ?? 0;
              if (!count) return null;

              const isSelected = selectedMonth === index;
              return (
                <button
                  key={month}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedMonth(index)}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors ${
                    isSelected
                      ? "bg-[var(--surface-hi)] text-[var(--text)]"
                      : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
                  }`}
                >
                  {month}
                  <span className="font-[var(--font-mono)] text-[9px] opacity-60">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          aria-live="polite"
          className="grid gap-4 pt-2 sm:grid-cols-2 xl:grid-cols-3"
          key={`${selectedYear}-${selectedMonth ?? "all"}`}
        >
          {filteredProjects.map((project, index) => (
            <article
              key={`${project.title}-${project.timestamp}`}
              className="project-card group flex min-w-0 flex-col overflow-hidden rounded-[1.4rem] border border-[var(--line)] bg-[var(--surface)]"
              style={{ animationDelay: `${index * 75}ms` }}
            >
              <a
                href={project.readMoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${project.title}`}
                className="relative block aspect-[1.65] overflow-hidden bg-[var(--surface-hi)]"
              >
                <Image
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  src={project.image}
                  alt={project.title}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-black/55 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.16em] text-white backdrop-blur-md">
                  {project.category}
                </span>
                <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-900 shadow-lg transition-transform duration-300 group-hover:rotate-[-45deg]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-3 flex items-center gap-2 font-[var(--font-mono)] text-[9px] uppercase tracking-[0.12em] text-[var(--muted)]">
                  <span>{project.date}</span>
                  <span aria-hidden="true" className="h-px flex-1 bg-[var(--line)]" />
                </div>
                <h3 className="text-xl font-semibold leading-tight tracking-[-0.04em] text-[var(--text)] transition-colors duration-200 group-hover:text-[var(--accent)]">
                  {project.title}
                </h3>
                <p className="mt-3 line-clamp-4 text-sm leading-6 text-[var(--muted)]">
                  {project.description}
                </p>

                {project.languages && project.languages.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.languages.slice(0, 5).map((language) => (
                      <span
                        key={`${project.title}-${language}`}
                        className="rounded-full border border-[var(--line)] bg-[var(--surface-hi)] px-2.5 py-1 text-[8px] uppercase tracking-[0.1em] text-[var(--muted)]"
                      >
                        {language}
                      </span>
                    ))}
                    {project.languages.length > 5 && (
                      <span className="rounded-full border border-[var(--line)] px-2.5 py-1 text-[8px] text-[var(--muted)]">
                        +{project.languages.length - 5}
                      </span>
                    )}
                  </div>
                )}

                <a
                  href={project.readMoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-fit items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)] transition-colors hover:text-[var(--text)]"
                >
                  Explore project <ArrowDownRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
