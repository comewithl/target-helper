import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Goal, GoalStatus } from '../entities/goal.entity';
import { Task, TaskStatus } from '../entities/task.entity';
import { UserGroup } from '../entities/user-group.entity';
import { TaskService } from '../task/task.service';
import { NotificationService } from '../notification/notification.service';
import { AiService } from '../ai/ai.service';

export interface DashboardData {
  user: {
    username: string;
    level: number;
    totalPoints: number;
    streak: number;
    avatar?: string;
    themePreference: string;
  };
  stats: {
    totalGoals: number;
    activeGoals: number;
    completedGoals: number;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    overdueeTasks: number;
  };
  progress: {
    weeklyProgress: Array<{
      date: string;
      completedTasks: number;
      points: number;
    }>;
    goalProgress: Array<{
      goalId: string;
      title: string;
      progress: number;
      category: string;
    }>;
  };
  gamification: {
    nextLevelPoints: number;
    currentLevelProgress: number;
    badges: Array<{
      id: string;
      name: string;
      description: string;
      icon: string;
      earned: boolean;
      progress?: number;
    }>;
    achievements: Array<{
      id: string;
      title: string;
      description: string;
      points: number;
      unlockedAt: Date;
    }>;
  };
  recommendations: {
    dailyTasks: Task[];
    suggestedGroups: UserGroup[];
    aiEncouragement: string;
    aiAdvice: string;
  };
  notifications: {
    unreadCount: number;
    recent: Array<{
      id: string;
      title: string;
      message: string;
      type: string;
      createdAt: Date;
    }>;
  };
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Goal)
    private goalRepository: Repository<Goal>,
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(UserGroup)
    private groupRepository: Repository<UserGroup>,
    private taskService: TaskService,
    private notificationService: NotificationService,
    private aiService: AiService,
  ) {}

  async getDashboardData(userId: string): Promise<DashboardData> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['goals', 'assignedTasks', 'groups'],
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    const [stats, progress, gamification, recommendations, notifications] = await Promise.all([
      this.getUserStats(userId),
      this.getProgressData(userId),
      this.getGamificationData(user),
      this.getRecommendations(userId),
      this.getNotificationData(userId),
    ]);

    return {
      user: {
        username: user.username,
        level: user.level,
        totalPoints: user.totalPoints,
        streak: user.streak,
        avatar: user.avatar,
        themePreference: user.themePreference,
      },
      stats,
      progress,
      gamification,
      recommendations,
      notifications,
    };
  }

  private async getUserStats(userId: string) {
    const goals = await this.goalRepository.find({ where: { userId } });
    const tasks = await this.taskRepository.find({ where: { assignedUserId: userId } });

    const now = new Date();
    const overdueTasks = tasks.filter(
      task => task.dueDate && task.dueDate < now && task.status !== TaskStatus.COMPLETED,
    );

    return {
      totalGoals: goals.length,
      activeGoals: goals.filter(g => g.status === GoalStatus.ACTIVE).length,
      completedGoals: goals.filter(g => g.status === GoalStatus.COMPLETED).length,
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.status === TaskStatus.COMPLETED).length,
      pendingTasks: tasks.filter(t => t.status === TaskStatus.PENDING).length,
      overdueeTasks: overdueTasks.length,
    };
  }

  private async getProgressData(userId: string) {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const weeklyTasks = await this.taskRepository
      .createQueryBuilder('task')
      .where('task.assignedUserId = :userId', { userId })
      .andWhere('task.completedAt >= :weekAgo', { weekAgo: oneWeekAgo })
      .andWhere('task.status = :status', { status: TaskStatus.COMPLETED })
      .orderBy('task.completedAt', 'ASC')
      .getMany();

    const weeklyProgress: Array<{
      date: string;
      completedTasks: number;
      points: number;
    }> = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayTasks = weeklyTasks.filter(task => {
        const taskDate = task.completedAt.toISOString().split('T')[0];
        return taskDate === dateStr;
      });

      weeklyProgress.push({
        date: dateStr,
        completedTasks: dayTasks.length,
        points: dayTasks.reduce((sum, task) => sum + task.rewardPoints, 0),
      });
    }

    const activeGoals = await this.goalRepository.find({
      where: { userId, status: GoalStatus.ACTIVE },
      relations: ['tasks'],
    });

    const goalProgress = activeGoals.map(goal => ({
      goalId: goal.id,
      title: goal.title,
      progress: goal.metrics?.progressPercentage || 0,
      category: goal.category,
    }));

    return { weeklyProgress, goalProgress };
  }

  private async getGamificationData(user: User) {
    const currentLevelPoints = (user.level - 1) * 100;
    const nextLevelPoints = user.level * 100;
    const currentLevelProgress = ((user.totalPoints - currentLevelPoints) / 100) * 100;

    const badges = this.generateBadges(user);
    const achievements = this.generateAchievements(user);

    return {
      nextLevelPoints: nextLevelPoints - user.totalPoints,
      currentLevelProgress,
      badges,
      achievements,
    };
  }

  private generateBadges(user: User) {
    const badges = [
      {
        id: 'first_goal',
        name: '首个目标',
        description: '创建你的第一个目标',
        icon: '🎯',
        earned: user.goals.length > 0,
      },
      {
        id: 'task_master',
        name: '任务达人',
        description: '完成100个任务',
        icon: '✅',
        earned: user.assignedTasks.filter(t => t.status === TaskStatus.COMPLETED).length >= 100,
        progress: Math.min(
          100,
          user.assignedTasks.filter(t => t.status === TaskStatus.COMPLETED).length,
        ),
      },
      {
        id: 'streak_warrior',
        name: '连击勇士',
        description: '连续30天保持活跃',
        icon: '🔥',
        earned: user.streak >= 30,
        progress: Math.min(100, (user.streak / 30) * 100),
      },
      {
        id: 'social_butterfly',
        name: '社交达人',
        description: '加入5个群组',
        icon: '👥',
        earned: user.groups.length >= 5,
        progress: Math.min(100, (user.groups.length / 5) * 100),
      },
      {
        id: 'level_master',
        name: '等级大师',
        description: '达到10级',
        icon: '⭐',
        earned: user.level >= 10,
        progress: Math.min(100, (user.level / 10) * 100),
      },
    ];

    return badges;
  }

  private generateAchievements(user: User) {
    const achievements = [];

    if (user.goals.length > 0) {
      achievements.push({
        id: 'first_goal_created',
        title: '目标启航',
        description: '创建了第一个目标',
        points: 10,
        unlockedAt: user.createdAt,
      });
    }

    if (user.streak >= 7) {
      achievements.push({
        id: 'week_streak',
        title: '一周坚持',
        description: '连续一周保持活跃',
        points: 25,
        unlockedAt: new Date(), // 这里应该是实际解锁时间
      });
    }

    if (user.totalPoints >= 500) {
      achievements.push({
        id: 'point_collector',
        title: '积分收集者',
        description: '累计获得500积分',
        points: 50,
        unlockedAt: new Date(),
      });
    }

    return achievements;
  }

  private async getRecommendations(userId: string) {
    const [dailyTasks, user] = await Promise.all([
      this.taskService.generateDailyTasks(userId),
      this.userRepository.findOne({
        where: { id: userId },
        relations: ['goals', 'assignedTasks'],
      }),
    ]);

    const suggestedGroups = await this.groupRepository
      .createQueryBuilder('group')
      .leftJoinAndSelect('group.members', 'members')
      .where('group.isPublic = :isPublic', { isPublic: true })
      .andWhere('members.id != :userId OR members.id IS NULL', { userId })
      .orderBy('RAND()')
      .take(3)
      .getMany();

    const taskProgress = await this.taskService.getTaskProgress(userId);
    const recentTasks = user.assignedTasks.slice(0, 5);

    const [aiEncouragement, aiAdvice] = await Promise.all([
      this.aiService.generateEncouragement(taskProgress, user.streak),
      user.goals.length > 0 
        ? this.aiService.generateAdvice(user.goals[0], recentTasks)
        : Promise.resolve('开始设定你的第一个目标，开启成长之旅！'),
    ]);

    return {
      dailyTasks: dailyTasks.slice(0, 3),
      suggestedGroups,
      aiEncouragement,
      aiAdvice,
    };
  }

  private async getNotificationData(userId: string) {
    const [unreadCount, recentNotifications] = await Promise.all([
      this.notificationService.getUnreadCount(userId),
      this.notificationService.findByUser(userId, 5),
    ]);

    return {
      unreadCount,
      recent: recentNotifications.map(notification => ({
        id: notification.id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        createdAt: notification.createdAt,
      })),
    };
  }
}