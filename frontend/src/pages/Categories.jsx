import { useMemo, useState } from 'react';
import { FolderTree, Plus, Trash2, Check, X } from 'lucide-react';
import AlertBanner from '../components/AlertBanner';
import '../styles/Categories.css';

export default function Categories({
  categories,
  products,
  onCreateCategory,
  onDeleteCategory,
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const productCountByCategory = useMemo(() => {
    const counts = {};
    for (const product of products) {
      counts[product.categoryId] = (counts[product.categoryId] || 0) + 1;
    }
    return counts;
  }, [products]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Kategoriya nomini kiriting');
      return;
    }

    setIsSubmitting(true);
    setFormError('');
    setActionError('');
    try {
      await onCreateCategory({
        name: name.trim(),
        description: description.trim(),
      });
      setName('');
      setDescription('');
    } catch (err) {
      setFormError(err.message || "Kategoriya qo'shishda xatolik yuz berdi");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    setActionError('');
    try {
      await onDeleteCategory(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(err.message || "Kategoriyani o'chirib bo'lmadi");
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="categories-page">
      {actionError && (
        <AlertBanner
          variant="danger"
          title="Kategoriyani o'chirish mumkin emas"
          description={actionError}
          action={
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setActionError('')}
            >
              Yopish
            </button>
          }
        />
      )}

      <div className="categories-layout">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Yangi kategoriya</h2>
              <p className="card-subtitle">
                Mahsulotlarni guruhlash uchun kategoriya yarating
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="category-form-body">
            {formError && <div className="form-error">{formError}</div>}

            <div className="form-field">
              <label className="form-label" htmlFor="cat-name">
                Kategoriya nomi
              </label>
              <input
                id="cat-name"
                type="text"
                className="input"
                placeholder="Masalan: Non mahsulotlari"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formError) setFormError('');
                }}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="cat-desc">
                Tavsif (ixtiyoriy)
              </label>
              <textarea
                id="cat-desc"
                rows={3}
                className="textarea"
                placeholder="Kategoriya haqida qisqacha ma'lumot..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              <Plus size={16} />
              <span>
                {isSubmitting ? "Qo'shilmoqda..." : "Kategoriya qo'shish"}
              </span>
            </button>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Mavjud kategoriyalar</h2>
              <p className="card-subtitle">
                Jami {categories.length} ta kategoriya ro'yxatda
              </p>
            </div>
          </div>

          {categories.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <FolderTree size={22} />
              </div>
              <div className="empty-state-title">Kategoriyalar mavjud emas</div>
              <div className="empty-state-desc">
                Chap tarafdagi forma orqali birinchi kategoriyani qo'shing.
              </div>
            </div>
          ) : (
            <div className="categories-grid">
              {categories.map((cat) => {
                const count = productCountByCategory[cat.id] || 0;
                const isConfirming = confirmDeleteId === cat.id;
                const isDeleting = deletingId === cat.id;

                return (
                  <div key={cat.id} className="category-card">
                    <div className="category-card-main">
                      <div className="category-icon-box">
                        <FolderTree size={18} />
                      </div>
                      <div>
                        <div className="category-name">{cat.name}</div>
                        <div className="category-desc">
                          {cat.description || 'Tavsif kiritilmagan'}
                        </div>
                        <div className="category-meta">
                          <span className="badge badge-neutral">
                            {count} ta mahsulot
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      {isConfirming ? (
                        <div className="confirm-inline">
                          <button
                            type="button"
                            className="btn btn-danger btn-icon"
                            onClick={() => handleDelete(cat.id)}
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
                          onClick={() => setConfirmDeleteId(cat.id)}
                          title="Kategoriyani o'chirish"
                          aria-label={`${cat.name} kategoriyasini o'chirish`}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
