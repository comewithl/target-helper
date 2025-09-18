import {
  IsString,
  IsEnum,
  IsOptional,
  IsObject,
  IsNumber,
  IsBoolean,
  Min,
  Max,
  IsArray,
} from 'class-validator';

export enum GroupType {
  GOAL_BASED = 'goal_based',
  INTEREST_BASED = 'interest_based',
  SKILL_BASED = 'skill_based',
  LOCATION_BASED = 'location_based',
}

export class CreateGroupDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsEnum(GroupType)
  type: GroupType;

  @IsOptional()
  @IsObject()
  criteria?: {
    goalCategories?: string[];
    skillLevels?: string[];
    ageRange?: { min: number; max: number };
    location?: string;
    interests?: string[];
  };

  @IsOptional()
  @IsNumber()
  @Min(2)
  @Max(50)
  maxMembers?: number;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsObject()
  settings?: {
    allowInvites: boolean;
    requireApproval: boolean;
    shareProgress: boolean;
    enableChat: boolean;
  };
}

export class UpdateGroupDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsObject()
  criteria?: {
    goalCategories?: string[];
    skillLevels?: string[];
    ageRange?: { min: number; max: number };
    location?: string;
    interests?: string[];
  };

  @IsOptional()
  @IsNumber()
  @Min(2)
  @Max(50)
  maxMembers?: number;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsObject()
  settings?: {
    allowInvites: boolean;
    requireApproval: boolean;
    shareProgress: boolean;
    enableChat: boolean;
  };
}

export class JoinGroupDto {
  @IsOptional()
  @IsString()
  message?: string;
}