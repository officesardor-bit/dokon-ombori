import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getProducts,
  getCategories,
  getStockLogs,
  createProduct,
  updateProduct,
  deleteProduct,
  createStockAction,
  createCategory,
  deleteCategory,
  resetMockData,
} from './api/api';
import { isLowStock } from './utils/formatters';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AlertBanner from './components/AlertBanner';
import ProductModal from './components/ProductModal';
import StockActionModal from './components/StockActionModal';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import StockLogs from './pages/StockLogs';
import Categories from './pages/Categories';

const PAGE_META = {
  dashboard: {
    title: 'Bosh sahifa',
    subtitle: "Do'kon omborining umumiy holati va tezkor nazorat",
  },
  products: {
    title: 'Mahsulotlar',
    subtitle: "Barcha mahsulotlar, qoldiqlar va kirim-chiqim amallari",
  },
  'stock-logs': {
    title: 'Kirim-chiqim tarixi',
    subtitle: "Ombordagi barcha kirim va chiqim operatsiyalari jurnali",
  },
  categories: {
    title: 'Kategoriyalar',
    subtitle: "Mahsulot turlari va kategoriyalarni boshqarish",
  },
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stockLogs, setStockLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [onlyLowStock, setOnlyLowStock] = useState(false);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  const [stockModalState, setStockModalState] = useState({
    isOpen: false,
    product: null,
    type: 'in',
  });
  const [isSavingStock, setIsSavingStock] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadInitialData = useCallback(async () => {
    try {
      const [productsData, categoriesData, logsData] = await Promise.all([
        getProducts(),
        getCategories(),
        getStockLogs(),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
      setStockLogs(logsData);
      setLoadError('');
    } catch (err) {
      setLoadError(
        err.message || "Ma'lumotlarni yuklashda xatolik yuz berdi"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    await loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    let active = true;
    Promise.all([getProducts(), getCategories(), getStockLogs()])
      .then(([productsData, categoriesData, logsData]) => {
        if (!active) return;
        setProducts(productsData);
        setCategories(categoriesData);
        setStockLogs(logsData);
        setLoadError('');
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err.message || "Ma'lumotlarni yuklashda xatolik yuz berdi"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const lowStockCount = useMemo(
    () => products.filter(isLowStock).length,
    [products]
  );

  const handleNavigate = (pageId, options = {}) => {
    setActivePage(pageId);
    if (pageId === 'products') {
      setOnlyLowStock(Boolean(options.onlyLowStock));
    } else {
      setOnlyLowStock(false);
    }
  };

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  const handleOpenEditProduct = (product) => {
    setEditingProduct(product);
    setProductModalOpen(true);
  };

  const handleSubmitProduct = async (formData) => {
    setIsSavingProduct(true);
    try {
      if (editingProduct) {
        const updated = await updateProduct(editingProduct.id, formData);
        setProducts((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        showToast(`"${updated.name}" mahsuloti yangilandi`);
      } else {
        const created = await createProduct(formData);
        setProducts((prev) => [created, ...prev]);
        const updatedLogs = await getStockLogs();
        setStockLogs(updatedLogs);
        showToast(`"${created.name}" omborga qo'shildi`);
      }
      setProductModalOpen(false);
      setEditingProduct(null);
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    const target = products.find((p) => p.id === id);
    await deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast(
      target ? `"${target.name}" o'chirildi` : "Mahsulot o'chirildi",
      'danger'
    );
  };

  const handleOpenStockAction = (product, type = 'in') => {
    setStockModalState({
      isOpen: true,
      product,
      type,
    });
  };

  const handleSubmitStockAction = async ({ productId, type, quantity, note }) => {
    setIsSavingStock(true);
    try {
      const { product: updatedProduct, log: newLog } = await createStockAction({
        productId,
        type,
        quantity,
        note,
      });

      setProducts((prev) =>
        prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
      );
      setStockLogs((prev) => [newLog, ...prev]);
      setStockModalState({ isOpen: false, product: null, type: 'in' });

      showToast(
        type === 'in'
          ? `"${updatedProduct.name}" ga +${quantity} ${updatedProduct.unit} kirim qilindi`
          : `"${updatedProduct.name}" dan -${quantity} ${updatedProduct.unit} chiqim qilindi`
      );
    } finally {
      setIsSavingStock(false);
    }
  };

  const handleCreateCategory = async (categoryData) => {
    const created = await createCategory(categoryData);
    setCategories((prev) => [...prev, created]);
    showToast(`"${created.name}" kategoriyasi qo'shildi`);
  };

  const handleDeleteCategory = async (id) => {
    const target = categories.find((c) => c.id === id);
    await deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    showToast(
      target ? `"${target.name}" kategoriyasi o'chirildi` : "Kategoriya o'chirildi",
      'danger'
    );
  };

  const handleResetDemo = async () => {
    resetMockData();
    await fetchAllData();
    showToast("Demo ma'lumotlar boshlang'ich holatga tiklandi");
  };

  const currentMeta = PAGE_META[activePage] || PAGE_META.dashboard;

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        lowStockCount={lowStockCount}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onResetDemo={handleResetDemo}
      />

      <div className="app-main">
        <Header
          title={currentMeta.title}
          subtitle={currentMeta.subtitle}
          lowStockCount={lowStockCount}
          onOpenMenu={() => setSidebarOpen(true)}
          onOpenLowStock={() =>
            handleNavigate('products', { onlyLowStock: true })
          }
          onOpenAddProduct={handleOpenAddProduct}
        />

        <main className="app-content">
          {loadError && (
            <div style={{ marginBottom: 18 }}>
              <AlertBanner
                variant="danger"
                title="Ma'lumotlarni yuklab bo'lmadi"
                description={loadError}
                action={
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={fetchAllData}
                  >
                    Qayta urinish
                  </button>
                }
              />
            </div>
          )}

          {loading ? (
            <div className="card loading-panel">
              <div className="spinner" />
              <span>Ma'lumotlar yuklanmoqda...</span>
            </div>
          ) : (
            <>
              {activePage === 'dashboard' && (
                <Dashboard
                  products={products}
                  stockLogs={stockLogs}
                  onQuickStockIn={(product) =>
                    handleOpenStockAction(product, 'in')
                  }
                  onNavigate={handleNavigate}
                />
              )}

              {activePage === 'products' && (
                <Products
                  products={products}
                  categories={categories}
                  onlyLowStock={onlyLowStock}
                  onToggleLowStock={setOnlyLowStock}
                  onAddProduct={handleOpenAddProduct}
                  onEditProduct={handleOpenEditProduct}
                  onDeleteProduct={handleDeleteProduct}
                  onStockAction={handleOpenStockAction}
                />
              )}

              {activePage === 'stock-logs' && <StockLogs stockLogs={stockLogs} />}

              {activePage === 'categories' && (
                <Categories
                  categories={categories}
                  products={products}
                  onCreateCategory={handleCreateCategory}
                  onDeleteCategory={handleDeleteCategory}
                />
              )}
            </>
          )}
        </main>
      </div>

      {productModalOpen && (
        <ProductModal
          key={editingProduct ? editingProduct.id : 'new-product'}
          onClose={() => {
            if (!isSavingProduct) {
              setProductModalOpen(false);
              setEditingProduct(null);
            }
          }}
          onSubmit={handleSubmitProduct}
          categories={categories}
          editingProduct={editingProduct}
          isSubmitting={isSavingProduct}
        />
      )}

      {stockModalState.isOpen && stockModalState.product && (
        <StockActionModal
          key={`${stockModalState.product.id}-${stockModalState.type}`}
          onClose={() => {
            if (!isSavingStock) {
              setStockModalState({ isOpen: false, product: null, type: 'in' });
            }
          }}
          onSubmit={handleSubmitStockAction}
          product={stockModalState.product}
          initialType={stockModalState.type}
          isSubmitting={isSavingStock}
        />
      )}

      {toast && (
        <div
          className={`toast-banner toast-banner--${toast.variant}`}
          role="status"
          aria-live="polite"
        >
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
