import { Sparkles } from "lucide-react";

function PrinciplePanel() {
  return (
    <section className="panel principle-panel">
      <div className="principle-icon">
        <Sparkles size={23} />
      </div>

      <div>
        <h3>Your document. Your control.</h3>
        <p>
          Keep an editable master document and generate a separate final PDF
          whenever you are ready.
        </p>
      </div>
    </section>
  );
}

export default PrinciplePanel;
