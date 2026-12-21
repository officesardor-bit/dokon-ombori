import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Search,
} from 'lucide-react';
import { formatDateTime } from '../utils/formatters';
import '../styles/StockLogs.css';

export default function StockLogs({ stockLogs }) {
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = useMemo(() => {
    const inCount = stockLogs.filter((l) => l.type === 'in').length;
    const outCount = stockLogs.filter((l) => l.type === 'out').length;
    return {
      all: stockLogs.length,
      in: inCount,
      out: outCount,
    };
  }, [stockLogs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stockLogs.filter((log) => {
      const matchesType = typeFilter === 'all' || log.type === typeFilter;
      const matchesSearch =
        !q ||
        log.productName.toLowerCase().includes(q) ||
        (log.note || '').toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [stockLogs, typeFilter, searchQuery]);

  return (
    <div className="stock-logs-page">
      <div className="card">
        <div className="logs-toolbar">
          <div className="logs-filter-tabs" role="tablist" aria-label="Harakat turi">
            <button
              type="button"
              role="tab"
              aria-selected={typeFilter === 'all'}
              className={`logs-filter-tab ${
                typeFilter === 'all' ? 'logs-filter-tab--active' : ''
              }`}
              onClick={() => setTypeFilter('all')}
            >
              <span>Barchasi</span>
              <span className="logs-tab-count">{counts.all}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={typeFilter === 'in'}
              className={`logs-filter-tab ${
                typeFilter === 'in' ? 'logs-filter-tab--active' : ''
              }`}
              onClick={() => setTypeFilter('in')}
            >
              <span>Kirim</span>
              <span className="logs-tab-count">{counts.in}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={typeFilter === 'out'}
              className={`logs-filter-tab ${
                typeFilter === 'out' ? 'logs-filter-tab--active' : ''
              }`}
              onClick={() => setTypeFilter('out')}
            >
              <span>Chiqim</span>
              <span className="logs-tab-count">{counts.out}</span>
            </button>
          </div>

          <div className="search-input-wrap">
            <Search size={16} className="search-input-icon" />
            <input
              type="text"
              className="input"
              placeholder="Mahsulot yoki izoh bo'yicha..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <ArrowLeftRight size={22} />
            </div>
            <div className="empty-state-title">Kirim-chiqim yozuvlari topilmadi</div>
            <div className="empty-state-desc">
              Tanlangan filtr bo'yicha harakatlar mavjud emas.
            </div>
          </div>
        ) : (
          <div className="table-wrapper">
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
                {filteredLogs.map((log) => (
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
      </div>
    </div>
  );
}
