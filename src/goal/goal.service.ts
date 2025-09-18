import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Goal, GoalStatus, GoalCategory } from '../entities/goal.entity';
import { CreateGoalDto, UpdateGoalDto } from './dto/goal.dto';

@Injectable()
export class GoalService {
  constructor(
    @InjectRepository(Goal)
    private goalRepository: Repository<Goal>,
  ) {}

  async create(userId: string, createGoalDto: CreateGoalDto): Promise<Goal> {
    const goal = this.goalRepository.create({
      ...createGoalDto,
      userId,
      targetDate: new Date(createGoalDto.targetDate),
      metrics: {
        progressPercentage: 0,
        milestones: [],
        quantifiableTargets: [],
      },
    });

    return await this.goalRepository.save(goal);
  }

  async findAllByUser(userId: string): Promise<Goal[]> {
    return await this.goalRepository.find({
      where: { userId },
      relations: ['tasks'],
      order: { priority: 'DESC', createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Goal> {
    const goal = await this.goalRepository.findOne({
      where: { id },
      relations: ['user', 'tasks'],
    });

    if (!goal) {
      throw new NotFoundException('目标不存在');
    }

    return goal;
  }

  async findActiveGoalsByUser(userId: string): Promise<Goal[]> {
    return await this.goalRepository.find({
      where: { userId, status: GoalStatus.ACTIVE },
      relations: ['tasks'],
      order: { priority: 'DESC' },
      take: 3, // 最多3个活跃目标
    });
  }

  async update(
    id: string,
    userId: string,
    updateGoalDto: UpdateGoalDto,
  ): Promise<Goal> {
    const goal = await this.findById(id);

    if (goal.userId !== userId) {
      throw new ForbiddenException('无权限修改此目标');
    }

    const updateData: any = { ...updateGoalDto };

    if (updateGoalDto.targetDate) {
      updateData.targetDate = new Date(updateGoalDto.targetDate);
    }

    if (updateGoalDto.status === GoalStatus.ACTIVE && !goal.startDate) {
      updateData.startDate = new Date();
    }

    if (updateGoalDto.status === GoalStatus.COMPLETED && !goal.completedDate) {
      updateData.completedDate = new Date();
    }

    await this.goalRepository.update(id, updateData);
    return await this.findById(id);
  }

  async delete(id: string, userId: string): Promise<void> {
    const goal = await this.findById(id);

    if (goal.userId !== userId) {
      throw new ForbiddenException('无权限删除此目标');
    }

    await this.goalRepository.delete(id);
  }

  async updateProgress(
    goalId: string,
    progressPercentage: number,
  ): Promise<Goal> {
    const goal = await this.findById(goalId);

    goal.metrics = {
      ...goal.metrics,
      progressPercentage: Math.min(100, Math.max(0, progressPercentage)),
    };

    if (progressPercentage >= 100 && goal.status === GoalStatus.ACTIVE) {
      goal.status = GoalStatus.COMPLETED;
      goal.completedDate = new Date();
    }

    await this.goalRepository.save(goal);
    return goal;
  }

  async addMilestone(
    goalId: string,
    milestone: { title: string; completed?: boolean },
  ): Promise<Goal> {
    const goal = await this.findById(goalId);

    const newMilestone = {
      title: milestone.title,
      completed: milestone.completed || false,
      completedAt: milestone.completed ? new Date() : undefined,
    };

    goal.metrics = {
      ...goal.metrics,
      milestones: [...(goal.metrics?.milestones || []), newMilestone],
    };

    await this.goalRepository.save(goal);
    return goal;
  }

  async getPublicGoals(limit = 20): Promise<Goal[]> {
    return await this.goalRepository.find({
      where: { isPublic: true, status: GoalStatus.ACTIVE },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getGoalsByCategory(category: string, limit = 20): Promise<Goal[]> {
    // 验证category是否是有效的枚举值
    const validCategories = Object.values(GoalCategory);
    if (!validCategories.includes(category as GoalCategory)) {
      throw new BadRequestException('无效的目标类别');
    }

    return await this.goalRepository.find({
      where: {
        category: category as GoalCategory,
        isPublic: true,
        status: GoalStatus.ACTIVE,
      },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
