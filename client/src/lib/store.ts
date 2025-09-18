import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 用户状态类型
interface User {
  id: string;
  username: string;
  email: string;
  displayName: string;
  level: number;
  experience: number;
  maxExperience: number;
  streak: number;
  totalPoints: number;
  avatar?: string;
  role: string;
  preferences?: any;
  profile?: any;
}

// 目标状态类型
interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  status: 'draft' | 'active' | 'paused' | 'completed' | 'abandoned';
  progress: number;
  targetDate: string;
  createdAt: string;
  updatedAt: string;
  tasks?: Task[];
}

// 任务状态类型
interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: number;
  deadline?: string;
  goalId: string;
  reward: number;
}

// 认证Store
interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      token: null,
      
      login: (user, token) => set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      }),
      
      logout: () => set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      }),
      
      updateUser: (userData) => set((state) => ({
        user: state.user ? { ...state.user, ...userData } : null,
      })),
      
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// 目标Store
interface GoalsStore {
  goals: Goal[];
  activeGoals: Goal[];
  completedGoals: Goal[];
  isLoading: boolean;
  error: string | null;
  
  setGoals: (goals: Goal[]) => void;
  addGoal: (goal: Goal) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  getGoalsByStatus: (status: Goal['status']) => Goal[];
}

export const useGoalsStore = create<GoalsStore>((set, get) => ({
  goals: [],
  activeGoals: [],
  completedGoals: [],
  isLoading: false,
  error: null,
  
  setGoals: (goals) => set({
    goals,
    activeGoals: goals.filter(g => g.status === 'active'),
    completedGoals: goals.filter(g => g.status === 'completed'),
  }),
  
  addGoal: (goal) => set((state) => {
    const newGoals = [...state.goals, goal];
    return {
      goals: newGoals,
      activeGoals: goal.status === 'active' 
        ? [...state.activeGoals, goal] 
        : state.activeGoals,
      completedGoals: goal.status === 'completed'
        ? [...state.completedGoals, goal]
        : state.completedGoals,
    };
  }),
  
  updateGoal: (id, updates) => set((state) => {
    const updatedGoals = state.goals.map(goal =>
      goal.id === id ? { ...goal, ...updates } : goal
    );
    return {
      goals: updatedGoals,
      activeGoals: updatedGoals.filter(g => g.status === 'active'),
      completedGoals: updatedGoals.filter(g => g.status === 'completed'),
    };
  }),
  
  deleteGoal: (id) => set((state) => ({
    goals: state.goals.filter(g => g.id !== id),
    activeGoals: state.activeGoals.filter(g => g.id !== id),
    completedGoals: state.completedGoals.filter(g => g.id !== id),
  })),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),
  
  getGoalsByStatus: (status) => {
    return get().goals.filter(goal => goal.status === status);
  },
}));

// 任务Store
interface TasksStore {
  tasks: Task[];
  todayTasks: Task[];
  completedToday: number;
  isLoading: boolean;
  error: string | null;
  
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useTasksStore = create<TasksStore>((set, get) => ({
  tasks: [],
  todayTasks: [],
  completedToday: 0,
  isLoading: false,
  error: null,
  
  setTasks: (tasks) => {
    const today = new Date().toDateString();
    const todayTasks = tasks.filter(task => 
      !task.deadline || new Date(task.deadline).toDateString() === today
    );
    const completedToday = todayTasks.filter(task => 
      task.status === 'completed'
    ).length;
    
    set({
      tasks,
      todayTasks,
      completedToday,
    });
  },
  
  addTask: (task) => set((state) => ({
    tasks: [...state.tasks, task],
    todayTasks: !task.deadline || new Date(task.deadline).toDateString() === new Date().toDateString()
      ? [...state.todayTasks, task]
      : state.todayTasks,
  })),
  
  updateTask: (id, updates) => set((state) => {
    const updatedTasks = state.tasks.map(task =>
      task.id === id ? { ...task, ...updates } : task
    );
    const today = new Date().toDateString();
    const todayTasks = updatedTasks.filter(task => 
      !task.deadline || new Date(task.deadline).toDateString() === today
    );
    const completedToday = todayTasks.filter(task => 
      task.status === 'completed'
    ).length;
    
    return {
      tasks: updatedTasks,
      todayTasks,
      completedToday,
    };
  }),
  
  deleteTask: (id) => set((state) => ({
    tasks: state.tasks.filter(t => t.id !== id),
    todayTasks: state.todayTasks.filter(t => t.id !== id),
  })),
  
  completeTask: (id) => {
    const { updateTask } = get();
    updateTask(id, { status: 'completed' });
  },
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),
}));

// UI状态Store
interface UIStore {
  sidebarOpen: boolean;
  activeModal: string | null;
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
    timestamp: number;
  }>;
  
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  addNotification: (notification: Omit<UIStore['notifications'][0], 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
}

export const useUIStore = create<UIStore>((set, get) => ({
  sidebarOpen: false,
  activeModal: null,
  notifications: [],
  
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  openModal: (modalId) => set({ activeModal: modalId }),
  
  closeModal: () => set({ activeModal: null }),
  
  addNotification: (notification) => {
    const id = Date.now().toString();
    const timestamp = Date.now();
    set((state) => ({
      notifications: [...state.notifications, { ...notification, id, timestamp }]
    }));
    
    // 5秒后自动移除通知
    setTimeout(() => {
      get().removeNotification(id);
    }, 5000);
  },
  
  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id)
  })),
}));