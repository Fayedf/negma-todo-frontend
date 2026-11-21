import type { TaskApi } from '../types/task';
import { localTaskApi } from './localTaskApi';
import { remoteTaskApi } from './remoteTaskApi';

export const isMockMode = import.meta.env.VITE_USE_MOCK_API !== 'false';
export const taskApi: TaskApi = isMockMode ? localTaskApi : remoteTaskApi;
