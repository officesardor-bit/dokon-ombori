import { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import '../styles/Modal.css';

export default function StockActionModal({
  onClose,
  onSubmit,
  product,
  initialType = 'in',
  isSubmitting,
}) {
  const [type, setType] = useState(initialType);
  const [quantity, setQuantity] = useState('1');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onClose]);

  if (!product) return null;

  const parsedQty = Number(quantity) || 0;
  const projectedQty =
    type === 'in'
      ? product.quantity + parsedQty
      : product.quantity - parsedQty;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = Number(quantity);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Miqdor 0 dan katta bo'lishi kerak");
      return;
    }

    if (type === 'out' && amount > product.quantity) {
      setError(
        `Omborda yetarli qoldiq yo'q. Maksimal chiqim: ${product.quantity} ${product.unit}`
      );
      return;
    }

    try {
      await onSubmit({
        productId: product.id,
        type,
        quantity: amount,
        note: note.trim(),
      });
    } catch (err) {
      setError(err.message || 'Amalni bajarishda xatolik yuz berdi');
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
            <div
              className={`modal-title-icon ${
                type === 'in' ? 'modal-title-icon--in' : 'modal-title-icon--out'
              }`}
            >
              {type === 'in' ? (
                <ArrowDownLeft size={18} />
              ) : (
                <ArrowUpRight size={18} />
              )}
            </div>
            <h2 className="modal-title">
              {type === 'in' ? 'Ombor kirimi (+)' : 'Ombor chiqimi (-)'}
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

            <div className="stock-summary-box">
              <div>
                <div className="stock-summary-name">{product.name}</div>
                <div className="stock-summary-meta">
                  {product.categoryName} · Minimal limit: {product.minLimit}{' '}
                  {product.unit}
                </div>
              </div>
              <div className="stock-summary-qty">
                <strong>
                  {product.quantity} {product.unit}
                </strong>
                <span>Hozirgi qoldiq</span>
              </div>
            </div>

            <div className="stock-type-switch">
              <button
                type="button"
                className={`stock-type-btn ${
                  type === 'in' ? 'stock-type-btn--in-active' : ''
                }`}
                onClick={() => {
                  setType('in');
                  setError('');
                }}
              >
                <ArrowDownLeft size={16} />
                <span>Kirim (+)</span>
              </button>

              <button
                type="button"
                className={`stock-type-btn ${
                  type === 'out' ? 'stock-type-btn--out-active' : ''
                }`}
                onClick={() => {
                  setType('out');
                  setError('');
                }}
              >
                <ArrowUpRight size={16} />
                <span>Chiqim (-)</span>
              </button>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="stock-qty">
                Miqdor ({product.unit})
              </label>
              <input
                id="stock-qty"
                type="number"
                min="1"
                className="input"
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  if (error) setError('');
                }}
                autoFocus
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="stock-note">
                Izoh
              </label>
              <textarea
                id="stock-note"
                rows={2}
                className="textarea"
                placeholder={
                  type === 'in'
                    ? "Masalan: Taminotchidan yangi partiya keldi"
                    : 'Masalan: Kundalik savdo yoki buyurtma uchun chiqarildi'
                }
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="stock-preview-line">
              <span>Amaldan keyingi qoldiq:</span>
              <strong>
                {product.quantity} → {Math.max(0, projectedQty)} {product.unit}
              </strong>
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
              className={`btn ${type === 'in' ? 'btn-primary' : 'btn-danger'}`}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Bajarilmoqda...'
                : type === 'in'
                  ? 'Kirimni tasdiqlash'
                  : 'Chiqimni tasdiqlash'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
