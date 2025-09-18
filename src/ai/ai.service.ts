import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenAI } from 'openai';
import { Goal, GoalCategory, GoalDifficulty } from '../entities/goal.entity';
import { TaskType, TaskPriority } from '../entities/task.entity';

export interface TaskSuggestion {
  title: string;
  description: string;
  type: TaskType;
  priority: TaskPriority;
  estimatedHours: number;
  rewardPoints: number;
  instructions: {
    steps: string[];
    tips: string[];
    resources?: Array<{
      title: string;
      url: string;
      type: 'article' | 'video' | 'tool' | 'book';
    }>;
    checkpoints: string[];
  };
  dueDate?: Date;
}

@Injectable()
export class AiService {
  private openai: OpenAI;

  constructor(private configService: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.configService.get('OPENAI_API_KEY'),
    });
  }

  async analyzeGoalAndGenerateTasks(
    goal: Goal,
    userContext?: any,
  ): Promise<TaskSuggestion[]> {
    try {
      const prompt = this.buildGoalAnalysisPrompt(goal, userContext);
      
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `你是一个专业的目标达成教练和任务规划师。你需要分析用户的目标，并为其制定详细的、可执行的任务计划。

你的任务是：
1. 分析目标的复杂性和可行性
2. 将大目标分解为具体的、可衡量的小任务
3. 为每个任务提供详细的执行指导
4. 考虑用户的个人情况和限制条件
5. 提供鼓励性的建议和资源推荐

请以JSON格式返回任务列表，每个任务包含以下字段：
- title: 任务标题
- description: 详细描述
- type: 任务类型 (action/reflection/learning/habit/milestone)
- priority: 优先级 (low/medium/high/urgent)
- estimatedHours: 预计耗时
- rewardPoints: 奖励积分
- instructions: 执行指导（包含steps, tips, resources, checkpoints）
- daysFromNow: 建议在多少天后开始（可选）

确保任务循序渐进，从简单到复杂，并考虑用户的实际情况。`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('AI服务未返回有效内容');
      }

      const tasksData = JSON.parse(content);
      return this.parseTaskSuggestions(tasksData, goal.targetDate);
    } catch (error) {
      console.error('AI任务分析失败:', error);
      return this.generateFallbackTasks(goal);
    }
  }

  private buildGoalAnalysisPrompt(goal: Goal, userContext?: any): string {
    return `
请分析以下用户目标，并为其制定详细的任务计划：

目标信息：
- 标题: ${goal.title}
- 描述: ${goal.description}
- 类别: ${goal.category}
- 难度: ${goal.difficulty}
- 截止日期: ${goal.targetDate.toLocaleDateString()}

用户背景：
- 当前情况: ${goal.context?.currentSituation || '未提供'}
- 可用资源: ${goal.context?.resources?.join(', ') || '未提供'}
- 限制条件: ${goal.context?.constraints?.join(', ') || '未提供'}
- 动机: ${goal.context?.motivation || '未提供'}
- 过往经验: ${goal.context?.pastExperience || '未提供'}

${userContext ? `
用户个人信息：
- 职业: ${userContext.occupation || '未知'}
- 兴趣爱好: ${userContext.interests?.join(', ') || '未知'}
- 性格类型: ${userContext.personalityType || '未知'}
- 时区: ${userContext.timezone || '未知'}
` : ''}

请为这个目标制定5-8个具体的任务，确保：
1. 任务具体可执行
2. 循序渐进
3. 考虑用户的实际情况
4. 包含反思和学习环节
5. 适当的难度分布

请直接返回JSON格式的任务数组，不要包含额外的解释文字。
    `;
  }

  private parseTaskSuggestions(
    tasksData: any[],
    targetDate: Date,
  ): TaskSuggestion[] {
    return tasksData.map((task, index) => {
      let dueDate: Date | undefined;
      if (task.daysFromNow) {
        dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + task.daysFromNow);
      }

      return {
        title: task.title || `任务 ${index + 1}`,
        description: task.description || '',
        type: this.validateTaskType(task.type),
        priority: this.validateTaskPriority(task.priority),
        estimatedHours: Math.max(1, task.estimatedHours || 2),
        rewardPoints: Math.max(5, task.rewardPoints || 10),
        instructions: {
          steps: Array.isArray(task.instructions?.steps) 
            ? task.instructions.steps 
            : ['开始执行任务'],
          tips: Array.isArray(task.instructions?.tips) 
            ? task.instructions.tips 
            : [],
          resources: Array.isArray(task.instructions?.resources) 
            ? task.instructions.resources 
            : [],
          checkpoints: Array.isArray(task.instructions?.checkpoints) 
            ? task.instructions.checkpoints 
            : ['任务完成'],
        },
        dueDate,
      };
    });
  }

  private validateTaskType(type: string): TaskType {
    const validTypes = Object.values(TaskType);
    return validTypes.includes(type as TaskType) ? type as TaskType : TaskType.ACTION;
  }

  private validateTaskPriority(priority: string): TaskPriority {
    const validPriorities = Object.values(TaskPriority);
    return validPriorities.includes(priority as TaskPriority) 
      ? priority as TaskPriority 
      : TaskPriority.MEDIUM;
  }

  private generateFallbackTasks(goal: Goal): TaskSuggestion[] {
    const baseTasks = [
      {
        title: '分析目标并制定计划',
        description: '仔细分析你的目标，制定详细的实施计划',
        type: TaskType.REFLECTION,
        priority: TaskPriority.HIGH,
        estimatedHours: 2,
        rewardPoints: 15,
        instructions: {
          steps: [
            '写下你的目标详细描述',
            '分析实现目标所需的关键步骤',
            '识别可能的障碍和解决方案',
            '制定时间表和里程碑'
          ],
          tips: [
            '使用SMART原则制定具体目标',
            '考虑你的实际时间和资源限制',
            '设定合理的期望值'
          ],
          checkpoints: ['完成目标分析', '制定详细计划', '确定关键里程碑'],
        },
      },
      {
        title: '收集相关资源和信息',
        description: '研究和收集实现目标所需的资源、工具和信息',
        type: TaskType.LEARNING,
        priority: TaskPriority.MEDIUM,
        estimatedHours: 3,
        rewardPoints: 20,
        instructions: {
          steps: [
            '在网上搜索相关信息和资源',
            '咨询专家或有经验的人',
            '整理和分类收集的信息',
            '确定最有价值的资源'
          ],
          tips: [
            '使用多个信息源验证信息',
            '记录信息来源以备后续参考',
            '重点关注实用性强的资源'
          ],
          checkpoints: ['收集基础信息', '验证信息准确性', '整理资源清单'],
        },
      },
    ];

    return baseTasks;
  }

  async generateEncouragement(taskProgress: any, userStreak: number): Promise<string> {
    try {
      const prompt = `
用户当前的任务进度：已完成${taskProgress.completed}个任务，进行中${taskProgress.inProgress}个任务。
用户连续天数：${userStreak}天

请生成一条鼓励性的消息，要求：
1. 积极正面
2. 个性化，基于用户的具体情况
3. 包含具体的成就认可
4. 激励用户继续前进
5. 长度控制在50字以内

请直接返回鼓励语，不要包含其他解释。
      `;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: '你是一个温暖、支持性的教练，专门为用户提供个性化的鼓励和动机支持。',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.8,
        max_tokens: 100,
      });

      return response.choices[0]?.message?.content || '你做得很棒！继续保持这个势头！';
    } catch (error) {
      console.error('生成鼓励消息失败:', error);
      return '你的努力正在为目标铺路，继续加油！';
    }
  }

  async generateAdvice(goal: Goal, recentTasks: any[]): Promise<string> {
    try {
      const prompt = `
基于以下信息为用户提供建议：

目标: ${goal.title}
目标描述: ${goal.description}
目标进度: ${goal.metrics?.progressPercentage || 0}%

最近的任务完成情况：
${recentTasks.map(task => `- ${task.title}: ${task.status}`).join('\n')}

请提供实用的建议，帮助用户：
1. 提高执行效率
2. 克服可能的困难
3. 保持动力
4. 调整策略（如需要）

建议要具体、可执行，长度控制在100字以内。
      `;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: '你是一个经验丰富的目标达成专家，擅长为用户提供实用的建议。',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 200,
      });

      return response.choices[0]?.message?.content || '根据你的进度，建议专注于当前最重要的任务，保持每日的小进步。';
    } catch (error) {
      console.error('生成建议失败:', error);
      return '建议专注于当前最重要的任务，保持每日的小进步。';
    }
  }
}