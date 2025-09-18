import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from '../entities/task.entity';
import { AiService } from '../ai/ai.service';
import { GoalService } from '../goal/goal.service';
import { UserService } from '../user/user.service';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    private aiService: AiService,
    private goalService: GoalService,
    private userService: UserService,
  ) {}

  async create(goalId: string, createTaskDto: CreateTaskDto): Promise<Task> {
    const goal = await this.goalService.findById(goalId);
    
    const task = this.taskRepository.create({
      ...createTaskDto,
      goalId,
      assignedUserId: goal.userId,
      dueDate: createTaskDto.dueDate ? new Date(createTaskDto.dueDate) : undefined,
    });

    return await this.taskRepository.save(task);
  }

  async generateTasksForGoal(goalId: string): Promise<Task[]> {
    const goal = await this.goalService.findById(goalId);
    const user = await this.userService.findById(goal.userId);
    
    const taskSuggestions = await this.aiService.analyzeGoalAndGenerateTasks(
      goal,
      user?.profile,
    );

    const tasks: Task[] = [];
    
    for (const suggestion of taskSuggestions) {
      const task = this.taskRepository.create({
        ...suggestion,
        goalId,
        assignedUserId: goal.userId,
        aiGuidance: `AI生成的任务，基于目标"${goal.title}"的分析`,
      });
      
      const savedTask = await this.taskRepository.save(task);
      tasks.push(savedTask);
    }

    return tasks;
  }

  async findByGoal(goalId: string): Promise<Task[]> {
    return await this.taskRepository.find({
      where: { goalId },
      order: { priority: 'DESC', createdAt: 'ASC' },
    });
  }

  async findByUser(userId: string): Promise<Task[]> {
    return await this.taskRepository.find({
      where: { assignedUserId: userId },
      relations: ['goal'],
      order: { dueDate: 'ASC', priority: 'DESC' },
    });
  }

  async findPendingByUser(userId: string): Promise<Task[]> {
    return await this.taskRepository.find({
      where: { 
        assignedUserId: userId, 
        status: TaskStatus.PENDING 
      },
      relations: ['goal'],
      order: { priority: 'DESC', dueDate: 'ASC' },
    });
  }

  async findById(id: string): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['goal', 'assignedUser'],
    });

    if (!task) {
      throw new NotFoundException('任务不存在');
    }

    return task;
  }

  async update(id: string, userId: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const task = await this.findById(id);
    
    if (task.assignedUserId !== userId) {
      throw new ForbiddenException('无权限修改此任务');
    }

    const updateData: any = { ...updateTaskDto };
    
    if (updateTaskDto.dueDate) {
      updateData.dueDate = new Date(updateTaskDto.dueDate);
    }

    if (updateTaskDto.status === TaskStatus.IN_PROGRESS && !task.startedAt) {
      updateData.startedAt = new Date();
    }

    if (updateTaskDto.status === TaskStatus.COMPLETED && !task.completedAt) {
      updateData.completedAt = new Date();
      
      await this.userService.addPoints(userId, task.rewardPoints);
      await this.userService.updateStreak(userId, true);
    }

    await this.taskRepository.update(id, updateData);
    return await this.findById(id);
  }

  async delete(id: string, userId: string): Promise<void> {
    const task = await this.findById(id);
    
    if (task.assignedUserId !== userId) {
      throw new ForbiddenException('无权限删除此任务');
    }

    await this.taskRepository.delete(id);
  }

  async getTasksWithDeadline(days: number = 3): Promise<Task[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    return await this.taskRepository
      .createQueryBuilder('task')
      .where('task.dueDate <= :futureDate', { futureDate })
      .andWhere('task.status IN (:...statuses)', { 
        statuses: [TaskStatus.PENDING, TaskStatus.IN_PROGRESS] 
      })
      .leftJoinAndSelect('task.assignedUser', 'user')
      .leftJoinAndSelect('task.goal', 'goal')
      .orderBy('task.dueDate', 'ASC')
      .getMany();
  }

  async getTaskProgress(userId: string): Promise<{
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
    overdue: number;
  }> {
    const tasks = await this.findByUser(userId);
    const now = new Date();

    return {
      total: tasks.length,
      completed: tasks.filter(t => t.status === TaskStatus.COMPLETED).length,
      inProgress: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
      pending: tasks.filter(t => t.status === TaskStatus.PENDING).length,
      overdue: tasks.filter(t => 
        t.dueDate && 
        t.dueDate < now && 
        t.status !== TaskStatus.COMPLETED
      ).length,
    };
  }

  async generateDailyTasks(userId: string): Promise<Task[]> {
    const activeGoals = await this.goalService.findActiveGoalsByUser(userId);
    const dailyTasks: Task[] = [];

    for (const goal of activeGoals) {
      const existingTasks = await this.findByGoal(goal.id);
      const pendingTasks = existingTasks.filter(t => t.status === TaskStatus.PENDING);

      if (pendingTasks.length < 2) {
        const newTasks = await this.generateTasksForGoal(goal.id);
        dailyTasks.push(...newTasks.slice(0, 2 - pendingTasks.length));
      }
    }

    return dailyTasks;
  }
}