import type { Category, CategoryApi, CategoryRequest } from '../types/category';
import { ApiError, request } from './httpClient';

interface RawCategoryResponse {
  id?: string | null;
  CategoryId?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  CategoryName?: string | null;
  name?: string | null;
  Name?: string | null;
}

export function normalizeCategory(raw: unknown, fallbackName?: string): Category {
  if (!raw || typeof raw !== 'object') {
    throw new ApiError('استجابة الخادم غير صالحة لبيانات التصنيف.', 500);
  }

  const r = raw as RawCategoryResponse;

  // Resolve real backend ID; never generate fake client-side UUIDs
  const rawId = r.id ?? r.CategoryId ?? r.categoryId;
  const id = rawId ? String(rawId).trim() : '';
  if (!id) {
    throw new ApiError('لم يُرجع الخادم معرّفًا صالحًا للتصنيف.', 500);
  }

  // Resolve category name across possible naming conventions
  const rawName =
    r.categoryName ??
    r.CategoryName ??
    r.name ??
    r.Name ??
    fallbackName ??
    '';
  const categoryName = String(rawName || '').trim();

  return {
    id,
    categoryName,
    name: categoryName,
    CategoryId: id,
    CategoryName: categoryName,
  };
}

export const remoteCategoryApi: CategoryApi = {
  getCategories: async (): Promise<Category[]> => {
    const rawList = await request<unknown[]>('/categories');
    if (!Array.isArray(rawList)) return [];
    const normalized: Category[] = [];
    for (const item of rawList) {
      try {
        normalized.push(normalizeCategory(item));
      } catch {
        // Skip malformed category entries without inventing fake IDs
      }
    }
    return normalized;
  },

  createCategory: async (data: CategoryRequest): Promise<Category> => {
    const cleanName = data.categoryName.trim();
    const raw = await request<unknown>('/categories', {
      method: 'POST',
      body: JSON.stringify({ categoryName: cleanName }),
    });
    // Fallback to cleanName ensures newly created categories display their names
    // while strictly requiring a real backend UUID from response.id
    return normalizeCategory(raw, cleanName);
  },

  updateCategory: async (id: string, data: CategoryRequest): Promise<Category> => {
    const cleanName = data.categoryName.trim();
    let raw: unknown;
    try {
      // Try standard PUT endpoint first
      raw = await request<unknown>(`/categories/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify({ categoryName: cleanName }),
      });
    } catch (err) {
      // Fallback to PATCH if PUT is not allowed (HTTP 405) by the controller
      if (err instanceof ApiError && err.status === 405) {
        raw = await request<unknown>(`/categories/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ categoryName: cleanName }),
        });
      } else {
        throw err;
      }
    }
    return normalizeCategory(raw, cleanName);
  },
};
