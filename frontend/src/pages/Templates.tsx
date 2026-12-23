import { useRef, useState } from "react";
import {
  BookOpen,
  Check,
  FileText,
  GraduationCap,
  ImagePlus,
  Layers,
  Trash2,
  Upload,
} from "lucide-react";
import type { ChangeEvent } from "react";
import "./Templates.css";

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  source: string;
  sections: string[];
  defaultTemplate?: boolean;
}

interface TemplatesProps {
  onUseTemplate: (templateId: string, logoData: string | null) => void;
}

const templates: Template[] = [
  {
    id: "febgrid",
    name: "REMO Standard",
    description:
      "The default academic report structure based on the uploaded FebGrid reference report.",
    category: "Academic Project",
    source: "Your uploaded FebGrid report",
    defaultTemplate: true,
    sections: [
      "Cover Page",
      "Certificate",
      "Acknowledgement",
      "Abstract",
      "Table of Contents",
      "Project Introduction",
      "Project Analysis",
      "System Design",
      "Implementation",
      "Testing and Validation",
      "Conclusion",
      "References",
    ],
  },
  {
    id: "university-ug",
    name: "University UG Format",
    description:
      "A university-style undergraduate project report with standard academic front matter.",
    category: "University Format",
    source: "UG project report guidelines",
    sections: [
      "Cover Page",
      "Inside Cover Page",
      "Certificate",
      "Acknowledgement",
      "Declaration",
      "Abstract",
      "Table of Contents",
      "List of Figures",
      "List of Tables",
      "Project Chapters",
      "Appendices",
      "References",
    ],
  },
  {
    id: "technical",
    name: "Technical Project Format",
    description:
      "A structured format for engineering, computer science and technical projects.",
    category: "Technical Report",
    source: "VTU project report guidelines",
    sections: [
      "Title Page",
      "Certificate",
      "Abstract",
      "Acknowledgement",
      "Table of Contents",
      "Introduction",
      "System Analysis",
      "System Design",
      "Implementation",
      "Testing",
      "Conclusion",
      "References",
      "Appendices",
    ],
  },
  {
    id: "simple-academic",
    name: "Simple Academic Format",
    description:
      "A clean and straightforward format for general college assignments and projects.",
    category: "General Academic",
    source: "General university report guidelines",
    sections: [
      "Cover Page",
      "Certificate",
      "Acknowledgement",
      "Abstract",
      "Contents",
      "Introduction",
      "Main Chapters",
      "Results and Discussion",
      "Conclusion",
      "References",
    ],
  },
];

function Templates({ onUseTemplate }: TemplatesProps) {
  const [selectedId, setSelectedId] = useState("febgrid");
  const [logoData, setLogoData] = useState<string | null>(null);
  const [logoName, setLogoName] = useState("");
  const [logoError, setLogoError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedTemplate =
    templates.find((template) => template.id === selectedId) ?? templates[0];

  const handleLogoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setLogoError("Please select a PNG, JPG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setLogoError("Logo size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoData(reader.result);
        setLogoName(file.name);
        setLogoError("");
      }
    };

    reader.onerror = () => {
      setLogoError("Unable to read this image. Please try again.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const removeLogo = () => {
    setLogoData(null);
    setLogoName("");
    setLogoError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="templates-page">
      <div className="templates-header">
        <div>
          <span className="templates-eyebrow">REPORT DESIGN</span>
          <h1>Templates</h1>
          <p>
            Choose an academic report format. REMO will organize your project
            content using the selected structure.
          </p>
        </div>
      </div>

      <section className="template-default-banner">
        <div className="template-banner-icon">
          <GraduationCap size={25} />
        </div>

        <div className="template-banner-content">
          <span>DEFAULT TEMPLATE</span>
          <h2>REMO Standard — FebGrid</h2>
          <p>
            Your uploaded FebGrid report is the primary reference for REMO's
            academic report format.
          </p>
        </div>

        <div className="template-default-check">
          <Check size={17} />
          Default
        </div>
      </section>

      <div className="templates-workspace">
        <section className="templates-list-section">
          <div className="templates-section-heading">
            <div>
              <h2>Available Templates</h2>
              <p>Select a template to see its structure.</p>
            </div>
            <span>{templates.length} Templates</span>
          </div>

          <div className="templates-grid">
            {templates.map((template) => {
              const isSelected = selectedId === template.id;

              return (
                <button
                  type="button"
                  key={template.id}
                  className={`template-card ${
                    isSelected ? "template-card-selected" : ""
                  }`}
                  onClick={() => setSelectedId(template.id)}
                >
                  <div className="template-card-top">
                    <div className="template-card-icon">
                      {template.id === "febgrid" ? (
                        <BookOpen size={22} />
                      ) : template.id === "technical" ? (
                        <Layers size={22} />
                      ) : (
                        <FileText size={22} />
                      )}
                    </div>

                    {template.defaultTemplate && (
                      <span className="template-default-label">DEFAULT</span>
                    )}

                    {isSelected && (
                      <span className="template-selected-check">
                        <Check size={15} />
                      </span>
                    )}
                  </div>

                  <div className="template-card-body">
                    <span className="template-category">
                      {template.category}
                    </span>
                    <h3>{template.name}</h3>
                    <p>{template.description}</p>
                  </div>

                  <div className="template-card-bottom">
                    <span>{template.sections.length} sections</span>
                    <span>{isSelected ? "Selected" : "Preview"}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <aside className="template-preview-panel">
          <div className="template-preview-heading">
            <div>
              <span>LIVE PREVIEW</span>
              <h2>{selectedTemplate.name}</h2>
            </div>
          </div>

          <div className="template-paper-wrap">
            <div className="template-paper">
              <div className="template-paper-logo">
                {logoData ? (
                  <img src={logoData} alt="Selected college logo" />
                ) : (
                  <div className="template-logo-placeholder">
                    <GraduationCap size={27} />
                    <span>COLLEGE LOGO</span>
                  </div>
                )}
              </div>

              <p className="template-paper-college">
                COLLEGE / INSTITUTION NAME
              </p>
              <p className="template-paper-department">DEPARTMENT NAME</p>

              <div className="template-paper-rule" />

              <p className="template-paper-small">A PROJECT REPORT ON</p>

              <h3>PROJECT TITLE</h3>

              <p className="template-paper-small">
                Submitted in partial fulfilment of the requirements of the
                academic programme
              </p>

              <p className="template-paper-student">STUDENT NAME</p>

              <p className="template-paper-small">Under the guidance of</p>

              <p className="template-paper-guide">PROJECT GUIDE NAME</p>

              <div className="template-paper-footer">
                ACADEMIC YEAR 2026–2027
              </div>
            </div>
          </div>

          <div className="template-logo-controls">
            <div>
              <h3>College Logo</h3>
              <p>Customize the logo shown on your report cover.</p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={handleLogoUpload}
            />

            {logoData ? (
              <div className="template-logo-actions">
                <span className="template-logo-filename">{logoName}</span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={15} />
                  Replace
                </button>
                <button
                  type="button"
                  className="template-remove-logo"
                  onClick={removeLogo}
                  aria-label="Remove college logo"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="template-upload-logo"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={17} />
                Upload College Logo
              </button>
            )}

            {logoError && <p className="template-logo-error">{logoError}</p>}

            <span className="template-logo-hint">
              PNG, JPG or WEBP · Maximum 5 MB
            </span>
          </div>

          <div className="template-structure">
            <div className="template-structure-heading">
              <div>
                <h3>Report Structure</h3>
                <p>Sections included in this template</p>
              </div>
              <span>{selectedTemplate.sections.length}</span>
            </div>

            <ol>
              {selectedTemplate.sections.map((section, index) => (
                <li key={`${selectedTemplate.id}-${section}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {section}
                </li>
              ))}
            </ol>
          </div>

          <button
            type="button"
            className="use-template-button"
            onClick={() => onUseTemplate(selectedId, logoData)}
          >
            Use This Template
            <span>→</span>
          </button>

          <p className="template-source">
            Reference: {selectedTemplate.source}
          </p>
        </aside>
      </div>
    </div>
  );
}

export default Templates;
