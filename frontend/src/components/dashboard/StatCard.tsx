import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  description?: string;
}

function StatCard({
  icon: Icon,
  label,
  value,
  description = "Ready for future integration",
}: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <Icon size={19} />
      </div>

      <strong>{value}</strong>

      <small>{description}</small>
    </div>
  );
}

export default StatCard;
