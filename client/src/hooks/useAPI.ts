import { useEffect } from 'react';
import { useAuthStore, useGoalsStore, useTasksStore } from '@/lib/store';
import { authApi, goalsApi, tasksApi, dashboardApi } from '@/lib/api';

// 认证相关hooks
export const useAuth = () => {
  const { user, isAuthenticated, isLoading, login, logout, setLoading } = useAuthStore();

  const signIn = async (credentials: { username: string; password: string }) => {
    setLoading(true);
    try {
      const response = await authApi.login(credentials);
      const { user, token } = response;
      
      // 保存到localStorage
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user_data', JSON.stringify(user));
      
      login(user, token);
      return { success: true, user };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.response?.data?.message || '登录失败' 
      };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (userData: { username: string; email: string; password: string }) => {
    setLoading(true);
    try {
      const response = await authApi.register(userData);
      return { success: true, data: response };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.response?.data?.message || '注册失败' 
      };
    } finally {
      setLoading(false);
    }
  };

  const signOut = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    logout();
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    signIn,
    signUp,
    signOut,
  };
};

// 目标管理hooks
export const useGoals = () => {
  const {
    goals,
    activeGoals,
    completedGoals,
    isLoading,
    error,
    setGoals,
    addGoal,
    updateGoal,
    deleteGoal,
    setLoading,
    setError,
    getGoalsByStatus,
  } = useGoalsStore();

  const fetchGoals = async (params?: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await goalsApi.getGoals(params);
      setGoals(response);
      return { success: true, data: response };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || '获取目标失败';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const createGoal = async (goalData: any) => {
    setLoading(true);
    try {
      const response = await goalsApi.createGoal(goalData);
      addGoal(response);
      return { success: true, data: response };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || '创建目标失败';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const editGoal = async (id: string, updates: any) => {
    try {
      const response = await goalsApi.updateGoal(id, updates);
      updateGoal(id, response);
      return { success: true, data: response };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || '更新目标失败';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const removeGoal = async (id: string) => {
    try {
      await goalsApi.deleteGoal(id);
      deleteGoal(id);
      return { success: true };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || '删除目标失败';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const updateProgress = async (id: string, progress: number) => {
    try {
      await goalsApi.updateProgress(id, progress);
      updateGoal(id, { progress });
      return { success: true };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || '更新进度失败';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  return {
    goals,
    activeGoals,
    completedGoals,
    isLoading,
    error,
    fetchGoals,
    createGoal,
    editGoal,
    removeGoal,
    updateProgress,
    getGoalsByStatus,
  };
};

// 任务管理hooks
export const useTasks = () => {
  const {
    tasks,
    todayTasks,
    completedToday,
    isLoading,
    error,
    setTasks,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    setLoading,
    setError,
  } = useTasksStore();

  const fetchTasks = async (params?: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await tasksApi.getTasks(params);
      setTasks(response);
      return { success: true, data: response };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || '获取任务失败';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (taskData: any) => {
    try {
      const response = await tasksApi.createTask(taskData);
      addTask(response);
      return { success: true, data: response };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || '创建任务失败';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const editTask = async (id: string, updates: any) => {
    try {
      const response = await tasksApi.updateTask(id, updates);
      updateTask(id, response);
      return { success: true, data: response };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || '更新任务失败';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const markComplete = async (id: string) => {
    try {
      await tasksApi.completeTask(id);
      completeTask(id);
      return { success: true };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || '完成任务失败';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const generateAITasks = async (goalId: string) => {
    setLoading(true);
    try {
      const response = await tasksApi.generateAITasks(goalId);
      return { success: true, data: response };
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'AI任务生成失败';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  return {
    tasks,
    todayTasks,
    completedToday,
    isLoading,
    error,
    fetchTasks,
    createTask,
    editTask,
    markComplete,
    generateAITasks,
  };
};

// 仪表板数据hooks
export const useDashboard = () => {
  const fetchDashboardData = async () => {
    try {
      const response = await dashboardApi.getDashboardData();
      return { success: true, data: response };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.response?.data?.message || '获取仪表板数据失败' 
      };
    }
  };

  const fetchStats = async () => {
    try {
      const response = await dashboardApi.getStats();
      return { success: true, data: response };
    } catch (error: any) {
      return { 
        success: false, 
        error: error.response?.data?.message || '获取统计数据失败' 
      };
    }
  };

  return {
    fetchDashboardData,
    fetchStats,
  };
};

// 自动获取数据的hook
export const useInitialData = () => {
  const { isAuthenticated } = useAuthStore();
  const { fetchGoals } = useGoals();
  const { fetchTasks } = useTasks();

  useEffect(() => {
    if (isAuthenticated) {
      fetchGoals();
      fetchTasks();
    }
  }, [isAuthenticated]);
};