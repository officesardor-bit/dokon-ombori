import { initialCategories, initialProducts, initialStockLogs } from './mockData';

/**
 * Backend API manzili.
 * Backend ishga tushganda VITE_USE_MOCK=false qilib qo'yish yoki
 * USE_MOCK qiymatini false ga o'zgartirish kifoya.
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const STORAGE_KEY = 'dokon_ombori_state_v1';

const clone = (data) => JSON.parse(JSON.stringify(data));

function loadMockState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (
        Array.isArray(parsed.categories) &&
        Array.isArray(parsed.products) &&
        Array.isArray(parsed.stockLogs)
      ) {
        return parsed;
      }
    }
  } catch {
    // Agar localStorage o'qishda xatolik bo'lsa boshlang'ich mock dataga qaytamiz
  }

  const initialState = {
    categories: clone(initialCategories),
    products: clone(initialProducts),
    stockLogs: clone(initialStockLogs),
  };
  saveMockState(initialState);
  return initialState;
}

function saveMockState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage cheklovi bo'lsa e'tiborsiz qoldiramiz
  }
}

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let errorMessage = "Server bilan bog'lanishda xatolik yuz berdi";
    try {
      const errBody = await response.json();
      if (errBody?.message) errorMessage = errBody.message;
    } catch {
      // JSON parse xatoligi
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) return null;
  return response.json();
}

// ==========================================
// MAHSULOTLAR (PRODUCTS)
// ==========================================

export async function getProducts(filters = {}) {
  if (!USE_MOCK) {
    const query = new URLSearchParams(filters).toString();
    return request(`/products${query ? `?${query}` : ''}`);
  }

  await delay();
  const state = loadMockState();
  return clone(state.products);
}

export async function createProduct(productData) {
  if (!USE_MOCK) {
    return request('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  await delay();
  const state = loadMockState();
  const category = state.categories.find((c) => c.id === productData.categoryId);

  const newProduct = {
    id: `prod-${Date.now()}`,
    name: productData.name.trim(),
    categoryId: productData.categoryId,
    categoryName: category ? category.name : productData.categoryName || 'Boshqa',
    price: Number(productData.price),
    quantity: Number(productData.quantity),
    minLimit: Number(productData.minLimit),
    unit: productData.unit || 'dona',
  };

  state.products.unshift(newProduct);

  if (newProduct.quantity > 0) {
    state.stockLogs.unshift({
      id: `log-${Date.now()}`,
      productId: newProduct.id,
      productName: newProduct.name,
      type: 'in',
      quantity: newProduct.quantity,
      note: 'Yangi mahsulot boshlang‘ich qoldig‘i',
      createdAt: new Date().toISOString(),
    });
  }

  saveMockState(state);
  return clone(newProduct);
}

export async function updateProduct(id, productData) {
  if (!USE_MOCK) {
    return request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  await delay();
  const state = loadMockState();
  const index = state.products.findIndex((p) => p.id === id);
  if (index === -1) {
    throw new Error('Mahsulot topilmadi');
  }

  const category = state.categories.find((c) => c.id === productData.categoryId);
  const updated = {
    ...state.products[index],
    name: productData.name.trim(),
    categoryId: productData.categoryId,
    categoryName: category ? category.name : state.products[index].categoryName,
    price: Number(productData.price),
    quantity: Number(productData.quantity),
    minLimit: Number(productData.minLimit),
    unit: productData.unit || state.products[index].unit || 'dona',
  };

  state.products[index] = updated;
  saveMockState(state);
  return clone(updated);
}

export async function deleteProduct(id) {
  if (!USE_MOCK) {
    return request(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  await delay();
  const state = loadMockState();
  state.products = state.products.filter((p) => p.id !== id);
  saveMockState(state);
  return { success: true };
}

// ==========================================
// KIRIM / CHIQIM AMALLARI (STOCK ACTIONS & LOGS)
// ==========================================

export async function getStockLogs(type = 'all') {
  if (!USE_MOCK) {
    const query = type && type !== 'all' ? `?type=${type}` : '';
    return request(`/stock-logs${query}`);
  }

  await delay();
  const state = loadMockState();
  const sorted = [...state.stockLogs].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  if (type === 'in' || type === 'out') {
    return clone(sorted.filter((log) => log.type === type));
  }
  return clone(sorted);
}

export async function createStockAction({ productId, type, quantity, note }) {
  if (!USE_MOCK) {
    return request('/stock-logs', {
      method: 'POST',
      body: JSON.stringify({ productId, type, quantity, note }),
    });
  }

  await delay();
  const state = loadMockState();
  const productIndex = state.products.findIndex((p) => p.id === productId);
  if (productIndex === -1) {
    throw new Error('Mahsulot topilmadi');
  }

  const amount = Number(quantity);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Miqdor 0 dan katta bo'lishi kerak");
  }

  const product = state.products[productIndex];
  if (type === 'out' && product.quantity < amount) {
    throw new Error(
      `Omborda yetarli qoldiq yo'q. Hozirgi qoldiq: ${product.quantity} ${product.unit}`
    );
  }

  const updatedProduct = {
    ...product,
    quantity: type === 'in' ? product.quantity + amount : product.quantity - amount,
  };
  state.products[productIndex] = updatedProduct;

  const newLog = {
    id: `log-${Date.now()}`,
    productId: product.id,
    productName: product.name,
    type,
    quantity: amount,
    note: note?.trim() || (type === 'in' ? 'Kirim amali' : 'Chiqim amali'),
    createdAt: new Date().toISOString(),
  };
  state.stockLogs.unshift(newLog);

  saveMockState(state);
  return {
    product: clone(updatedProduct),
    log: clone(newLog),
  };
}

// ==========================================
// KATEGORIYALAR (CATEGORIES)
// ==========================================

export async function getCategories() {
  if (!USE_MOCK) {
    return request('/categories');
  }

  await delay();
  const state = loadMockState();
  return clone(state.categories);
}

export async function createCategory(categoryData) {
  if (!USE_MOCK) {
    return request('/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  }

  await delay();
  const state = loadMockState();
  const trimmedName = categoryData.name.trim();
  const exists = state.categories.some(
    (c) => c.name.toLowerCase() === trimmedName.toLowerCase()
  );
  if (exists) {
    throw new Error('Bu nomdagi kategoriya allaqachon mavjud');
  }

  const newCategory = {
    id: `cat-${Date.now()}`,
    name: trimmedName,
    description: categoryData.description?.trim() || '',
  };

  state.categories.push(newCategory);
  saveMockState(state);
  return clone(newCategory);
}

export async function deleteCategory(id) {
  if (!USE_MOCK) {
    return request(`/categories/${id}`, {
      method: 'DELETE',
    });
  }

  await delay();
  const state = loadMockState();
  const usedInProducts = state.products.some((p) => p.categoryId === id);
  if (usedInProducts) {
    throw new Error(
      "Ushbu kategoriyaga biriktirilgan mahsulotlar mavjud. Avval ularni boshqa kategoriyaga o'tkazing"
    );
  }

  state.categories = state.categories.filter((c) => c.id !== id);
  saveMockState(state);
  return { success: true };
}

// ==========================================
// MOCK HOLATNI TIKLASH (YORDAMCHI)
// ==========================================

export function resetMockData() {
  localStorage.removeItem(STORAGE_KEY);
  return loadMockState();
}
