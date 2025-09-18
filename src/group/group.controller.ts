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
import { GroupService } from './group.service';
import { CreateGroupDto, UpdateGroupDto, JoinGroupDto } from './dto/group.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('groups')
@UseGuards(JwtAuthGuard)
export class GroupController {
  constructor(private groupService: GroupService) {}

  @Post()
  async create(@Request() req, @Body(ValidationPipe) createGroupDto: CreateGroupDto) {
    return await this.groupService.create(req.user.id, createGroupDto);
  }

  @Get()
  async findAll(@Query('limit') limit: string) {
    return await this.groupService.findAll(parseInt(limit) || 20);
  }

  @Get('my')
  async findMyGroups(@Request() req) {
    return await this.groupService.findByUser(req.user.id);
  }

  @Get('recommendations')
  async getRecommendations(@Request() req) {
    return await this.groupService.recommendGroups(req.user.id);
  }

  @Get('similar-users')
  async findSimilarUsers(@Request() req) {
    return await this.groupService.findSimilarUsers(req.user.id);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.groupService.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body(ValidationPipe) updateGroupDto: UpdateGroupDto,
  ) {
    return await this.groupService.update(id, req.user.id, updateGroupDto);
  }

  @Post(':id/join')
  async join(
    @Param('id') id: string,
    @Request() req,
    @Body(ValidationPipe) joinGroupDto: JoinGroupDto,
  ) {
    return await this.groupService.joinGroup(id, req.user.id);
  }

  @Post(':id/leave')
  async leave(@Param('id') id: string, @Request() req) {
    await this.groupService.leaveGroup(id, req.user.id);
    return { message: '成功退出群组' };
  }

  @Delete(':id')
  async delete(@Param('id') id: string, @Request() req) {
    await this.groupService.delete(id, req.user.id);
    return { message: '群组已删除' };
  }
}