import type { Category, CategoryApi, CategoryRequest } from '../types/category';

const CATEGORIES_STORAGE_KEY = 'nagma-categories-v1';

const seedCategories: Category[] = [
  { id: 'cat-1', categoryName: 'الدراسة' },
  { id: 'cat-2', categoryName: 'العمل' },
  { id: 'cat-3', categoryName: 'شخصي' },
];

const wait = (ms = 140) => new Promise((resolve) => window.setTimeout(resolve, ms));

function readCategories(): Category[] {
  const saved = localStorage.getItem(CATEGORIES_STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved) as Category[];
    } catch {
      localStorage.removeItem(CATEGORIES_STORAGE_KEY);
    }
  }
  localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(seedCategories));
  return seedCategories;
}

function writeCategories(categories: Category[]) {
  localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || `cat-${Date.now()}`;
}

export const localCategoryApi: CategoryApi = {
  async getCategories() {
    await wait();
    return readCategories();
  },

  async createCategory(request: CategoryRequest) {
    await wait();
    const cleanName = request.categoryName.trim();
    if (!cleanName || cleanName.length < 3) {
      throw new Error('اسم التصنيف يجب أن يتكون من 3 أحرف على الأقل.');
    }
    const category: Category = {
      id: createId(),
      categoryName: cleanName,
    };
    writeCategories([...readCategories(), category]);
    return category;
  },

  async updateCategory(id: string, request: CategoryRequest) {
    await wait();
    const cleanName = request.categoryName.trim();
    if (!cleanName || cleanName.length < 3) {
      throw new Error('اسم التصنيف يجب أن يتكون من 3 أحرف على الأقل.');
    }
    let updated: Category | undefined;
    const categories = readCategories().map((cat) => {
      if (cat.id !== id) return cat;
      updated = { ...cat, categoryName: cleanName };
      return updated;
    });
    if (!updated) throw new Error('التصنيف غير موجود.');
    writeCategories(categories);
    return updated;
  },
};
