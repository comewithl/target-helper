import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Task } from '../entities/task.entity';
import { ScheduleService } from './schedule.service';
import { NotificationModule } from '../notification/notification.module';
import { TaskModule } from '../task/task.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Task]),
    NotificationModule,
    TaskModule,
  ],
  providers: [ScheduleService],
})
export class ScheduleTaskModule {}