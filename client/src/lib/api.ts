import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      // 清除token并跳转到登录页
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_data');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// API接口定义
export const authApi = {
  login: (credentials: { username: string; password: string }) =>
    api.post('/auth/login', credentials),
  
  register: (userData: { username: string; email: string; password: string }) =>
    api.post('/auth/register', userData),
  
  profile: () => api.get('/auth/profile'),
  
  updateProfile: (data: any) => api.put('/auth/profile', data),
};

export const goalsApi = {
  getGoals: (params?: any) => api.get('/goals', { params }),
  
  getGoal: (id: string) => api.get(`/goals/${id}`),
  
  createGoal: (goalData: any) => api.post('/goals', goalData),
  
  updateGoal: (id: string, data: any) => api.put(`/goals/${id}`, data),
  
  deleteGoal: (id: string) => api.delete(`/goals/${id}`),
  
  updateProgress: (id: string, progress: number) =>
    api.put(`/goals/${id}/progress`, { progress }),
};

export const tasksApi = {
  getTasks: (params?: any) => api.get('/tasks', { params }),
  
  getTask: (id: string) => api.get(`/tasks/${id}`),
  
  createTask: (taskData: any) => api.post('/tasks', taskData),
  
  updateTask: (id: string, data: any) => api.put(`/tasks/${id}`, data),
  
  completeTask: (id: string) => api.put(`/tasks/${id}`, { status: 'completed' }),
  
  generateAITasks: (goalId: string) =>
    api.post(`/tasks/goals/${goalId}/generate`),
};

export const dashboardApi = {
  getDashboardData: () => api.get('/dashboard'),
  
  getStats: () => api.get('/dashboard/stats'),
};

export const aiApi = {
  generateTasks: (goalData: any) => api.post('/ai/generate-tasks', goalData),
  
  getAdvice: (context: any) => api.post('/ai/advice', context),
  
  analyzeGoal: (goalData: any) => api.post('/ai/analyze-goal', goalData),
};

export const groupsApi = {
  getGroups: (params?: any) => api.get('/groups', { params }),
  
  getGroup: (id: string) => api.get(`/groups/${id}`),
  
  joinGroup: (id: string) => api.post(`/groups/${id}/join`),
  
  leaveGroup: (id: string) => api.post(`/groups/${id}/leave`),
  
  getRecommendations: () => api.get('/groups/recommendations'),
};

export default api;