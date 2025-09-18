# AI目标达成任务平台

一个基于NestJS和Next.js的AI驱动目标达成平台，帮助用户设定目标、完成任务、与其他用户互动交流。

## 🌟 核心功能

### 1. 用户系统
- **用户注册/登录**：支持邮箱和用户名登录
- **个人档案**：可自定义头像、主题偏好、个人信息
- **等级系统**：基于积分的用户等级，激励用户持续参与
- **连续天数**：记录用户连续活跃天数，培养良好习惯

### 2. 目标管理
- **目标创建**：支持多种类别（健康、职业、教育等）
- **难度等级**：根据目标复杂程度设置难度
- **进度跟踪**：实时更新目标完成进度
- **里程碑设置**：将大目标分解为可达成的小里程碑
- **公开/私有**：可选择是否公开目标供他人学习

### 3. AI任务系统
- **智能分析**：AI分析用户目标并生成个性化任务
- **任务推荐**：根据用户情况和历史数据推荐合适任务
- **执行指导**：为每个任务提供详细的执行步骤和建议
- **鼓励支持**：AI生成个性化鼓励消息和建议
- **进度调整**：根据完成情况动态调整后续任务

### 4. 社群功能
- **用户匹配**：基于目标相似性推荐志同道合的用户
- **群组系统**：创建或加入相关兴趣群组
- **相互监督**：群组成员间可以互相鼓励和监督
- **经验分享**：分享成功经验和遇到的挑战

### 5. 游戏化体验
- **积分系统**：完成任务获得积分奖励
- **等级徽章**：解锁各种成就徽章
- **排行榜**：与其他用户进行友好竞争
- **主题选择**：多种界面主题适合不同用户喜好
- **成就系统**：记录用户各种里程碑成就

### 6. 智能通知
- **任务提醒**：及时提醒即将到期的任务
- **进度通知**：目标进展重要节点通知
- **社群动态**：群组活动和邀请通知
- **每周总结**：个性化的每周进展报告

## 🛠 技术架构

### 后端 (NestJS)
- **框架**：NestJS + TypeScript
- **数据库**：MySQL + TypeORM
- **认证**：JWT + Passport
- **AI集成**：OpenAI GPT-4
- **定时任务**：@nestjs/schedule
- **配置管理**：@nestjs/config

### 数据库设计
- **用户表 (users)**：用户基础信息、等级、积分、连续天数
- **目标表 (goals)**：目标详情、进度、状态
- **任务表 (tasks)**：任务信息、执行指导、奖励积分
- **群组表 (user_groups)**：群组信息、成员管理
- **通知表 (notifications)**：系统通知、用户消息

### API 端点

#### 认证相关
```
POST /auth/register     # 用户注册
POST /auth/login        # 用户登录
GET  /auth/profile      # 获取用户信息
PUT  /auth/profile      # 更新用户信息
```

#### 目标管理
```
POST   /goals           # 创建目标
GET    /goals           # 获取用户目标列表
GET    /goals/:id       # 获取目标详情
PUT    /goals/:id       # 更新目标
DELETE /goals/:id       # 删除目标
PUT    /goals/:id/progress  # 更新进度
```

#### 任务系统
```
POST /tasks/goals/:goalId          # 手动创建任务
POST /tasks/goals/:goalId/generate # AI生成任务
GET  /tasks                        # 获取用户任务
GET  /tasks/pending               # 获取待办任务
PUT  /tasks/:id                   # 更新任务状态
```

#### 社群功能
```
GET  /groups                    # 获取公开群组
POST /groups                    # 创建群组
GET  /groups/recommendations    # 获取推荐群组
POST /groups/:id/join          # 加入群组
```

#### 仪表板
```
GET /dashboard                  # 获取仪表板数据
```

## 🚀 快速开始

### 环境要求
- Node.js 16+
- MySQL 8.0+
- OpenAI API Key

### 安装步骤

1. **安装依赖**
```bash
npm install
```

2. **配置环境变量**
配置 `.env` 文件：
```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=password
DB_NAME=ai_goal_platform

# JWT 密钥
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRATION=7d

# OpenAI API 配置
OPENAI_API_KEY=your-openai-api-key-here

# 应用配置
PORT=3000
NODE_ENV=development
```

3. **创建数据库**
```sql
CREATE DATABASE ai_goal_platform;
```

4. **运行应用**
```bash
# 开发模式
npm run start:dev

# 生产模式
npm run build
npm run start:prod
```

## 🎯 使用流程

### 新用户体验流程
1. **注册账户** → 填写基础信息
2. **设置第一个目标** → 选择类别、设定截止时间
3. **AI分析生成任务** → 系统自动生成个性化任务列表
4. **开始执行任务** → 按照AI指导完成每日任务
5. **加入相关群组** → 找到志同道合的伙伴
6. **跟踪进度** → 查看仪表板了解整体进展
7. **获得成就** → 解锁徽章，升级等级

### 典型使用场景

**场景1：健身目标**
- 用户设定"3个月内减重10公斤"的目标
- AI生成任务：制定饮食计划、每日运动、记录体重等
- 系统推荐健身群组，与其他健身爱好者交流
- 每日提醒运动打卡，每周总结进展

**场景2：学习新技能**
- 用户设定"6个月学会Python编程"的目标
- AI生成学习路径：基础语法、项目实践、算法学习
- 推荐编程学习群组，参与代码分享
- 提供学习资源链接，设定阶段性测试

## 📊 数据统计与分析

### 用户画像分析
- 目标类别偏好统计
- 任务完成率分析
- 活跃时间模式识别
- 社交互动频率

### 平台运营数据
- 用户注册增长趋势
- 目标完成率统计
- 群组活跃度排名
- AI推荐准确性评估

## 🔧 开发相关

### 代码结构
```
src/
├── entities/          # 数据库实体模型
├── auth/             # 认证相关模块
├── user/             # 用户管理模块
├── goal/             # 目标管理模块
├── task/             # 任务系统模块
├── ai/               # AI服务模块
├── group/            # 群组功能模块
├── notification/     # 通知系统模块
├── dashboard/        # 仪表板模块
├── schedule/         # 定时任务模块
└── config/           # 配置文件
```

### 扩展开发
1. **添加新的目标类别**：在 `goal.entity.ts` 中扩展 `GoalCategory` 枚举
2. **自定义AI提示**：修改 `ai.service.ts` 中的提示模板
3. **新增通知类型**：扩展 `notification.entity.ts` 中的 `NotificationType`
4. **游戏化元素**：在 `dashboard.service.ts` 中添加新的徽章和成就

## 📄 许可证

本项目采用 MIT 许可证。
