export interface Category {
  id: string;
  categoryName: string;
  name?: string;
  CategoryId?: string | null;
  CategoryName?: string | null;
}

export interface CategoryRequest {
  categoryName: string;
}

export interface CategoryApi {
  getCategories(): Promise<Category[]>;
  createCategory(request: CategoryRequest): Promise<Category>;
  updateCategory(id: string, request: CategoryRequest): Promise<Category>;
}
