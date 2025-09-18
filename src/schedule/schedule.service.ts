import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Task, TaskStatus } from '../entities/task.entity';
import { NotificationService } from '../notification/notification.service';
import { TaskService } from '../task/task.service';

@Injectable()
export class ScheduleService {
  private readonly logger = new Logger(ScheduleService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    private notificationService: NotificationService,
    private taskService: TaskService,
  ) {}

  @Cron('0 9 * * *') // 每天早上9点
  async sendDailyReminders() {
    this.logger.log('开始发送每日提醒...');
    
    const users = await this.userRepository
      .createQueryBuilder('user')
      .where("JSON_EXTRACT(user.preferences, '$.notifications') = :notifications", {
        notifications: true,
      })
      .getMany();

    for (const user of users) {
      try {
        const dueTasks = await this.taskService.getTasksWithDeadline(1);
        const userDueTasks = dueTasks.filter(task => task.assignedUserId === user.id);

        for (const task of userDueTasks) {
          await this.notificationService.notifyTaskDue(
            user.id,
            task.title,
            task.id,
          );
        }

        await this.notificationService.notifyStreakReminder(
          user.id,
          user.streak,
        );

        await this.taskService.generateDailyTasks(user.id);
      } catch (error) {
        this.logger.error(`发送用户 ${user.id} 的每日提醒失败:`, error);
      }
    }

    this.logger.log('每日提醒发送完成');
  }

  @Cron('0 20 * * 0') // 每周日晚上8点
  async sendWeeklySummary() {
    this.logger.log('开始生成每周总结...');

    const users = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.goals', 'goals')
      .leftJoinAndSelect('user.assignedTasks', 'assignedTasks')
      .where("JSON_EXTRACT(user.preferences, '$.emailUpdates') = :emailUpdates", {
        emailUpdates: true,
      })
      .getMany();

    for (const user of users) {
      try {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const weeklyTasks = user.assignedTasks.filter(
          task => task.completedAt && task.completedAt >= oneWeekAgo,
        );

        const completedTasks = weeklyTasks.filter(
          task => task.status === TaskStatus.COMPLETED,
        );

        const totalPoints = completedTasks.reduce(
          (sum, task) => sum + task.rewardPoints,
          0,
        );

        const activeGoals = user.goals.filter(
          goal => goal.status === 'active',
        ).length;

        await this.notificationService.notifyWeeklySummary(user.id, {
          completedTasks: completedTasks.length,
          totalPoints,
          activeGoals,
          achievements: [], // 这里可以添加成就计算逻辑
        });
      } catch (error) {
        this.logger.error(`生成用户 ${user.id} 的每周总结失败:`, error);
      }
    }

    this.logger.log('每周总结生成完成');
  }

  @Cron('0 0 * * *') // 每天午夜
  async updateOverdueTasks() {
    this.logger.log('开始更新过期任务状态...');

    const now = new Date();
    
    await this.taskRepository
      .createQueryBuilder()
      .update(Task)
      .set({ status: TaskStatus.OVERDUE })
      .where('dueDate < :now', { now })
      .andWhere('status IN (:...statuses)', {
        statuses: [TaskStatus.PENDING, TaskStatus.IN_PROGRESS],
      })
      .execute();

    this.logger.log('过期任务状态更新完成');
  }

  @Cron('0 0 1 * *') // 每月1号午夜
  async cleanupOldNotifications() {
    this.logger.log('开始清理旧通知...');

    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const result = await this.notificationService['notificationRepository']
      .createQueryBuilder()
      .delete()
      .where('createdAt < :date', { date: threeMonthsAgo })
      .andWhere('isRead = :isRead', { isRead: true })
      .execute();

    this.logger.log(`清理了 ${result.affected} 条旧通知`);
  }
}