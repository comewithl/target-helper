import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserGroup, GroupType, GroupStatus } from '../entities/user-group.entity';
import { User } from '../entities/user.entity';
import { Goal, GoalCategory } from '../entities/goal.entity';
import { CreateGroupDto, UpdateGroupDto } from './dto/group.dto';

@Injectable()
export class GroupService {
  constructor(
    @InjectRepository(UserGroup)
    private groupRepository: Repository<UserGroup>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Goal)
    private goalRepository: Repository<Goal>,
  ) {}

  async create(userId: string, createGroupDto: CreateGroupDto): Promise<UserGroup> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const group = this.groupRepository.create({
      ...createGroupDto,
      createdBy: userId,
      settings: {
        allowInvites: true,
        requireApproval: false,
        shareProgress: true,
        enableChat: true,
        ...createGroupDto.settings,
      },
    });

    const savedGroup = await this.groupRepository.save(group);
    
    savedGroup.members = [user];
    await this.groupRepository.save(savedGroup);

    return await this.findById(savedGroup.id);
  }

  async findAll(limit: number = 20): Promise<UserGroup[]> {
    return await this.groupRepository.find({
      where: { isPublic: true, status: GroupStatus.ACTIVE },
      relations: ['creator', 'members'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findById(id: string): Promise<UserGroup> {
    const group = await this.groupRepository.findOne({
      where: { id },
      relations: ['creator', 'members'],
    });

    if (!group) {
      throw new NotFoundException('群组不存在');
    }

    return group;
  }

  async findByUser(userId: string): Promise<UserGroup[]> {
    return await this.groupRepository
      .createQueryBuilder('group')
      .leftJoinAndSelect('group.creator', 'creator')
      .leftJoinAndSelect('group.members', 'members')
      .where('creator.id = :userId OR members.id = :userId', { userId })
      .andWhere('group.status = :status', { status: GroupStatus.ACTIVE })
      .orderBy('group.updatedAt', 'DESC')
      .getMany();
  }

  async update(id: string, userId: string, updateGroupDto: UpdateGroupDto): Promise<UserGroup> {
    const group = await this.findById(id);
    
    if (group.createdBy !== userId) {
      throw new ForbiddenException('只有群组创建者可以修改群组');
    }

    await this.groupRepository.update(id, updateGroupDto);
    return await this.findById(id);
  }

  async joinGroup(groupId: string, userId: string): Promise<UserGroup> {
    const group = await this.findById(groupId);
    const user = await this.userRepository.findOne({ where: { id: userId } });
    
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    if (group.members.some(member => member.id === userId)) {
      throw new BadRequestException('您已经是该群组成员');
    }

    if (group.members.length >= group.maxMembers) {
      throw new BadRequestException('群组成员已满');
    }

    group.members.push(user);
    await this.groupRepository.save(group);

    return await this.findById(groupId);
  }

  async leaveGroup(groupId: string, userId: string): Promise<void> {
    const group = await this.findById(groupId);
    
    if (!group.members.some(member => member.id === userId)) {
      throw new BadRequestException('您不是该群组成员');
    }

    group.members = group.members.filter(member => member.id !== userId);
    
    if (group.members.length === 0) {
      group.status = GroupStatus.ARCHIVED;
    }

    await this.groupRepository.save(group);
  }

  async recommendGroups(userId: string): Promise<UserGroup[]> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['goals'],
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const userGoalCategories = user.goals.map(goal => goal.category);
    const userInterests = user.profile?.interests || [];

    const availableGroups = await this.groupRepository
      .createQueryBuilder('group')
      .leftJoinAndSelect('group.members', 'members')
      .leftJoinAndSelect('group.creator', 'creator')
      .where('group.isPublic = :isPublic', { isPublic: true })
      .andWhere('group.status = :status', { status: GroupStatus.ACTIVE })
      .andWhere('members.id != :userId OR members.id IS NULL', { userId })
      .andWhere('group.createdBy != :userId', { userId })
      .getMany();

    const scoredGroups = availableGroups.map(group => {
      let score = 0;

      if (group.criteria?.goalCategories) {
        const matchingCategories = group.criteria.goalCategories.filter(category =>
          userGoalCategories.includes(category as GoalCategory),
        );
        score += matchingCategories.length * 3;
      }

      if (group.criteria?.interests && userInterests.length > 0) {
        const matchingInterests = group.criteria.interests.filter(interest =>
          userInterests.includes(interest),
        );
        score += matchingInterests.length * 2;
      }

      if (group.criteria?.ageRange && user.profile?.age) {
        const { min, max } = group.criteria.ageRange;
        if (user.profile.age >= min && user.profile.age <= max) {
          score += 1;
        }
      }

      if (group.members.length < group.maxMembers * 0.8) {
        score += 1;
      }

      return { group, score };
    });

    return scoredGroups
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => item.group);
  }

  async findSimilarUsers(userId: string): Promise<User[]> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['goals'],
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const userGoalCategories = user.goals.map(goal => goal.category);
    const userInterests = user.profile?.interests || [];

    const potentialMatches = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.goals', 'goals')
      .where('user.id != :userId', { userId })
      .andWhere("JSON_EXTRACT(user.preferences, '$.publicProfile') = :publicProfile", {
        publicProfile: true,
      })
      .getMany();

    const scoredUsers = potentialMatches.map(otherUser => {
      let score = 0;
      
      const otherUserCategories = otherUser.goals.map(goal => goal.category);
      const commonCategories = userGoalCategories.filter(category =>
        otherUserCategories.includes(category),
      );
      score += commonCategories.length * 3;

      if (otherUser.profile?.interests) {
        const commonInterests = userInterests.filter(interest =>
          otherUser.profile.interests.includes(interest),
        );
        score += commonInterests.length * 2;
      }

      if (user.profile?.age && otherUser.profile?.age) {
        const ageDiff = Math.abs(user.profile.age - otherUser.profile.age);
        if (ageDiff <= 5) score += 2;
        else if (ageDiff <= 10) score += 1;
      }

      return { user: otherUser, score };
    });

    return scoredUsers
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(item => item.user);
  }

  async delete(id: string, userId: string): Promise<void> {
    const group = await this.findById(id);
    
    if (group.createdBy !== userId) {
      throw new ForbiddenException('只有群组创建者可以删除群组');
    }

    group.status = GroupStatus.ARCHIVED;
    await this.groupRepository.save(group);
  }
}