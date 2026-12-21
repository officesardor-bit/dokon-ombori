import {
  Package,
  Wallet,
  AlertTriangle,
  ArrowLeftRight,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import AlertBanner from '../components/AlertBanner';
import {
  formatCurrency,
  formatDateTime,
  getProductStatus,
  isLowStock,
  isToday,
} from '../utils/formatters';
import '../styles/Dashboard.css';

export default function Dashboard({
  products,
  stockLogs,
  onQuickStockIn,
  onNavigate,
}) {
  const totalProducts = products.length;
  const totalInventoryValue = products.reduce(
    (sum, p) => sum + (Number(p.price) || 0) * (Number(p.quantity) || 0),
    0
  );

  const lowStockProducts = products.filter(isLowStock);
  const outOfStockCount = products.filter((p) => Number(p.quantity) <= 0).length;

  const todayLogs = stockLogs.filter((log) => isToday(log.createdAt));
  const todayInCount = todayLogs.filter((log) => log.type === 'in').length;
  const todayOutCount = todayLogs.filter((log) => log.type === 'out').length;

  const recentLogs = stockLogs.slice(0, 5);

  return (
    <div className="dashboard-page">
      <section className="stats-grid" aria-label="Asosiy ko'rsatkichlar">
        <StatCard
          title="Jami mahsulotlar"
          value={`${totalProducts} ta`}
          subtitle="Omborda ro'yxatdan o'tgan"
          icon={Package}
          tone="primary"
          onClick={() => onNavigate('products')}
        />
        <StatCard
          title="Umumiy ombor qiymati"
          value={formatCurrency(totalInventoryValue)}
          subtitle="Barcha qoldiqlar jami summasi"
          icon={Wallet}
          tone="success"
        />
        <StatCard
          title="Tugayotgan mahsulotlar"
          value={`${lowStockProducts.length} ta`}
          subtitle={
            outOfStockCount > 0
              ? `Shundan ${outOfStockCount} tasi tugagan`
              : 'Minimal limitdan kam qoldiqlar'
          }
          icon={AlertTriangle}
          tone="danger"
          onClick={() => onNavigate('products', { onlyLowStock: true })}
        />
        <StatCard
          title="Bugungi kirim/chiqimlar"
          value={`${todayLogs.length} ta`}
          subtitle={`Kirim: ${todayInCount} · Chiqim: ${todayOutCount}`}
          icon={ArrowLeftRight}
          tone="warning"
          onClick={() => onNavigate('stock-logs')}
        />
      </section>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Tugayotgan mahsulotlar</h2>
              <p className="card-subtitle">
                Qoldig'i minimal limitga yetgan yoki tugagan mahsulotlar nazorati
              </p>
            </div>
            {lowStockProducts.length > 0 && (
              <span className="badge badge-danger">
                {lowStockProducts.length} ta ogohlantirish
              </span>
            )}
          </div>

          <div className="low-stock-list">
            {lowStockProducts.length === 0 ? (
              <AlertBanner
                variant="success"
                title="Barcha mahsulotlar yetarli miqdorda"
                description="Hozircha minimal limitdan kam qoldiqli mahsulot mavjud emas."
              />
            ) : (
              <>
                <AlertBanner
                  variant="danger"
                  title={`Diqqat! ${lowStockProducts.length} ta mahsulot zaxirasi tugab bormoqda`}
                  description="Savdo uzilib qolmasligi uchun tezkor kirim qilishingiz mumkin."
                  action={
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        onNavigate('products', { onlyLowStock: true })
                      }
                    >
                      Barchasini ko'rish
                    </button>
                  }
                />

                {lowStockProducts.map((product) => {
                  const status = getProductStatus(product);
                  return (
                    <div key={product.id} className="low-stock-item">
                      <div className="low-stock-info">
                        <div className="low-stock-title-row">
                          <span className="low-stock-name">{product.name}</span>
                          <span className={`badge badge-${status.variant}`}>
                            {status.label}
                          </span>
                        </div>
                        <div className="low-stock-meta">
                          Kategoriya: {product.categoryName} · Hozirgi qoldiq:{' '}
                          <strong>
                            {product.quantity} {product.unit}
                          </strong>{' '}
                          (Minimal limit: {product.minLimit} {product.unit})
                        </div>
                      </div>

                      <div className="low-stock-actions">
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => onQuickStockIn(product)}
                        >
                          <Plus size={15} />
                          <span>+ Kirim qilish</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Oxirgi 5 ta kirim-chiqim harakati</h2>
              <p className="card-subtitle">
                Ombordagi so'nggi o'zgarishlar ro'yxati
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('stock-logs')}
            >
              <span>Barcha tarix</span>
              <ChevronRight size={15} />
            </button>
          </div>

          {recentLogs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <ArrowLeftRight size={22} />
              </div>
              <div className="empty-state-title">Harakatlar hali mavjud emas</div>
              <div className="empty-state-desc">
                Mahsulotlarga kirim yoki chiqim qilganingizda tarix shu yerda
                ko'rinadi.
              </div>
            </div>
          ) : (
            <div className="table-wrapper dashboard-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Sana</th>
                    <th>Mahsulot nomi</th>
                    <th>Turi</th>
                    <th>Miqdori</th>
                    <th>Izoh</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="logs-date-cell">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="product-name-cell">{log.productName}</td>
                      <td>
                        {log.type === 'in' ? (
                          <span className="badge badge-success">
                            <ArrowDownLeft size={13} />
                            Kirim
                          </span>
                        ) : (
                          <span className="badge badge-danger">
                            <ArrowUpRight size={13} />
                            Chiqim
                          </span>
                        )}
                      </td>
                      <td
                        className={
                          log.type === 'in' ? 'logs-qty-in' : 'logs-qty-out'
                        }
                      >
                        {log.type === 'in' ? '+' : '-'}
                        {log.quantity}
                      </td>
                      <td className="logs-note-cell">{log.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
