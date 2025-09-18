# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI-powered goal achievement platform built with NestJS and TypeScript. The platform helps users set goals, complete AI-generated tasks, and engage with community members for mutual support and accountability.

## Development Commands

### Core Commands
- `npm run start:dev` - Start development server with hot reload
- `npm run start:debug` - Start development server with debug mode
- `npm run build` - Build the application for production
- `npm run start:prod` - Start production server
- `npm run lint` - Run ESLint with auto-fix
- `npm run format` - Format code with Prettier

### Testing
- `npm run test` - Run unit tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:cov` - Run tests with coverage report
- `npm run test:e2e` - Run end-to-end tests
- `npm run test:debug` - Run tests in debug mode

## Architecture & Structure

### Core Modules
- **Auth Module** (`src/auth/`) - JWT-based authentication with Passport strategies
- **User Module** (`src/user/`) - User management, profiles, and preferences  
- **Goal Module** (`src/goal/`) - Goal CRUD operations and progress tracking
- **Task Module** (`src/task/`) - Task management and completion tracking
- **AI Module** (`src/ai/`) - OpenAI integration for task generation and guidance
- **Group Module** (`src/group/`) - Community features and user matching
- **Notification Module** (`src/notification/`) - System notifications and alerts
- **Dashboard Module** (`src/dashboard/`) - User analytics and progress visualization
- **Schedule Module** (`src/schedule/`) - Cron jobs and automated tasks

### Database Architecture
Uses TypeORM with MySQL. Key entities:
- **User** - Profiles, preferences, gamification data (points, level, streak)
- **Goal** - Categorized goals with status, metrics, and AI analysis
- **Task** - AI-generated or manual tasks linked to goals
- **UserGroup** - Community groups for shared interests
- **Notification** - System and user notifications

### Entity Relationships
- User → Goals (1:many) 
- Goal → Tasks (1:many)
- User ↔ UserGroup (many:many)
- User → Tasks (1:many as assignedUser)

## Key Configuration

### Environment Variables Required
```bash
# Database
DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_NAME

# Authentication  
JWT_SECRET, JWT_EXPIRATION

# AI Integration
OPENAI_API_KEY

# App Config
PORT, NODE_ENV
```

### Database Setup
- MySQL 8.0+ required
- TypeORM handles schema synchronization in development
- Entities auto-registered in `database.config.ts`

## Development Patterns

### Module Structure
Follow NestJS conventions:
```
module-name/
├── dto/           # Data transfer objects with validation
├── entities/      # TypeORM entities (if applicable)
├── module.service.ts
├── module.controller.ts
├── module.module.ts
```

### Key Conventions
- Use `class-validator` decorators for DTO validation
- Implement proper error handling with NestJS exceptions
- Use TypeORM repositories for database operations
- JWT guards protect authenticated routes
- Enum types defined in entity files for consistency

### AI Integration
- OpenAI service in `ai/ai.service.ts` handles all AI operations
- Task generation based on user goals and context
- AI analysis stored as JSON in goal entities

### Testing
- Unit tests: `*.spec.ts` files alongside source
- E2E tests: `test/*.e2e-spec.ts`
- Jest configuration in `package.json`
- Use `@nestjs/testing` for mocking services

## Important Notes

- TypeScript strict mode partially disabled for rapid development
- Database synchronize enabled in development only
- Cookie parser middleware configured for session handling
- Scheduled tasks managed by `@nestjs/schedule`
- File uploads configured with size limits in environment