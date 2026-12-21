import { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Pencil,
  Trash2,
  Package,
  Check,
  X,
} from 'lucide-react';
import { formatCurrency, getProductStatus, isLowStock } from '../utils/formatters';
import '../styles/Products.css';

export default function Products({
  products,
  categories,
  onlyLowStock,
  onToggleLowStock,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onStockAction,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesName = product.name.toLowerCase().includes(q);
      const matchesCategory =
        selectedCategory === 'all' || product.categoryId === selectedCategory;
      const matchesLowStock = !onlyLowStock || isLowStock(product);
      return matchesName && matchesCategory && matchesLowStock;
    });
  }, [products, searchQuery, selectedCategory, onlyLowStock]);

  const handleConfirmDelete = async (id) => {
    setDeletingId(id);
    try {
      await onDeleteProduct(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="products-page">
      <div className="card">
        <div className="products-toolbar">
          <div className="products-filters">
            <div className="search-input-wrap">
              <Search size={16} className="search-input-icon" />
              <input
                type="text"
                className="input"
                placeholder="Mahsulot nomi bo'yicha qidirish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="select category-filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Kategoriya bo'yicha filtr"
            >
              <option value="all">Barcha kategoriyalar</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <label
              className={`low-stock-toggle ${
                onlyLowStock ? 'low-stock-toggle--active' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={onlyLowStock}
                onChange={(e) => onToggleLowStock(e.target.checked)}
              />
              <span>Faqat tugayotganlar</span>
            </label>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddProduct}
          >
            <Plus size={16} />
            <span>Mahsulot qo'shish</span>
          </button>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Package size={22} />
            </div>
            <div className="empty-state-title">Mahsulot topilmadi</div>
            <div className="empty-state-desc">
              Qidiruv so'zini yoki filtrlarni o'zgartirib ko'ring yoxud yangi
              mahsulot qo'shing.
            </div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nomi</th>
                  <th>Kategoriya</th>
                  <th>Narxi</th>
                  <th>Qoldiq</th>
                  <th>Minimal limit</th>
                  <th>Holati</th>
                  <th>Amallar</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const status = getProductStatus(product);
                  const isConfirming = confirmDeleteId === product.id;
                  const isDeleting = deletingId === product.id;

                  return (
                    <tr key={product.id}>
                      <td className="product-name-cell">{product.name}</td>
                      <td>
                        <span className="badge badge-neutral">
                          {product.categoryName}
                        </span>
                      </td>
                      <td>{formatCurrency(product.price)}</td>
                      <td className="product-qty-cell">
                        {product.quantity} {product.unit}
                      </td>
                      <td>
                        {product.minLimit} {product.unit}
                      </td>
                      <td>
                        <span className={`badge badge-${status.variant}`}>
                          {status.label}
                        </span>
                      </td>
                      <td>
                        <div className="product-actions-cell">
                          <button
                            type="button"
                            className="btn btn-success-soft btn-sm"
                            onClick={() => onStockAction(product, 'in')}
                            title="Tezkor kirim"
                          >
                            <Plus size={14} />
                            <span>Kirim</span>
                          </button>

                          <button
                            type="button"
                            className="btn btn-danger-soft btn-sm"
                            onClick={() => onStockAction(product, 'out')}
                            disabled={product.quantity <= 0}
                            title={
                              product.quantity <= 0
                                ? 'Omborda qoldiq qolmagan'
                                : 'Tezkor chiqim'
                            }
                          >
                            <Minus size={14} />
                            <span>Chiqim</span>
                          </button>

                          <button
                            type="button"
                            className="btn btn-secondary btn-icon"
                            onClick={() => onEditProduct(product)}
                            title="Tahrirlash"
                            aria-label={`${product.name}ni tahrirlash`}
                          >
                            <Pencil size={15} />
                          </button>

                          {isConfirming ? (
                            <div className="confirm-inline">
                              <button
                                type="button"
                                className="btn btn-danger btn-icon"
                                onClick={() => handleConfirmDelete(product.id)}
                                disabled={isDeleting}
                                title="O'chirishni tasdiqlash"
                                aria-label="Tasdiqlash"
                              >
                                <Check size={15} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-icon"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={isDeleting}
                                title="Bekor qilish"
                                aria-label="Bekor qilish"
                              >
                                <X size={15} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-secondary btn-icon"
                              onClick={() => setConfirmDeleteId(product.id)}
                              title="O'chirish"
                              aria-label={`${product.name}ni o'chirish`}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
