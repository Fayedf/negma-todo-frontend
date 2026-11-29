import type { CategoryApi } from '../types/category';
import { isMockMode } from './taskApi';
import { localCategoryApi } from './localCategoryApi';
import { remoteCategoryApi } from './remoteCategoryApi';

export const categoryApi: CategoryApi = isMockMode ? localCategoryApi : remoteCategoryApi;
