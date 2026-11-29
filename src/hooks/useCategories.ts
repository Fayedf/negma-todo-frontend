import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { categoryApi } from '../services/categoryApi';
import { ApiError, toArabicErrorMessage } from '../services/httpClient';
import type { Category } from '../types/category';

const getNormalizedCategoryName = (cat: Category) =>
  (cat.categoryName || cat.name || cat.CategoryName || '').trim().toLowerCase();

export function useCategories() {
  const { token } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const categoriesRef = useRef<Category[]>([]);
  const inFlightCreatesRef = useRef<Map<string, Promise<Category>>>(new Map());

  useEffect(() => {
    categoriesRef.current = categories;
  }, [categories]);

  const loadCategories = useCallback(async () => {
    if (!token) {
      setCategories([]);
      categoriesRef.current = [];
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await categoryApi.getCategories();
      categoriesRef.current = data;
      setCategories(data);
    } catch (err) {
      setError(toArabicErrorMessage(err, 'تعذّر تحميل التصنيفات. حاول مرة أخرى.'));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      setCategories([]);
      categoriesRef.current = [];
      setLoading(false);
      return;
    }
    void loadCategories();
  }, [loadCategories, token]);

  const createCategory = useCallback(async (categoryName: string): Promise<Category> => {
    const cleanName = categoryName.trim();
    const key = cleanName.toLowerCase();

    // Reuse existing category if already present in state
    const existing = categoriesRef.current.find(
      (cat) => getNormalizedCategoryName(cat) === key,
    );
    if (existing) {
      return existing;
    }

    // Deduplicate concurrent creation requests for the same category name
    const inFlight = inFlightCreatesRef.current.get(key);
    if (inFlight) {
      return inFlight;
    }

    const createPromise = (async () => {
      try {
        const created = await categoryApi.createCategory({ categoryName: cleanName });
        if (!created?.id || !created.id.trim()) {
          throw new Error('لم يُرجع الخادم معرّفًا صالحًا للتصنيف.');
        }
        setCategories((prev) => {
          const next = prev.some((cat) => cat.id === created.id)
            ? prev.map((cat) => (cat.id === created.id ? created : cat))
            : [...prev, created];
          categoriesRef.current = next;
          return next;
        });
        return created;
      } catch (err) {
        // If backend reports conflict (already exists), reload and reuse if found
        if (err instanceof ApiError && err.status === 409) {
          try {
            const latest = await categoryApi.getCategories();
            categoriesRef.current = latest;
            setCategories(latest);
            const matched = latest.find((cat) => getNormalizedCategoryName(cat) === key);
            if (matched) {
              return matched;
            }
          } catch {
            // Fall through and surface Arabic error below
          }
        }
        throw new Error(
          toArabicErrorMessage(err, 'تعذّر إنشاء التصنيف. يرجى المحاولة مرة أخرى.'),
        );
      } finally {
        inFlightCreatesRef.current.delete(key);
      }
    })();

    inFlightCreatesRef.current.set(key, createPromise);
    return createPromise;
  }, []);

  const updateCategory = useCallback(async (id: string, categoryName: string) => {
    const cleanName = categoryName.trim();
    const updated = await categoryApi.updateCategory(id, { categoryName: cleanName });
    setCategories((prev) => {
      const next = prev.map((cat) => (cat.id === id ? updated : cat));
      categoriesRef.current = next;
      return next;
    });
    return updated;
  }, []);

  return {
    categories,
    loading,
    error,
    reload: loadCategories,
    createCategory,
    updateCategory,
  };
}
