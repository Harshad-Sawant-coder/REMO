import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  FileText,
  Layers,
  FolderKanban,
  Save,
  RotateCcw,
} from "lucide-react";

import "./Settings.css";

export interface ReportPreferences {
  fontFamily: string;
  fontSize: string;
  pageSize: string;
}

interface SettingsProps {
  preferences: ReportPreferences;
  onSave: (preferences: ReportPreferences) => void;
  templateId: string;
  projectCount: number;
  editedReportCount: number;
  onOpenTemplates: () => void;
}

const DEFAULT_PREFERENCES: ReportPreferences = {
  fontFamily: "Times New Roman",
  fontSize: "12",
  pageSize: "A4",
};

const templateNames: Record<string, string> = {
  febgrid: "REMO Standard",
  "university-ug": "University UG Format",
  technical: "Technical Report",
  "simple-academic": "Simple Academic",
};

function Settings({
  preferences,
  onSave,
  templateId,
  projectCount,
  editedReportCount,
  onOpenTemplates,
}: SettingsProps) {
  const [form, setForm] = useState<ReportPreferences>(preferences);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(preferences);
  }, [preferences]);

  const handleSave = () => {
    onSave(form);
    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  const handleReset = () => {
    setForm(DEFAULT_PREFERENCES);
    onSave(DEFAULT_PREFERENCES);
    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <span className="eyebrow">WORKSPACE CONFIGURATION</span>
          <h1>Settings</h1>
          <p>Manage your report preferences and REMO workspace.</p>
        </div>

        <div className="settings-heading-icon">
          <SettingsIcon size={25} />
        </div>
      </div>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <FileText size={20} />
          </div>

          <div>
            <h2>Report Preferences</h2>
            <p>Choose the default formatting for your academic reports.</p>
          </div>
        </div>

        <div className="settings-fields">
          <div className="settings-field">
            <label htmlFor="default-font">Default Font</label>

            <select
              id="default-font"
              value={form.fontFamily}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  fontFamily: event.target.value,
                }))
              }
            >
              <option value="Times New Roman">Times New Roman</option>
              <option value="Arial">Arial</option>
              <option value="Georgia">Georgia</option>
              <option value="Calibri">Calibri</option>
            </select>
          </div>

          <div className="settings-field">
            <label htmlFor="default-font-size">Font Size</label>

            <select
              id="default-font-size"
              value={form.fontSize}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  fontSize: event.target.value,
                }))
              }
            >
              <option value="10">10 pt</option>
              <option value="11">11 pt</option>
              <option value="12">12 pt</option>
              <option value="13">13 pt</option>
              <option value="14">14 pt</option>
            </select>
          </div>

          <div className="settings-field">
            <label htmlFor="default-page-size">Page Size</label>

            <select
              id="default-page-size"
              value={form.pageSize}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  pageSize: event.target.value,
                }))
              }
            >
              <option value="A4">A4</option>
              <option value="Letter">Letter</option>
              <option value="Legal">Legal</option>
            </select>
          </div>
        </div>

        <div className="settings-actions">
          <button className="settings-reset-btn" onClick={handleReset}>
            <RotateCcw size={16} />
            Reset Defaults
          </button>

          <button className="settings-save-btn" onClick={handleSave}>
            <Save size={17} />
            {saved ? "Saved Successfully" : "Save Preferences"}
          </button>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <Layers size={20} />
          </div>

          <div>
            <h2>Template Preferences</h2>
            <p>Your currently selected report template.</p>
          </div>
        </div>

        <div className="settings-template-card">
          <div className="settings-template-info">
            <span className="settings-template-label">CURRENT TEMPLATE</span>
            <h3>{templateNames[templateId] || "Custom Template"}</h3>
            <p>
              This template will be used when generating new report content.
            </p>
          </div>

          <button className="settings-outline-btn" onClick={onOpenTemplates}>
            Change Template
          </button>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <FolderKanban size={20} />
          </div>

          <div>
            <h2>Workspace Information</h2>
            <p>A quick overview of your saved work in REMO.</p>
          </div>
        </div>

        <div className="settings-stats">
          <div className="settings-stat-card">
            <span>Saved Projects</span>
            <strong>{projectCount}</strong>
          </div>

          <div className="settings-stat-card">
            <span>Edited Reports</span>
            <strong>{editedReportCount}</strong>
          </div>
        </div>

        <p className="settings-note">
          Your projects and report content are currently saved in this browser's
          local storage.
        </p>
      </section>
    </div>
  );
}

export default Settings;
