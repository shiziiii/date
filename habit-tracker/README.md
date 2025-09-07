# 习惯打卡程序

一个基于Web的个人习惯养成打卡工具，帮助用户培养良好习惯并追踪进度。

## 功能特性

- 📅 日历视图打卡界面
- 🎯 多习惯管理
- 📊 统计分析和数据可视化
- 🏆 连续打卡统计
- 💾 MySQL数据持久化存储
- 🎨 响应式设计界面

## 技术栈

### 后端
- Node.js + Express + TypeScript
- MySQL 数据库
- JWT 用户认证
- bcryptjs 密码加密

### 前端
- React 18 + TypeScript
- Vite 构建工具
- Tailwind CSS 样式框架
- Zustand 状态管理
- Recharts 图表库
- date-fns 日期处理

## 快速开始

### 环境要求
- Node.js 18+
- MySQL 8.0+

### 安装步骤

1. 克隆项目并进入目录
```bash
cd habit-tracker
```

2. 安装后端依赖
```bash
cd backend
npm install
```

3. 安装前端依赖
```bash
cd ../frontend
npm install
```

4. 配置数据库
```bash
# 创建数据库和表结构
mysql -u root -p < ../database/schema.sql
```

5. 配置环境变量
```bash
# 复制环境变量模板
cd ../backend
cp .env.example .env
# 编辑 .env 文件，设置数据库连接信息
```

### 启动开发服务器

1. 启动后端服务器
```bash
cd backend
npm run dev
```

2. 启动前端开发服务器
```bash
cd frontend
npm run dev
```

3. 访问 http://localhost:3000

## 项目结构

```
habit-tracker/
├── backend/              # 后端代码
│   ├── src/
│   │   ├── controllers/  # 控制器
│   │   ├── models/       # 数据模型
│   │   ├── routes/       # 路由定义
│   │   ├── middleware/   # 中间件
│   │   └── utils/        # 工具函数
├── frontend/             # 前端代码
│   ├── src/
│   │   ├── components/   # React组件
│   │   ├── pages/        # 页面组件
│   │   ├── hooks/        # 自定义Hook
│   │   ├── store/        # 状态管理
│   │   └── utils/        # 工具函数
└── database/             # 数据库相关
    └── schema.sql        # 数据库结构
```

## 开发命令

### 后端
- `npm run dev` - 启动开发服务器
- `npm run build` - 构建生产版本
- `npm run lint` - 代码检查
- `npm run typecheck` - 类型检查

### 前端
- `npm run dev` - 启动开发服务器
- `npm run build` - 构建生产版本
- `npm run lint` - 代码检查
- `npm run typecheck` - 类型检查

## API 文档

API接口文档将在开发完成后提供。

## 贡献指南

欢迎提交 Issues 和 Pull Requests！

## 许可证

MIT License