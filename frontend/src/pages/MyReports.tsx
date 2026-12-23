import { useMemo, useState } from "react";
import {
  FileText,
  Search,
  FolderOpen,
  Clock,
  ArrowRight,
  FilePlus2,
} from "lucide-react";

import type { ProjectDetails } from "./MyProjects";
import "./MyReports.css";

interface MyReportsProps {
  projects: ProjectDetails[];
  reportContents: Record<string, string>;
  onOpenReport: (project: ProjectDetails) => void;
}

function MyReports({ projects, reportContents, onOpenReport }: MyReportsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredReports = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.collegeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.course.toLowerCase().includes(searchTerm.toLowerCase());

      const isEdited = Boolean(reportContents[project.id]);

      const matchesFilter =
        filter === "All" ||
        (filter === "Edited" && isEdited) ||
        (filter === "Not edited" && !isEdited);

      return matchesSearch && matchesFilter;
    });
  }, [projects, reportContents, searchTerm, filter]);

  const editedCount = projects.filter((project) =>
    Boolean(reportContents[project.id]),
  ).length;

  const formatDate = (date: string) => {
    if (!date) return "Recently created";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="my-reports-page">
      {/* PAGE HEADER */}

      <div className="my-reports-header">
        <div>
          <span className="eyebrow">YOUR WORKSPACE</span>
          <h1>My Reports</h1>
          <p>View and continue editing your academic reports.</p>
        </div>
      </div>

      {/* REPORT STATISTICS */}

      <div className="reports-stats">
        <div className="report-stat-card">
          <div className="report-stat-icon blue">
            <FileText size={21} />
          </div>

          <div>
            <h3>{projects.length}</h3>
            <p>Total Reports</p>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon green">
            <FilePlus2 size={21} />
          </div>

          <div>
            <h3>{editedCount}</h3>
            <p>Edited Reports</p>
          </div>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon orange">
            <Clock size={21} />
          </div>

          <div>
            <h3>{projects.length - editedCount}</h3>
            <p>Not Edited</p>
          </div>
        </div>
      </div>

      {/* REPORT LIST */}

      <section className="reports-section">
        <div className="reports-section-heading">
          <div>
            <h2>Your Reports</h2>
            <p>All reports created from your saved projects.</p>
          </div>

          <span className="reports-count">
            {filteredReports.length} Reports
          </span>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="reports-controls">
          <div className="reports-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by project title, college or course..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="reports-filter"
          >
            <option value="All">All Reports</option>
            <option value="Edited">Edited</option>
            <option value="Not edited">Not Edited</option>
          </select>
        </div>

        {/* REPORT CARDS */}

        {filteredReports.length > 0 ? (
          <div className="reports-grid">
            {filteredReports.map((project) => {
              const isEdited = Boolean(reportContents[project.id]);

              return (
                <article className="report-card" key={project.id}>
                  <div className="report-card-top">
                    <div className="report-file-icon">
                      <FileText size={24} />
                    </div>

                    <span
                      className={`report-status ${
                        isEdited ? "status-edited" : "status-draft"
                      }`}
                    >
                      {isEdited ? "Edited" : "Not Edited"}
                    </span>
                  </div>

                  <div className="report-card-content">
                    <h3>{project.projectTitle}</h3>

                    <p className="report-college">
                      {project.collegeName || "College not specified"}
                    </p>

                    <div className="report-details">
                      <span>
                        <FolderOpen size={15} />
                        {project.course || "Course not specified"}
                      </span>

                      <span>
                        <Clock size={15} />
                        {formatDate(project.updatedAt)}
                      </span>
                    </div>
                  </div>

                  <div className="report-card-footer">
                    <span>
                      {project.academicYear || "Academic year not specified"}
                    </span>

                    <button
                      className="open-report-btn"
                      onClick={() => onOpenReport(project)}
                    >
                      Open Report
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="reports-empty">
            <div className="reports-empty-icon">
              <FileText size={32} />
            </div>

            <h3>
              {projects.length === 0 ? "No reports yet" : "No matching reports"}
            </h3>

            <p>
              {projects.length === 0
                ? "Create your first project to start building an academic report."
                : "Try changing your search or filter to find your reports."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default MyReports;
