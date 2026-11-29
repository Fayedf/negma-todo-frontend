import type { Task, TaskApi, TaskInput } from '../types/task';

const STORAGE_KEY = 'nagma-tasks-v2';

const toDate = (daysFromNow: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
};

const seedTasks = (): Task[] => {
  const now = new Date().toISOString();
  return [
    {
      id: 'demo-1',
      title: 'مراجعة خطة الأسبوع',
      description: 'تحديد أهم ثلاث أولويات وترتيبها قبل بدء العمل.',
      completed: false,
      priority: 'HIGH',
      dueDate: toDate(0),
      createdAt: now,
      updatedAt: now,
      categoryId: 'cat-2',
    },
    {
      id: 'demo-2',
      title: 'إرسال ملخص الاجتماع',
      description: 'إرسال القرارات والخطوات التالية إلى الفريق.',
      completed: false,
      priority: 'MEDIUM',
      dueDate: toDate(2),
      createdAt: now,
      updatedAt: now,
      categoryId: 'cat-2',
    },
    {
      id: 'demo-3',
      title: 'تجهيز عرض المشروع',
      description: 'مراجعة الأرقام وإضافة الشريحة الختامية.',
      completed: false,
      priority: 'HIGH',
      dueDate: toDate(5),
      createdAt: now,
      updatedAt: now,
      categoryId: 'cat-1',
    },
    {
      id: 'demo-4',
      title: 'ترتيب ملفات العمل',
      description: 'أرشفة النسخ القديمة وتوحيد أسماء المجلدات.',
      completed: true,
      priority: 'LOW',
      dueDate: null,
      createdAt: now,
      updatedAt: now,
      categoryId: null,
    },
  ];
};

const wait = (ms = 160) => new Promise((resolve) => window.setTimeout(resolve, ms));

function readTasks(): Task[] {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved) as Task[];
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  const initialTasks = seedTasks();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialTasks));
  return initialTasks;
}

function writeTasks(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || `task-${Date.now()}`;
}

export const localTaskApi: TaskApi = {
  async getTasks() {
    await wait();
    return readTasks();
  },

  async createTask(input: TaskInput) {
    await wait();
    const now = new Date().toISOString();
    const task: Task = {
      id: createId(),
      ...input,
      categoryId: input.categoryId ?? null,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    writeTasks([task, ...readTasks()]);
    return task;
  },

  async updateTask(id: string, input: TaskInput) {
    await wait();
    let updatedTask: Task | undefined;
    const tasks = readTasks().map((task) => {
      if (task.id !== id) return task;
      updatedTask = {
        ...task,
        ...input,
        categoryId: input.categoryId !== undefined ? input.categoryId : task.categoryId,
        updatedAt: new Date().toISOString(),
      };
      return updatedTask;
    });
    if (!updatedTask) throw new Error('المهمة غير موجودة.');
    writeTasks(tasks);
    return updatedTask;
  },

  async setTaskCompleted(id: string, completed: boolean) {
    await wait(100);
    let updatedTask: Task | undefined;
    const tasks = readTasks().map((task) => {
      if (task.id !== id) return task;
      updatedTask = { ...task, completed, updatedAt: new Date().toISOString() };
      return updatedTask;
    });
    if (!updatedTask) throw new Error('المهمة غير موجودة.');
    writeTasks(tasks);
    return updatedTask;
  },

  async deleteTask(id: string) {
    await wait();
    writeTasks(readTasks().filter((task) => task.id !== id));
  },
};
