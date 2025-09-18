import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum NotificationType {
  TASK_ASSIGNED = 'task_assigned',
  TASK_DUE = 'task_due',
  TASK_COMPLETED = 'task_completed',
  GOAL_MILESTONE = 'goal_milestone',
  GOAL_COMPLETED = 'goal_completed',
  GROUP_INVITE = 'group_invite',
  GROUP_MESSAGE = 'group_message',
  ACHIEVEMENT_UNLOCKED = 'achievement_unlocked',
  STREAK_REMINDER = 'streak_reminder',
  WEEKLY_SUMMARY = 'weekly_summary',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Column()
  title: string;

  @Column('text')
  message: string;

  @Column({ type: 'json', nullable: true })
  data: {
    taskId?: string;
    goalId?: string;
    groupId?: string;
    achievementId?: string;
    actionUrl?: string;
  };

  @Column({ type: 'boolean', default: false })
  isRead: boolean;

  @Column({ type: 'boolean', default: false })
  isEmailSent: boolean;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column('uuid')
  userId: string;

  @CreateDateColumn()
  createdAt: Date;
}