import { Plus } from "lucide-react";

interface WelcomeSectionProps {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  rightLabel?: string;
}

function WelcomeSection({
  eyebrow,
  title,
  description,
  actionLabel,
  onAction,
  rightLabel,
}: WelcomeSectionProps) {
  return (
    <div className="welcome">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {actionLabel && onAction ? (
        <button className="primary-btn" onClick={onAction}>
          <Plus size={18} />
          {actionLabel}
        </button>
      ) : rightLabel ? (
        <div className="date-label">{rightLabel}</div>
      ) : null}
    </div>
  );
}

export default WelcomeSection;
