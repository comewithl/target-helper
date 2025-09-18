import {
  IsString,
  IsEnum,
  IsOptional,
  IsDateString,
  IsNumber,
  IsObject,
  Min,
  IsBoolean,
} from 'class-validator';

export enum TaskType {
  ACTION = 'action',
  REFLECTION = 'reflection',
  LEARNING = 'learning',
  HABIT = 'habit',
  MILESTONE = 'milestone',
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  SKIPPED = 'skipped',
  OVERDUE = 'overdue',
}

export class CreateTaskDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsEnum(TaskType)
  type: TaskType;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  estimatedHours?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  rewardPoints?: number;

  @IsOptional()
  @IsObject()
  instructions?: {
    steps?: string[];
    tips?: string[];
    resources?: Array<{
      title: string;
      url: string;
      type: 'article' | 'video' | 'tool' | 'book';
    }>;
    checkpoints?: string[];
  };

  @IsOptional()
  @IsBoolean()
  isRepeating?: boolean;

  @IsOptional()
  @IsObject()
  repeatConfig?: {
    frequency?: 'daily' | 'weekly' | 'monthly';
    interval?: number;
    endDate?: string;
    maxOccurrences?: number;
  };
}

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  actualHours?: number;

  @IsOptional()
  @IsString()
  userNotes?: string;

  @IsOptional()
  @IsObject()
  feedback?: {
    rating?: number;
    difficulty?: number;
    helpfulness?: number;
    comment?: string;
  };
}