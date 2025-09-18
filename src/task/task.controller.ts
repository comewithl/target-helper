import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  ValidationPipe,
} from '@nestjs/common';
import { TaskService } from './task.service';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TaskController {
  constructor(private taskService: TaskService) {}

  @Post('goals/:goalId')
  async create(
    @Param('goalId') goalId: string,
    @Body(ValidationPipe) createTaskDto: CreateTaskDto,
  ) {
    return await this.taskService.create(goalId, createTaskDto);
  }

  @Post('goals/:goalId/generate')
  async generateTasks(@Param('goalId') goalId: string) {
    return await this.taskService.generateTasksForGoal(goalId);
  }

  @Get()
  async findByUser(@Request() req) {
    return await this.taskService.findByUser(req.user.id);
  }

  @Get('pending')
  async findPending(@Request() req) {
    return await this.taskService.findPendingByUser(req.user.id);
  }

  @Get('progress')
  async getProgress(@Request() req) {
    return await this.taskService.getTaskProgress(req.user.id);
  }

  @Get('daily')
  async generateDaily(@Request() req) {
    return await this.taskService.generateDailyTasks(req.user.id);
  }

  @Get('goals/:goalId')
  async findByGoal(@Param('goalId') goalId: string) {
    return await this.taskService.findByGoal(goalId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.taskService.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body(ValidationPipe) updateTaskDto: UpdateTaskDto,
  ) {
    return await this.taskService.update(id, req.user.id, updateTaskDto);
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Request() req) {
    return await this.taskService.delete(id, req.user.id);
  }
}