import { FileText, Plus } from "lucide-react";

interface GetStartedProps {
  onCreateReport: () => void;
}

function GetStarted({ onCreateReport }: GetStartedProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>Get Started</h3>
          <p>Start creating your academic report.</p>
        </div>
      </div>

      <div className="start-card">
        <div className="start-icon">
          <FileText size={26} />
        </div>

        <h2>Create your first report</h2>

        <p>
          Add your project details, select a template and start building your
          document.
        </p>

        <button className="primary-btn" onClick={onCreateReport}>
          <Plus size={18} />
          Start a project
        </button>
      </div>
    </section>
  );
}

export default GetStarted;
