import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum GroupType {
  GOAL_BASED = 'goal_based',
  INTEREST_BASED = 'interest_based',
  SKILL_BASED = 'skill_based',
  LOCATION_BASED = 'location_based',
}

export enum GroupStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

@Entity('user_groups')
export class UserGroup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('text')
  description: string;

  @Column({ type: 'enum', enum: GroupType })
  type: GroupType;

  @Column({ type: 'enum', enum: GroupStatus, default: GroupStatus.ACTIVE })
  status: GroupStatus;

  @Column({ type: 'json', nullable: true })
  criteria: {
    goalCategories?: string[];
    skillLevels?: string[];
    ageRange?: { min: number; max: number };
    location?: string;
    interests?: string[];
  };

  @Column({ type: 'int', default: 10 })
  maxMembers: number;

  @Column({ type: 'boolean', default: true })
  isPublic: boolean;

  @Column({ type: 'json', nullable: true })
  settings: {
    allowInvites: boolean;
    requireApproval: boolean;
    shareProgress: boolean;
    enableChat: boolean;
  };

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @Column('uuid')
  createdBy: string;

  @ManyToMany(() => User, user => user.groups)
  @JoinTable({
    name: 'user_group_memberships',
    joinColumn: { name: 'groupId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'userId', referencedColumnName: 'id' },
  })
  members: User[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}