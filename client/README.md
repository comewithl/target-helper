# FF14风格AI目标达成平台 - React前端

这是基于Next.js和NestJS构建的AI目标达成平台前端部分，采用Final Fantasy XIV风格设计。

## 🎨 设计特色

### FF14风格元素
- **配色方案**: 金色主题 (#C89B3C) + 深色背景
- **字体**: Cinzel (标题) + Crimson Text (正文)
- **UI元素**: 装饰角落、发光边框、渐变背景
- **动画效果**: 悬停变换、发光脉冲、粒子效果

### 组件库
- `FF14Button`: 具有发光效果的按钮组件
- `FF14Card`: 带装饰边框的卡片组件  
- `FF14ItemCard`: 游戏物品风格的卡片

## 🏗 技术栈

```json
{
  "框架": "Next.js 14 + TypeScript",
  "样式": "Tailwind CSS + Framer Motion",
  "状态管理": "Zustand",
  "HTTP请求": "Axios",
  "UI组件": "Radix UI + React Icons",
  "表单处理": "React Hook Form",
  "通知提示": "React Hot Toast"
}
```

## 📁 目录结构

```
client/
├── src/
│   ├── app/                 # Next.js 13+ App Router
│   │   ├── page.tsx        # 登录页面
│   │   ├── dashboard/      # 仪表板
│   │   └── layout.tsx      # 根布局
│   ├── components/
│   │   └── ui/             # FF14风格UI组件
│   ├── hooks/              # 自定义Hooks
│   ├── lib/
│   │   ├── api.ts          # API接口定义
│   │   └── store.ts        # Zustand状态管理
│   └── styles/
│       └── globals.css     # 全局样式
├── public/                 # 静态资源
├── tailwind.config.js      # Tailwind配置
├── next.config.mjs         # Next.js配置
└── package.json
```

## 🚀 快速开始

### 安装依赖
```bash
cd client
npm install
```

### 环境配置
创建 `.env.local` 文件：
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 开发服务器
```bash
npm run dev
```

访问 http://localhost:3001

### 构建生产版本
```bash
npm run build
npm start
```

## 🔧 主要功能

### 认证系统
- 登录/注册页面
- Token自动刷新
- 路由守卫

### 仪表板
- 角色等级和经验值
- 连续天数统计
- 活跃任务展示
- 成就系统

### 目标管理
- 创建/编辑目标
- 进度跟踪
- AI任务生成

### 状态管理
- 用户认证状态
- 目标和任务数据
- UI交互状态

## 🎯 与后端集成

### API配置
```typescript
// next.config.mjs
async rewrites() {
  return [
    {
      source: '/api/:path*',
      destination: 'http://localhost:3000/:path*',
    },
  ];
}
```

### 认证流程
1. 用户登录 → NestJS验证 → 返回JWT Token
2. 前端存储Token → 后续请求自动携带
3. Token过期 → 自动跳转登录页

### 数据同步
- Zustand管理客户端状态
- API调用自动更新Store
- 乐观更新 + 错误回滚

## 🎨 定制主题

### 颜色配置 (tailwind.config.js)
```javascript
colors: {
  ff14: {
    gold: '#C89B3C',
    darkGold: '#9A7324',
    bgDark: '#0A0A0B',
    bgCard: '#1E1E23',
    // ...更多颜色
  }
}
```

### 组件样式
```css
/* 全局FF14样式 */
.ff14-card { /* 卡片基础样式 */ }
.ff14-button { /* 按钮基础样式 */ }
.ff14-border { /* 装饰边框 */ }
```

## 🔒 安全考虑

- JWT Token安全存储
- API请求拦截器
- XSS防护
- CSRF保护

## 📱 响应式设计

- Mobile First设计
- 断点配置: sm(640px), md(768px), lg(1024px), xl(1280px)
- 触控友好的交互元素

## 🧪 测试

```bash
# 运行测试
npm test

# 测试覆盖率
npm run test:coverage
```

## 🚀 部署

### Vercel部署
```bash
npm i -g vercel
vercel
```

### Docker部署
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

## 📈 性能优化

- Next.js自动代码分割
- 图片优化 (next/image)
- 静态生成 (SSG)
- 增量静态再生 (ISR)

## 🤝 开发规范

### 组件规范
```typescript
// 组件Props接口定义
interface ComponentProps {
  className?: string;
  children: ReactNode;
}

// 使用forwardRef支持ref传递
export const Component = forwardRef<HTMLDivElement, ComponentProps>(
  ({ className, children }, ref) => {
    return <div ref={ref} className={className}>{children}</div>;
  }
);
```

### 代码风格
- TypeScript严格模式
- ESLint + Prettier
- 组件命名: PascalCase
- 文件命名: kebab-case

## 🔮 路线图

- [ ] 移动端适配优化
- [ ] PWA支持
- [ ] 多语言国际化
- [ ] 主题切换功能
- [ ] 更多FF14风格动画
- [ ] 音效系统

---

> 🌟 愿水晶指引你的编程之路！