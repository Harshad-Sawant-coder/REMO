import { useEffect, useState } from "react";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import type { UserRole } from "./components/layout/Sidebar";

import UserDashboard from "./components/dashboard/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import { FileText } from "lucide-react";

import LandingPage from "./pages/LandingPage";
import CreateReport from "./pages/CreateReport";
import MyProjects from "./pages/MyProjects";
import MyReports from "./pages/MyReports";
import Templates from "./pages/Templates";
import Settings from "./pages/Settings";


import type { ProjectDetails } from "./pages/MyProjects";
import type { ReportPreferences } from "./pages/Settings";

import { onAuthStateChanged, signOut, getIdTokenResult } from "firebase/auth";
import { auth } from "./firebase";
import AuthPage from "./pages/AuthPage";

import ReportEditor from "./components/editor/ReportEditor";

import UsersPage from "./pages/Users";

import "./index.css";

// =========================================
// TEMPLATE SETTINGS
// =========================================

interface TemplateSettings {
  templateId: string;
  logoData: string | null;
}

const DEFAULT_TEMPLATE_SETTINGS: TemplateSettings = {
  templateId: "febgrid",
  logoData: null,
};

const VALID_TEMPLATE_IDS = [
  "febgrid",
  "university-ug",
  "technical",
  "simple-academic",
];

function loadTemplateSettings(): TemplateSettings {
  try {
    const saved = localStorage.getItem("remo-template-settings");

    if (!saved) {
      return DEFAULT_TEMPLATE_SETTINGS;
    }

    const parsed: unknown = JSON.parse(saved);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("templateId" in parsed) ||
      !("logoData" in parsed)
    ) {
      return DEFAULT_TEMPLATE_SETTINGS;
    }

    const settings = parsed as Record<string, unknown>;

    const templateId =
      typeof settings.templateId === "string" &&
      VALID_TEMPLATE_IDS.includes(settings.templateId)
        ? settings.templateId
        : DEFAULT_TEMPLATE_SETTINGS.templateId;

    const logoData =
      typeof settings.logoData === "string" &&
      settings.logoData.startsWith("data:image/")
        ? settings.logoData
        : null;

    return {
      templateId,
      logoData,
    };
  } catch (error) {
    console.error("Unable to load template settings:", error);
    return DEFAULT_TEMPLATE_SETTINGS;
  }
}

// =========================================
// REPORT PREFERENCES
// =========================================

const DEFAULT_REPORT_PREFERENCES: ReportPreferences = {
  fontFamily: "Times New Roman",
  fontSize: "12",
  pageSize: "A4",
};

function loadReportPreferences(): ReportPreferences {
  try {
    const saved = localStorage.getItem("remo-report-preferences");

    if (!saved) {
      return DEFAULT_REPORT_PREFERENCES;
    }

    const parsed: unknown = JSON.parse(saved);

    if (typeof parsed !== "object" || parsed === null) {
      return DEFAULT_REPORT_PREFERENCES;
    }

    const preferences = parsed as Record<string, unknown>;

    const validFonts = ["Times New Roman", "Arial", "Georgia", "Calibri"];

    const validFontSizes = ["10", "11", "12", "13", "14"];
    const validPageSizes = ["A4", "Letter", "Legal"];

    return {
      fontFamily:
        typeof preferences.fontFamily === "string" &&
        validFonts.includes(preferences.fontFamily)
          ? preferences.fontFamily
          : DEFAULT_REPORT_PREFERENCES.fontFamily,

      fontSize:
        typeof preferences.fontSize === "string" &&
        validFontSizes.includes(preferences.fontSize)
          ? preferences.fontSize
          : DEFAULT_REPORT_PREFERENCES.fontSize,

      pageSize:
        typeof preferences.pageSize === "string" &&
        validPageSizes.includes(preferences.pageSize)
          ? preferences.pageSize
          : DEFAULT_REPORT_PREFERENCES.pageSize,
    };
  } catch (error) {
    console.error("Unable to load report preferences:", error);
    return DEFAULT_REPORT_PREFERENCES;
  }
}

// =========================================
// LOAD PROJECTS
// =========================================

function loadProjects(): ProjectDetails[] {
  try {
    const savedProjects = localStorage.getItem("remo-projects");

    if (savedProjects) {
      const parsed = JSON.parse(savedProjects);

      if (Array.isArray(parsed)) {
        return parsed;
      }
    }

    const oldProject = localStorage.getItem("remo-project-details");

    if (oldProject) {
      const details = JSON.parse(oldProject);

      const migratedProject: ProjectDetails = {
        ...details,
        id: crypto.randomUUID(),
        updatedAt: new Date().toISOString(),
      };

      localStorage.setItem("remo-projects", JSON.stringify([migratedProject]));

      localStorage.removeItem("remo-project-details");

      return [migratedProject];
    }

    return [];
  } catch (error) {
    console.error("Unable to load projects:", error);
    return [];
  }
}

// =========================================
// LOAD SAVED REPORT CONTENT
// =========================================

function loadReportContents(): Record<string, string> {
  try {
    const savedContents = localStorage.getItem("remo-report-contents");

    if (savedContents) {
      const parsed = JSON.parse(savedContents);

      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }
    }

    return {};
  } catch (error) {
    console.error("Unable to load report contents:", error);
    return {};
  }
}

// =========================================
// ESCAPE HTML
// =========================================

function escapeHTML(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// =========================================
// BUILD INITIAL REPORT
// =========================================

function buildReportContent(
  project: ProjectDetails,
  templateSettings: TemplateSettings,
) {
  const field = (label: string, value: string) =>
    value ? `<p><strong>${label}:</strong> ${escapeHTML(value)}</p>` : "";

  const acknowledgement = escapeHTML(
    project.acknowledgement || "Enter your acknowledgement here.",
  ).replace(/\n/g, "<br />");

  const abstract = escapeHTML(
    project.abstract || "Enter your project abstract here.",
  ).replace(/\n/g, "<br />");

  const courseDetails = [project.className, project.course, project.semester]
    .filter(Boolean)
    .join(" ");

  const collegeLogo = templateSettings.logoData
    ? `
      <p style="text-align: center;">
        <img
          src="${escapeHTML(templateSettings.logoData)}"
          alt="College Logo"
          style="width: 110px; height: 110px; object-fit: contain;"
        />
      </p>
    `
    : "";

  return `
    <!-- PAGE 1: COVER PAGE -->

    ${collegeLogo}

    <h2>${escapeHTML(project.collegeName || "College Name")}</h2>

    <p>Department of ${escapeHTML(project.department || "Department")}</p>
    <p>Academic Year ${escapeHTML(project.academicYear || "")}</p>
    <p>Under</p>

    <h2>${escapeHTML(project.universityName || "University Name")}</h2>

    <p>A Project Report On</p>

    <h1>${escapeHTML(project.projectTitle)}</h1>

    <p>Submitted by</p>
    <p>${escapeHTML(project.studentName)}</p>
    <p>Roll Number: ${escapeHTML(project.rollNumbers)}</p>

    <p>from</p>

    <h3>${escapeHTML(courseDetails)}</h3>

    <hr />

    <!-- PAGE 2: CERTIFICATE -->

    <h2>CERTIFICATE</h2>

    <p>
      This is to certify that
      <strong>${escapeHTML(project.studentName)}</strong>
      has completed the project titled
      <strong>${escapeHTML(project.projectTitle)}</strong>
      as part of ${escapeHTML(courseDetails || "the academic course")}
      during the academic year
      ${escapeHTML(project.academicYear)}.
    </p>

    ${field("Project Guide", project.guideName)}
    ${field("HOD / Coordinator", project.hodName)}

    <p><br /><br />__________________________</p>
    <p>Project Guide</p>

    <p><br />__________________________</p>
    <p>HOD / Coordinator</p>

    <p><br />__________________________</p>
    <p>Internal Examiner</p>

    <p><br />__________________________</p>
    <p>External Examiner</p>

    ${field("Submission Date", project.submissionDate)}

    <hr />

    <!-- PAGE 3: ACKNOWLEDGEMENT -->

    <h2>ACKNOWLEDGEMENT</h2>

    <p>${acknowledgement}</p>

    <hr />

    <!-- PAGE 4: ABSTRACT -->

    <h2>ABSTRACT</h2>

    <p>${abstract}</p>

    <hr />

    <!-- PROJECT INFORMATION -->

    <h2>Project Information</h2>

    ${field("College", project.collegeName)}
    ${field("University", project.universityName)}
    ${field("Department", project.department)}
    ${field("Course", project.course)}
    ${field("Class", project.className)}
    ${field("Semester", project.semester)}
    ${field("Academic Year", project.academicYear)}

    <h2>Project Overview</h2>

    <p>${escapeHTML(
      project.description || "Enter your project overview here.",
    )}</p>
  `;
}

// =========================================
// MAIN APP
// =========================================

function App() {
  const [role, setRole] = useState<UserRole>("user");

  // Landing page is now the first screen.
  const [activePage, setActivePage] = useState("Landing Page");
  const [authUser, setAuthUser] = useState(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setSidebarOpen(false);
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to log out. Please try again.");
    }
  };

  // =========================================
  // FIREBASE AUTHENTICATION LISTENER
  // =========================================

  // =========================================
  // FIREBASE AUTHENTICATION + ADMIN ROLE
  // =========================================

  useEffect(() => {
    let isMounted = true;
    let requestId = 0;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const currentRequest = ++requestId;

      console.log(
        "REMO APP: Auth state changed:",
        user?.email || "No user logged in",
      );

      setAuthReady(false);
      setAuthUser(user);

      // No authenticated user
      if (!user) {
        setRole("user");
        setAuthReady(true);
        return;
      }

      try {
        // Force refresh to retrieve the latest Firebase Custom Claims
        const tokenResult = await getIdTokenResult(user, true);

        if (!isMounted || currentRequest !== requestId) return;

        const isAdmin = tokenResult.claims.admin === true;

        setRole(isAdmin ? "admin" : "user");

        console.log("REMO APP: User role loaded:", isAdmin ? "admin" : "user");
      } catch (error) {
        console.error("REMO APP: Unable to load user role:", error);

        if (!isMounted || currentRequest !== requestId) return;

        // Fail safely: default to ordinary user
        setRole("user");
      } finally {
        if (isMounted && currentRequest === requestId) {
          setAuthReady(true);
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // =========================================
  // REDIRECT AFTER LOGIN
  // =========================================

  // =========================================
  // ADMIN PAGE ACCESS CONTROL
  // =========================================

  useEffect(() => {
    const adminOnlyPages = ["Users", "Report Formats"];

    if (role !== "admin" && adminOnlyPages.includes(activePage)) {
      console.log("REMO APP: Unauthorized admin page access blocked");

      setActivePage("Dashboard");
    }
  }, [role, activePage]);

  useEffect(() => {
    if (
      authUser &&
      (activePage === "Sign In" || activePage === "Create Account")
    ) {
      console.log("REMO APP: Redirecting authenticated user to Dashboard");

      setActivePage("Dashboard");
    }
  }, [authUser, activePage]);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [editingProject, setEditingProject] = useState<ProjectDetails | null>(
    null,
  );

  const [selectedProject, setSelectedProject] = useState<ProjectDetails | null>(
    null,
  );

  const [projects, setProjects] = useState<ProjectDetails[]>(loadProjects);

  const [reportContents, setReportContents] =
    useState<Record<string, string>>(loadReportContents);

  const [templateSettings, setTemplateSettings] =
    useState<TemplateSettings>(loadTemplateSettings);

  const [reportPreferences, setReportPreferences] = useState<ReportPreferences>(
    loadReportPreferences,
  );

  // =========================================
  // SAVE PROJECTS
  // =========================================

  useEffect(() => {
    try {
      localStorage.setItem("remo-projects", JSON.stringify(projects));
    } catch (error) {
      console.error("Unable to save projects:", error);
    }
  }, [projects]);

  // =========================================
  // SAVE REPORT CONTENTS
  // =========================================

  useEffect(() => {
    try {
      localStorage.setItem(
        "remo-report-contents",
        JSON.stringify(reportContents),
      );
    } catch (error) {
      console.error("Unable to save report content:", error);
    }
  }, [reportContents]);

  // =========================================
  // SAVE TEMPLATE SETTINGS
  // =========================================

  useEffect(() => {
    try {
      localStorage.setItem(
        "remo-template-settings",
        JSON.stringify(templateSettings),
      );
    } catch (error) {
      console.error("Unable to save template settings:", error);
    }
  }, [templateSettings]);

  // =========================================
  // SAVE REPORT PREFERENCES
  // =========================================

  useEffect(() => {
    try {
      localStorage.setItem(
        "remo-report-preferences",
        JSON.stringify(reportPreferences),
      );
    } catch (error) {
      console.error("Unable to save report preferences:", error);
    }
  }, [reportPreferences]);

  // =========================================
  // SAVE PROJECT
  // =========================================

  const handleSaveProject = (project: ProjectDetails) => {
    setProjects((previous) => {
      const existing = previous.some((item) => item.id === project.id);

      if (existing) {
        return previous.map((item) =>
          item.id === project.id ? project : item,
        );
      }

      return [project, ...previous];
    });

    setActivePage("My Projects");
  };

  // =========================================
  // DELETE PROJECT AND REPORT
  // =========================================

  const handleDeleteProject = (id: string) => {
    setProjects((previous) => previous.filter((project) => project.id !== id));

    setReportContents((previous) => {
      const updated = { ...previous };
      delete updated[id];
      return updated;
    });

    if (selectedProject?.id === id) {
      setSelectedProject(null);
    }
  };

  // =========================================
  // GENERATE REPORT
  // =========================================

  const handleGenerateReport = (project: ProjectDetails) => {
    setSelectedProject(project);
    setActivePage("Generate Report");
  };

  // =========================================
  // USE SELECTED TEMPLATE
  // =========================================

  const handleUseTemplate = (templateId: string, logoData: string | null) => {
    setTemplateSettings({
      templateId,
      logoData,
    });

    setActivePage("Create Report");
  };

  // =========================================
  // DASHBOARDS
  // =========================================

  const editedReportCount = Object.keys(reportContents).filter((id) =>
    Boolean(reportContents[id]),
  ).length;

  const renderUserDashboard = () => (
    <UserDashboard
      onCreateReport={() => setActivePage("Create Report")}
      userName={authUser?.displayName || "Student"}
      userEmail={authUser?.email || "No email available"}
    />
  );

  const renderAdminDashboard = () => (
    <AdminDashboard
      onNavigate={setActivePage}
      projectCount={projects.length}
      reportCount={editedReportCount}
      templateCount={VALID_TEMPLATE_IDS.length}
    />
  );

  // =========================================
  // PAGE ROUTING
  // =========================================

  const renderPage = () => {
    if (activePage === "Dashboard") {
      return role === "admin" ? renderAdminDashboard() : renderUserDashboard();
    }

    // ADMIN USER MANAGEMENT

    if (activePage === "Users" && role === "admin") {
      return <UsersPage />;
    }

    // CREATE REPORT

    if (activePage === "Create Report") {
      return (
        <CreateReport
          onBack={() => setActivePage("Dashboard")}
          onSave={handleSaveProject}
        />
      );
    }

    // TEMPLATES

    if (activePage === "Templates") {
      return <Templates onUseTemplate={handleUseTemplate} />;
    }

    // SETTINGS

    if (activePage === "Settings") {
      return (
        <Settings
          preferences={reportPreferences}
          onSave={setReportPreferences}
          templateId={templateSettings.templateId}
          projectCount={projects.length}
          editedReportCount={editedReportCount}
          onOpenTemplates={() => setActivePage("Templates")}
        />
      );
    }

    // MY PROJECTS

    if (activePage === "My Projects") {
      return (
        <MyProjects
          projects={projects}
          onCreateNew={() => setActivePage("Create Report")}
          onEdit={(project) => {
            setEditingProject(project);
            setActivePage("Edit Project");
          }}
          onDelete={handleDeleteProject}
          onGenerateReport={handleGenerateReport}
        />
      );
    }

    // MY REPORTS

    if (activePage === "My Reports") {
      return (
        <MyReports
          projects={projects}
          reportContents={reportContents}
          onOpenReport={handleGenerateReport}
        />
      );
    }

    // EDIT PROJECT

    if (activePage === "Edit Project") {
      return (
        <CreateReport
          project={editingProject}
          onSave={handleSaveProject}
          onBack={() => setActivePage("My Projects")}
        />
      );
    }

    // GENERATE REPORT

    if (activePage === "Generate Report" && selectedProject) {
      return (
        <div className="report-workspace">
          <div className="welcome">
            <div>
              <span className="eyebrow">REPORT WORKSPACE</span>

              <h1>{selectedProject.projectTitle}</h1>

              <p>Edit your academic report content below.</p>
            </div>

            <button
              className="secondary-btn"
              onClick={() => setActivePage("My Projects")}
            >
              Back to My Projects
            </button>
          </div>

          <ReportEditor
            key={selectedProject.id}
            initialContent={
              reportContents[selectedProject.id] ??
              buildReportContent(selectedProject, templateSettings)
            }
            onChange={(content) => {
              setReportContents((previous) => ({
                ...previous,
                [selectedProject.id]: content,
              }));
            }}
          />
        </div>
      );
    }

    // OTHER PAGES

    return (
      <section className="panel page-placeholder">
        <div className="start-icon">
          <FileText size={26} />
        </div>

        <span className="eyebrow">{role.toUpperCase()} WORKSPACE</span>

        <h2>{activePage}</h2>

        <p>This section will be developed in its own milestone.</p>

        <button
          className="secondary-btn"
          onClick={() => setActivePage("Dashboard")}
        >
          Back to Dashboard
        </button>
      </section>
    );
  };;
  if (!authReady) {
    return (
      <div className="remo-auth-page">
        <div className="remo-auth-card">
          <h2>REMO</h2>
          <p>Preparing your secure workspace...</p>
        </div>
      </div>
    );
  }

  // =========================================
  // PUBLIC LANDING PAGE
  // =========================================

  if (activePage === "Landing Page") {
    return <LandingPage onNavigate={setActivePage} />;
  }

  // =========================================
  // TEMPORARY AUTHENTICATION PLACEHOLDERS
  // =========================================

  if (activePage === "Sign In" || activePage === "Create Account") {
    return (
      <AuthPage
        mode={activePage}
        onBack={() => setActivePage("Landing Page")}
        onSwitch={(page) => setActivePage(page)}
      />
    );
  }
  if (!authUser) {
    return <LandingPage onNavigate={setActivePage} />;
  }

  // =========================================
  // EXISTING APP LAYOUT
  // =========================================

  return (
    <div className="app-shell">
      <Sidebar
        role={role}
        activePage={activePage}
        isOpen={sidebarOpen}
        onNavigate={setActivePage}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-area">
        <Topbar
          activePage={activePage}
          role={role}
          onMenuOpen={() => setSidebarOpen(true)}
          userName={
            authUser?.displayName || authUser?.email?.split("@")[0] || "Student"
          }
          userEmail={authUser?.email || ""}
          onLogout={handleLogout}
        />

        <div className="page-content">
          {renderPage()}

          <footer>© 2026 REMO · Academic Report Creation System</footer>
        </div>
      </main>
    </div>
  );
}


export default App;
