import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Save,
  FileText,
  GraduationCap,
  Users,
  BookOpen,
} from "lucide-react";

import type { ProjectDetails } from "./MyProjects";

interface CreateReportProps {
  onBack: () => void;
  onSave: (project: ProjectDetails) => void;
  project?: ProjectDetails | null;
}

type ProjectFormDetails = Omit<ProjectDetails, "id" | "updatedAt">;

const initialDetails: ProjectFormDetails = {
  projectTitle: "",
  studentName: "",
  rollNumbers: "",
  collegeName: "",
  universityName: "",
  department: "",
  course: "",
  className: "",
  semester: "",
  academicYear: "",
  guideName: "",
  hodName: "",
  examinerNames: "",
  submissionDate: "",
  description: "",
  acknowledgement: "",
  abstract: "",
};

function CreateReport({ onBack, onSave, project }: CreateReportProps) {
  const [details, setDetails] = useState<ProjectFormDetails>(initialDetails);

  const [message, setMessage] = useState("");

  useEffect(() => {
    if (project) {
      setDetails({
        ...initialDetails,
        ...project,
      });
    } else {
      setDetails({ ...initialDetails });
    }

    setMessage("");
  }, [project]);

  const handleChange = (field: keyof ProjectFormDetails, value: string) => {
    setDetails((previous) => ({
      ...previous,
      [field]: value,
    }));

    setMessage("");
  };

  const handleSave = () => {
    if (!details.projectTitle.trim()) {
      setMessage("Please enter your project title.");
      return;
    }

    if (!details.studentName.trim()) {
      setMessage("Please enter at least one student name.");
      return;
    }

    const savedProject: ProjectDetails = {
      ...details,
      id: project?.id || crypto.randomUUID(),
      updatedAt: new Date().toISOString(),
    };

    onSave(savedProject);
  };

  return (
    <div className="create-report-page">
      {/* Page Heading */}
      <div className="welcome">
        <div>
          <span className="eyebrow">REMO REPORT WORKSPACE</span>

          <h1>{project ? "Edit Project Details" : "Create New Report"}</h1>

          <p>
            Enter your project information. REMO will use these details to
            prepare your academic report.
          </p>
        </div>

        <button type="button" className="secondary-btn" onClick={onBack}>
          <ArrowLeft size={17} />
          Back
        </button>
      </div>

      {/* 1. Project Information */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>1. Project Information</h3>
            <p>Basic details about your project and educational institution.</p>
          </div>

          <FileText size={22} />
        </div>

        <div className="project-form">
          <label className="full-width">
            Project Title *
            <input
              value={details.projectTitle}
              onChange={(e) => handleChange("projectTitle", e.target.value)}
              placeholder="Enter your project title"
              required
            />
          </label>

          <label>
            Academic Year
            <input
              value={details.academicYear}
              onChange={(e) => handleChange("academicYear", e.target.value)}
              placeholder="e.g. 2026-27"
            />
          </label>

          <label>
            Submission Date
            <input
              type="date"
              value={details.submissionDate}
              onChange={(e) => handleChange("submissionDate", e.target.value)}
            />
          </label>

          <label>
            College Name
            <input
              value={details.collegeName}
              onChange={(e) => handleChange("collegeName", e.target.value)}
              placeholder="Enter college name"
            />
          </label>

          <label>
            University Name
            <input
              value={details.universityName}
              onChange={(e) => handleChange("universityName", e.target.value)}
              placeholder="Enter university name"
            />
          </label>

          <label>
            Department
            <input
              value={details.department}
              onChange={(e) => handleChange("department", e.target.value)}
              placeholder="Enter department"
            />
          </label>

          <label>
            Course
            <input
              value={details.course}
              onChange={(e) => handleChange("course", e.target.value)}
              placeholder="e.g. B.Com Computer Applications"
            />
          </label>

          <label>
            Class
            <input
              value={details.className}
              onChange={(e) => handleChange("className", e.target.value)}
              placeholder="Enter class"
            />
          </label>

          <label>
            Semester
            <input
              value={details.semester}
              onChange={(e) => handleChange("semester", e.target.value)}
              placeholder="Enter semester"
            />
          </label>
        </div>
      </section>

      {/* 2. Student Details */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>2. Student Details</h3>
            <p>Add the students who are submitting this project.</p>
          </div>

          <Users size={22} />
        </div>

        <div className="project-form">
          <label>
            Student Name(s) *
            <textarea
              value={details.studentName}
              onChange={(e) => handleChange("studentName", e.target.value)}
              placeholder={"Enter student names\nOne student per line"}
              rows={4}
              required
            />
          </label>

          <label>
            Roll Number(s)
            <textarea
              value={details.rollNumbers}
              onChange={(e) => handleChange("rollNumbers", e.target.value)}
              placeholder={"Enter roll numbers\nOne roll number per line"}
              rows={4}
            />
          </label>
        </div>
      </section>

      {/* 3. Guide and Certificate Details */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>3. Guide & Certificate Details</h3>
            <p>Details used to prepare your project certificate.</p>
          </div>

          <GraduationCap size={22} />
        </div>

        <div className="project-form">
          <label>
            Project Guide Name
            <input
              value={details.guideName}
              onChange={(e) => handleChange("guideName", e.target.value)}
              placeholder="Enter project guide name"
            />
          </label>

          <label>
            HOD / Coordinator Name
            <input
              value={details.hodName}
              onChange={(e) => handleChange("hodName", e.target.value)}
              placeholder="Enter HOD or coordinator name"
            />
          </label>

          <label className="full-width">
            Examiner Name(s)
            <textarea
              value={details.examinerNames}
              onChange={(e) => handleChange("examinerNames", e.target.value)}
              placeholder="Enter examiner names"
              rows={3}
            />
          </label>
        </div>
      </section>

      {/* 4. Opening Report Content */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>4. Opening Report Content</h3>
            <p>
              Add the initial content for your report. You can edit the
              remaining chapters in the Report Editor.
            </p>
          </div>

          <BookOpen size={22} />
        </div>

        <div className="project-form">
          <label className="full-width">
            Project Overview
            <textarea
              value={details.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Briefly explain what your project is about..."
              rows={4}
            />
          </label>

          <label className="full-width">
            Acknowledgement
            <textarea
              value={details.acknowledgement}
              onChange={(e) => handleChange("acknowledgement", e.target.value)}
              placeholder="Enter your acknowledgement..."
              rows={5}
            />
          </label>

          <label className="full-width">
            Abstract
            <textarea
              value={details.abstract}
              onChange={(e) => handleChange("abstract", e.target.value)}
              placeholder="Summarize your project, its purpose and its main objectives..."
              rows={5}
            />
          </label>
        </div>
      </section>

      {/* Save Actions */}
      <section className="panel">
        <div className="form-actions">
          <button type="button" className="primary-btn" onClick={handleSave}>
            <Save size={17} />
            {project ? "Update Project" : "Save Project"}
          </button>

          {message && (
            <p role="alert" className="form-error">
              {message}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default CreateReport;
