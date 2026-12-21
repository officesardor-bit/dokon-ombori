import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  FolderTree,
  Warehouse,
  X,
  RotateCcw,
} from 'lucide-react';
import { USE_MOCK } from '../api/api';
import '../styles/Sidebar.css';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Bosh sahifa', icon: LayoutDashboard },
  { id: 'products', label: 'Mahsulotlar', icon: Package },
  { id: 'stock-logs', label: 'Kirim-chiqim tarixi', icon: ArrowLeftRight },
  { id: 'categories', label: 'Kategoriyalar', icon: FolderTree },
];

export default function Sidebar({
  activePage,
  onNavigate,
  lowStockCount,
  isOpen,
  onClose,
  onResetDemo,
}) {
  const handleSelect = (pageId) => {
    onNavigate(pageId);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'sidebar-backdrop--open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-left">
            <div className="sidebar-logo">
              <Warehouse size={20} />
            </div>
            <div>
              <div className="sidebar-brand-title">Do'kon ombori</div>
              <div className="sidebar-brand-sub">Ombor boshqaruvi</div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Menyuni yopish"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Asosiy menyu">
          <div className="sidebar-nav-label">Bo'limlar</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-link ${isActive ? 'sidebar-link--active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <span className="sidebar-link-main">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {item.id === 'products' && lowStockCount > 0 && (
                  <span
                    className="sidebar-badge"
                    title="Tugayotgan mahsulotlar soni"
                  >
                    {lowStockCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-mode-pill">
            <span
              className={`sidebar-mode-dot ${
                USE_MOCK ? '' : 'sidebar-mode-dot--live'
              }`}
            />
            <span>
              {USE_MOCK ? "Demo rejim (Mock data)" : 'Backend API ulangan'}
            </span>
          </div>

          {USE_MOCK && onResetDemo && (
            <button
              type="button"
              className="btn btn-secondary btn-sm sidebar-reset-btn"
              onClick={onResetDemo}
            >
              <RotateCcw size={14} />
              <span>Demo ma'lumotni tiklash</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
