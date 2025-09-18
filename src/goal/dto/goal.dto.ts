import {
  IsString,
  IsEnum,
  IsDateString,
  IsOptional,
  IsObject,
  IsArray,
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';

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

export enum GoalStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ABANDONED = 'abandoned',
}

export class CreateGoalDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsEnum(GoalCategory)
  category: GoalCategory;

  @IsEnum(GoalDifficulty)
  difficulty: GoalDifficulty;

  @IsDateString()
  targetDate: string;

  @IsOptional()
  @IsObject()
  context?: {
    currentSituation?: string;
    resources?: string[];
    constraints?: string[];
    motivation?: string;
    pastExperience?: string;
  };

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  priority?: number;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class UpdateGoalDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(GoalCategory)
  category?: GoalCategory;

  @IsOptional()
  @IsEnum(GoalDifficulty)
  difficulty?: GoalDifficulty;

  @IsOptional()
  @IsEnum(GoalStatus)
  status?: GoalStatus;

  @IsOptional()
  @IsDateString()
  targetDate?: string;

  @IsOptional()
  @IsObject()
  context?: {
    currentSituation?: string;
    resources?: string[];
    constraints?: string[];
    motivation?: string;
    pastExperience?: string;
  };

  @IsOptional()
  @IsObject()
  metrics?: {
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

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  priority?: number;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}