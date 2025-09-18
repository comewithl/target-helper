import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, ThemePreference } from '../entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(userData: {
    username: string;
    email: string;
    password: string;
    avatar?: string;
  }): Promise<User> {
    const user = this.userRepository.create({
      ...userData,
      preferences: {
        notifications: true,
        emailUpdates: true,
        publicProfile: false,
        shareProgress: true,
      },
    });
    return await this.userRepository.save(user);
  }

  async findById(id: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { id },
      relations: ['goals', 'assignedTasks', 'groups'],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { email } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { username } });
  }

  async findByEmailOrUsername(
    email: string,
    username: string,
  ): Promise<User | null> {
    return await this.userRepository.findOne({
      where: [{ email }, { username }],
    });
  }

  async updateLastActive(userId: string): Promise<void> {
    await this.userRepository.update(userId, {
      lastActiveDate: new Date(),
    });
  }

  async updateProfile(
    userId: string,
    updateData: {
      avatar?: string;
      profile?: any;
      themePreference?: ThemePreference;
      preferences?: any;
    },
  ): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    await this.userRepository.update(userId, updateData);
    return await this.findById(userId);
  }

  async addPoints(userId: string, points: number): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const newPoints = user.totalPoints + points;
    const newLevel = Math.floor(newPoints / 100) + 1;

    await this.userRepository.update(userId, {
      totalPoints: newPoints,
      level: newLevel,
    });

    return await this.findById(userId);
  }

  async updateStreak(userId: string, increment: boolean = true): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    const today = new Date();
    const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;
    
    let newStreak = user.streak;
    
    if (increment) {
      if (!lastActive || this.getDaysDifference(lastActive, today) === 1) {
        newStreak += 1;
      } else if (this.getDaysDifference(lastActive, today) > 1) {
        newStreak = 1;
      }
    } else {
      newStreak = 0;
    }

    await this.userRepository.update(userId, {
      streak: newStreak,
      lastActiveDate: today,
    });

    return await this.findById(userId);
  }

  private getDaysDifference(date1: Date, date2: Date): number {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((date2.getTime() - date1.getTime()) / oneDay));
  }
}