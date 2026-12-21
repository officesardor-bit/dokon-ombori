import { AlertTriangle, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import '../styles/AlertBanner.css';

const ICONS = {
  danger: AlertTriangle,
  warning: AlertCircle,
  success: CheckCircle2,
  info: Info,
};

export default function AlertBanner({
  variant = 'danger',
  title,
  description,
  action,
  className = '',
}) {
  const Icon = ICONS[variant] || AlertTriangle;

  return (
    <div className={`alert-banner alert-banner--${variant} ${className}`}>
      <div className="alert-banner-left">
        <Icon size={18} className="alert-banner-icon" />
        <div>
          {title && <div className="alert-banner-title">{title}</div>}
          {description && <div className="alert-banner-desc">{description}</div>}
        </div>
      </div>

      {action && <div className="alert-banner-action">{action}</div>}
    </div>
  );
}
