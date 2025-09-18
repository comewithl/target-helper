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
import { GoalService } from './goal.service';
import { CreateGoalDto, UpdateGoalDto } from './dto/goal.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('goals')
@UseGuards(JwtAuthGuard)
export class GoalController {
  constructor(private goalService: GoalService) {}

  @Post()
  async create(
    @Request() req,
    @Body(ValidationPipe) createGoalDto: CreateGoalDto,
  ) {
    return await this.goalService.create(req.user.id, createGoalDto);
  }

  @Get()
  async findAll(@Request() req) {
    return await this.goalService.findAllByUser(req.user.id);
  }

  @Get('active')
  async findActive(@Request() req) {
    return await this.goalService.findActiveGoalsByUser(req.user.id);
  }

  @Get('public')
  async findPublic(@Query('limit') limit: string) {
    return await this.goalService.getPublicGoals(parseInt(limit) || 20);
  }

  @Get('category/:category')
  async findByCategory(
    @Param('category') category: string,
    @Query('limit') limit: string,
  ) {
    return await this.goalService.getGoalsByCategory(
      category,
      parseInt(limit) || 20,
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.goalService.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body(ValidationPipe) updateGoalDto: UpdateGoalDto,
  ) {
    return await this.goalService.update(id, req.user.id, updateGoalDto);
  }

  @Put(':id/progress')
  async updateProgress(
    @Param('id') id: string,
    @Body() body: { progressPercentage: number },
  ) {
    return await this.goalService.updateProgress(id, body.progressPercentage);
  }

  @Post(':id/milestones')
  async addMilestone(
    @Param('id') id: string,
    @Body() milestone: { title: string; completed?: boolean },
  ) {
    return await this.goalService.addMilestone(id, milestone);
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Request() req) {
    return await this.goalService.delete(id, req.user.id);
  }
}
