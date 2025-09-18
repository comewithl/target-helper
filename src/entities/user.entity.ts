import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Goal } from './goal.entity';
import { Task } from './task.entity';
import { UserGroup } from './user-group.entity';

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export enum ThemePreference {
  LIGHT = 'light',
  DARK = 'dark',
  GAME = 'game',
  MINIMAL = 'minimal',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  avatar: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column({ type: 'json', nullable: true })
  profile: {
    age?: number;
    occupation?: string;
    interests?: string[];
    personalityType?: string;
    timezone?: string;
    language?: string;
  };

  @Column({ type: 'enum', enum: ThemePreference, default: ThemePreference.LIGHT })
  themePreference: ThemePreference;

  @Column({ type: 'json', nullable: true })
  preferences: {
    notifications: boolean;
    emailUpdates: boolean;
    publicProfile: boolean;
    shareProgress: boolean;
  };

  @Column({ type: 'int', default: 0 })
  totalPoints: number;

  @Column({ type: 'int', default: 1 })
  level: number;

  @Column({ type: 'int', default: 0 })
  streak: number;

  @Column({ type: 'datetime', nullable: true })
  lastActiveDate: Date;

  @OneToMany(() => Goal, goal => goal.user)
  goals: Goal[];

  @OneToMany(() => Task, task => task.assignedUser)
  assignedTasks: Task[];

  @ManyToMany(() => UserGroup, group => group.members)
  groups: UserGroup[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}