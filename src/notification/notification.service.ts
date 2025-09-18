import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from '../entities/notification.entity';
import { AiService } from '../ai/ai.service';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    private aiService: AiService,
  ) {}

  async create(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    data?: any,
  ): Promise<Notification> {
    const notification = this.notificationRepository.create({
      userId,
      type,
      title,
      message,
      data,
    });

    return await this.notificationRepository.save(notification);
  }

  async findByUser(userId: string, limit: number = 20): Promise<Notification[]> {
    return await this.notificationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findUnreadByUser(userId: string): Promise<Notification[]> {
    return await this.notificationRepository.find({
      where: { userId, isRead: false },
      order: { createdAt: 'DESC' },
    });
  }

  async markAsRead(id: string, userId: string): Promise<void> {
    await this.notificationRepository.update(
      { id, userId },
      { isRead: true },
    );
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.update(
      { userId, isRead: false },
      { isRead: true },
    );
  }

  async notifyTaskAssigned(userId: string, taskTitle: string, taskId: string): Promise<void> {
    await this.create(
      userId,
      NotificationType.TASK_ASSIGNED,
      '新任务分配',
      `您有一个新任务：${taskTitle}`,
      { taskId, actionUrl: `/tasks/${taskId}` },
    );
  }

  async notifyTaskDue(userId: string, taskTitle: string, taskId: string): Promise<void> {
    await this.create(
      userId,
      NotificationType.TASK_DUE,
      '任务即将到期',
      `任务"${taskTitle}"即将到期，请及时完成`,
      { taskId, actionUrl: `/tasks/${taskId}` },
    );
  }

  async notifyTaskCompleted(userId: string, taskTitle: string, points: number): Promise<void> {
    const encouragement = await this.aiService.generateEncouragement(
      { completed: 1, inProgress: 0 },
      0, // 这里应该传入用户当前的连续天数
    );

    await this.create(
      userId,
      NotificationType.TASK_COMPLETED,
      '任务完成！',
      `恭喜您完成任务"${taskTitle}"，获得${points}积分！${encouragement}`,
      { taskTitle, points },
    );
  }

  async notifyGoalMilestone(
    userId: string,
    goalTitle: string,
    milestone: string,
    goalId: string,
  ): Promise<void> {
    await this.create(
      userId,
      NotificationType.GOAL_MILESTONE,
      '目标里程碑达成',
      `您在目标"${goalTitle}"中达成了里程碑：${milestone}`,
      { goalId, milestone, actionUrl: `/goals/${goalId}` },
    );
  }

  async notifyGoalCompleted(userId: string, goalTitle: string, goalId: string): Promise<void> {
    await this.create(
      userId,
      NotificationType.GOAL_COMPLETED,
      '🎉 目标达成！',
      `恭喜您成功完成目标"${goalTitle}"！您的坚持和努力得到了回报！`,
      { goalId, actionUrl: `/goals/${goalId}` },
    );
  }

  async notifyGroupInvite(
    userId: string,
    groupName: string,
    groupId: string,
    inviterName: string,
  ): Promise<void> {
    await this.create(
      userId,
      NotificationType.GROUP_INVITE,
      '群组邀请',
      `${inviterName}邀请您加入群组"${groupName}"`,
      { groupId, inviterName, actionUrl: `/groups/${groupId}` },
    );
  }

  async notifyStreakReminder(userId: string, streak: number): Promise<void> {
    const message = streak > 0
      ? `您已连续${streak}天保持活跃！继续保持这个好习惯！`
      : '别忘了今天的任务！保持每日进步的好习惯。';

    await this.create(
      userId,
      NotificationType.STREAK_REMINDER,
      '连续天数提醒',
      message,
      { streak, actionUrl: '/dashboard' },
    );
  }

  async notifyWeeklySummary(
    userId: string,
    summary: {
      completedTasks: number;
      totalPoints: number;
      activeGoals: number;
      achievements: string[];
    },
  ): Promise<void> {
    const message = `本周您完成了${summary.completedTasks}个任务，获得${summary.totalPoints}积分，有${summary.activeGoals}个活跃目标。继续保持！`;

    await this.create(
      userId,
      NotificationType.WEEKLY_SUMMARY,
      '每周总结',
      message,
      { ...summary, actionUrl: '/progress' },
    );
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.notificationRepository.delete({ id, userId });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return await this.notificationRepository.count({
      where: { userId, isRead: false },
    });
  }
}