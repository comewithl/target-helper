import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Goal } from './goal.entity';
import { User } from './user.entity';

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  SKIPPED = 'skipped',
  OVERDUE = 'overdue',
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum TaskType {
  ACTION = 'action',
  REFLECTION = 'reflection',
  LEARNING = 'learning',
  HABIT = 'habit',
  MILESTONE = 'milestone',
}

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({ type: 'enum', enum: TaskType })
  type: TaskType;

  @Column({ type: 'enum', enum: TaskStatus, default: TaskStatus.PENDING })
  status: TaskStatus;

  @Column({ type: 'enum', enum: TaskPriority, default: TaskPriority.MEDIUM })
  priority: TaskPriority;

  @Column({ type: 'datetime', nullable: true })
  dueDate: Date;

  @Column({ type: 'datetime', nullable: true })
  startedAt: Date;

  @Column({ type: 'datetime', nullable: true })
  completedAt: Date;

  @Column({ type: 'int', default: 1 })
  estimatedHours: number;

  @Column({ type: 'int', nullable: true })
  actualHours: number;

  @Column({ type: 'int', default: 10 })
  rewardPoints: number;

  @Column({ type: 'json', nullable: true })
  instructions: {
    steps?: string[];
    tips?: string[];
    resources?: Array<{
      title: string;
      url: string;
      type: 'article' | 'video' | 'tool' | 'book';
    }>;
    checkpoints?: string[];
  };

  @Column({ type: 'text', nullable: true })
  userNotes: string;

  @Column({ type: 'text', nullable: true })
  aiGuidance: string;

  @Column({ type: 'json', nullable: true })
  feedback: {
    rating?: number;
    difficulty?: number;
    helpfulness?: number;
    comment?: string;
  };

  @Column({ type: 'boolean', default: false })
  isRepeating: boolean;

  @Column({ type: 'json', nullable: true })
  repeatConfig: {
    frequency?: 'daily' | 'weekly' | 'monthly';
    interval?: number;
    endDate?: Date;
    maxOccurrences?: number;
  };

  @ManyToOne(() => Goal, goal => goal.tasks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'goalId' })
  goal: Goal;

  @Column('uuid')
  goalId: string;

  @ManyToOne(() => User, user => user.assignedTasks, { nullable: true })
  @JoinColumn({ name: 'assignedUserId' })
  assignedUser: User;

  @Column('uuid', { nullable: true })
  assignedUserId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}