import '../styles/StatCard.css';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'primary',
  onClick,
}) {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      className={`stat-card ${onClick ? 'stat-card--clickable' : ''}`}
      onClick={onClick}
    >
      <div className="stat-card-body">
        <div className="stat-card-title">{title}</div>
        <div className="stat-card-value">{value}</div>
        {subtitle && <div className="stat-card-subtitle">{subtitle}</div>}
      </div>

      {Icon && (
        <div className={`stat-card-icon stat-card-icon--${tone}`}>
          <Icon size={22} />
        </div>
      )}
    </Tag>
  );
}
