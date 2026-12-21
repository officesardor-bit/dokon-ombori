import { Menu, Plus, AlertTriangle } from 'lucide-react';
import '../styles/Header.css';

export default function Header({
  title,
  subtitle,
  lowStockCount,
  onOpenMenu,
  onOpenLowStock,
  onOpenAddProduct,
}) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-left">
          <button
            type="button"
            className="header-menu-btn"
            onClick={onOpenMenu}
            aria-label="Menyuni ochish"
          >
            <Menu size={20} />
          </button>

          <div>
            <h1 className="header-title">{title}</h1>
            {subtitle && <p className="header-subtitle">{subtitle}</p>}
          </div>
        </div>

        <div className="header-actions">
          {lowStockCount > 0 && (
            <button
              type="button"
              className="header-alert-pill"
              onClick={onOpenLowStock}
              title="Tugayotgan mahsulotlarni ko'rish"
            >
              <AlertTriangle size={16} />
              <span>{lowStockCount} ta tugayotgan</span>
            </button>
          )}

          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenAddProduct}
          >
            <Plus size={17} />
            <span className="header-add-label">Yangi mahsulot</span>
          </button>
        </div>
      </div>
    </header>
  );
}
