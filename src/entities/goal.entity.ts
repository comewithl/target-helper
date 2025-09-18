import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Task } from './task.entity';

export enum GoalStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ABANDONED = 'abandoned',
}

export enum GoalCategory {
  HEALTH = 'health',
  CAREER = 'career',
  EDUCATION = 'education',
  PERSONAL = 'personal',
  FINANCIAL = 'financial',
  RELATIONSHIP = 'relationship',
  CREATIVE = 'creative',
  SPIRITUAL = 'spiritual',
  OTHER = 'other',
}

export enum GoalDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
  EXPERT = 'expert',
}

@Entity('goals')
export class Goal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({ type: 'enum', enum: GoalCategory })
  category: GoalCategory;

  @Column({ type: 'enum', enum: GoalDifficulty })
  difficulty: GoalDifficulty;

  @Column({ type: 'enum', enum: GoalStatus, default: GoalStatus.DRAFT })
  status: GoalStatus;

  @Column({ type: 'datetime' })
  targetDate: Date;

  @Column({ type: 'datetime', nullable: true })
  startDate: Date;

  @Column({ type: 'datetime', nullable: true })
  completedDate: Date;

  @Column({ type: 'json', nullable: true })
  context: {
    currentSituation?: string;
    resources?: string[];
    constraints?: string[];
    motivation?: string;
    pastExperience?: string;
  };

  @Column({ type: 'json', nullable: true })
  metrics: {
    progressPercentage?: number;
    milestones?: Array<{
      title: string;
      completed: boolean;
      completedAt?: Date;
    }>;
    quantifiableTargets?: Array<{
      metric: string;
      target: number;
      current: number;
      unit: string;
    }>;
  };

  @Column({ type: 'int', default: 0 })
  priority: number;

  @Column({ type: 'boolean', default: false })
  isPublic: boolean;

  @Column({ type: 'text', nullable: true })
  aiAnalysis: string;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  @ManyToOne(() => User, user => user.goals, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column('uuid')
  userId: string;

  @OneToMany(() => Task, task => task.goal)
  tasks: Task[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}