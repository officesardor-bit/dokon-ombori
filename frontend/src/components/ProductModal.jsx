import { useEffect, useState } from 'react';
import { PackagePlus, Pencil, X } from 'lucide-react';
import '../styles/Modal.css';

const UNITS = ['dona', 'kg', 'litr', 'quti', 'qop', 'pachka'];

export default function ProductModal({
  onClose,
  onSubmit,
  categories,
  editingProduct,
  isSubmitting,
}) {
  const [form, setForm] = useState(() =>
    editingProduct
      ? {
          name: editingProduct.name || '',
          categoryId: editingProduct.categoryId || categories[0]?.id || '',
          price: String(editingProduct.price ?? ''),
          quantity: String(editingProduct.quantity ?? ''),
          minLimit: String(editingProduct.minLimit ?? '10'),
          unit: editingProduct.unit || 'dona',
        }
      : {
          name: '',
          categoryId: categories[0]?.id || '',
          price: '',
          quantity: '0',
          minLimit: '10',
          unit: 'dona',
        }
  );
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onClose]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Mahsulot nomini kiriting');
      return;
    }
    if (!form.categoryId) {
      setError('Kategoriyani tanlang');
      return;
    }
    const priceNum = Number(form.price);
    const qtyNum = Number(form.quantity);
    const minNum = Number(form.minLimit);

    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setError("Narx 0 dan kichik bo'lmasligi kerak");
      return;
    }
    if (!Number.isFinite(qtyNum) || qtyNum < 0) {
      setError("Qoldiq miqdori manfiy bo'lmasligi kerak");
      return;
    }
    if (!Number.isFinite(minNum) || minNum < 0) {
      setError("Minimal limit manfiy bo'lmasligi kerak");
      return;
    }

    try {
      await onSubmit({
        name: form.name.trim(),
        categoryId: form.categoryId,
        price: priceNum,
        quantity: qtyNum,
        minLimit: minNum,
        unit: form.unit,
      });
    } catch (err) {
      setError(err.message || 'Saqlashda xatolik yuz berdi');
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="modal-dialog" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title-wrap">
            <div className="modal-title-icon">
              {editingProduct ? <Pencil size={18} /> : <PackagePlus size={18} />}
            </div>
            <h2 className="modal-title">
              {editingProduct ? 'Mahsulotni tahrirlash' : "Yangi mahsulot qo'shish"}
            </h2>
          </div>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Oynani yopish"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="form-error">{error}</div>}

            <div className="form-grid">
              <div className="form-field form-field--full">
                <label className="form-label" htmlFor="prod-name">
                  Mahsulot nomi
                </label>
                <input
                  id="prod-name"
                  type="text"
                  className="input"
                  placeholder="Masalan: Shakar (1 kg)"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  autoFocus
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="prod-category">
                  Kategoriya
                </label>
                <select
                  id="prod-category"
                  className="select"
                  value={form.categoryId}
                  onChange={(e) => handleChange('categoryId', e.target.value)}
                >
                  {categories.length === 0 ? (
                    <option value="">Kategoriya mavjud emas</option>
                  ) : (
                    categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="prod-unit">
                  O'lchov birligi
                </label>
                <select
                  id="prod-unit"
                  className="select"
                  value={form.unit}
                  onChange={(e) => handleChange('unit', e.target.value)}
                >
                  {UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="prod-price">
                  Narxi (so'm)
                </label>
                <input
                  id="prod-price"
                  type="number"
                  min="0"
                  step="100"
                  className="input"
                  placeholder="15000"
                  value={form.price}
                  onChange={(e) => handleChange('price', e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="prod-min">
                  Minimal limit
                </label>
                <input
                  id="prod-min"
                  type="number"
                  min="0"
                  className="input"
                  placeholder="10"
                  value={form.minLimit}
                  onChange={(e) => handleChange('minLimit', e.target.value)}
                />
              </div>

              <div className="form-field form-field--full">
                <label className="form-label" htmlFor="prod-qty">
                  {editingProduct ? 'Hozirgi qoldiq' : "Boshlang'ich qoldiq"}
                </label>
                <input
                  id="prod-qty"
                  type="number"
                  min="0"
                  className="input"
                  placeholder="0"
                  value={form.quantity}
                  onChange={(e) => handleChange('quantity', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || categories.length === 0}
            >
              {isSubmitting
                ? 'Saqlanmoqda...'
                : editingProduct
                  ? 'Saqlash'
                  : "Qo'shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
