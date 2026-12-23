import { FolderKanban, Plus, Pencil, Trash2, FileText } from "lucide-react";

export interface ProjectDetails {
  id: string;
  projectTitle: string;
  studentName: string;
  rollNumbers: string;
  collegeName: string;
  universityName: string;
  department: string;
  course: string;
  className: string;
  semester: string;
  academicYear: string;
  guideName: string;
  hodName: string;
  examinerNames: string;
  submissionDate: string;
  description: string;
  acknowledgement: string;
  abstract: string;
  updatedAt: string;
}

interface MyProjectsProps {
  projects: ProjectDetails[];
  onCreateNew: () => void;
  onEdit: (project: ProjectDetails) => void;
  onDelete: (id: string) => void;
  onGenerateReport: (project: ProjectDetails) => void;
}

function MyProjects({
  projects,
  onCreateNew,
  onEdit,
  onDelete,
  onGenerateReport,
}: MyProjectsProps) {
  const handleDelete = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?",
    );

    if (confirmed) {
      onDelete(id);
    }
  };

  return (
    <div className="my-projects-page">
      <div className="welcome">
        <div>
          <span className="eyebrow">PROJECT WORKSPACE</span>
          <h1>My Projects</h1>
          <p>Manage all your academic projects in one place.</p>
        </div>

        <button className="primary-btn" onClick={onCreateNew}>
          <Plus size={18} />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <section className="panel empty-state">
          <FolderKanban size={42} />
          <h2>No projects yet</h2>
          <p>Create your first academic project to get started.</p>

          <button className="primary-btn" onClick={onCreateNew}>
            <Plus size={18} />
            Create First Project
          </button>
        </section>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <section className="panel project-card" key={project.id}>
              <div className="project-card-top">
                <div className="start-icon">
                  <FileText size={24} />
                </div>

                <span className="eyebrow">
                  {project.academicYear || "Academic Project"}
                </span>
              </div>

              <h2>{project.projectTitle || "Untitled Project"}</h2>

              <p>{project.course || "Course not specified"}</p>

              <div className="project-meta">
                <span>{project.studentName}</span>
                <span>{project.collegeName}</span>
              </div>

              <div className="project-actions">
                <button
                  className="primary-btn"
                  onClick={() => onGenerateReport(project)}
                >
                  <FileText size={16} />
                  Generate Report
                </button>

                <button
                  className="secondary-btn"
                  onClick={() => onEdit(project)}
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  className="secondary-btn delete-btn"
                  onClick={() => handleDelete(project.id)}
                  aria-label={`Delete ${project.projectTitle}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyProjects;
