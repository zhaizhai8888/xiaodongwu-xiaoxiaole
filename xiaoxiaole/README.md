# 🎮 小动物消消乐游戏

一个使用 Next.js 开发的网页版 Match-3 消除游戏，具有精美的 UI 设计、沉浸式音效系统和丰富的道具系统。

![游戏截图](https://img.shields.io/badge/Game-Match--3-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-14.2.0-black)
![React](https://img.shields.io/badge/React-18-blue)

## ✨ 核心特性

### 🎯 游戏玩法
- **8x8 棋盘**：经典的消除游戏布局
- **6种可爱小动物**：🐶 狗狗、🐱 猫咪、🐰 兔子、🐻 小熊、🐷 小猪、🐦 小鸟
- **拖拽交换**：直观的拖拽操作，支持鼠标和触屏
- **连击系统**：连续消除获得额外加成（每次连击 +20% 分数）
- **步数限制**：30步内尽可能获得高分

### 🎨 视觉效果
- **玻璃拟态设计**：现代化的毛玻璃效果 UI
- **流畅动画**：爆炸、消除、重力下落、填充等多种动画
- **拖拽可视化**：渐变箭头指示器，实时显示拖拽方向
- **光晕效果**：选中小动物时的高亮和光晕特效

### 🎵 音效系统
- **自然环境音背景音乐**：
  - 🌬️ 轻风层：持续的低频环境音
  - 💧 细流层：中频流动感音效（LFO 调制）
  - 🐦 偶尔点缀：高音水滴或鸟鸣效果
- **游戏音效**：
  - 消除音效：三声渐升铃音
  - 交换音效：柔和滑音
  - 炸弹音效：低频隆隆声
  - 道具音效：上升和弦
- **音量控制**：一键静音/取消静音

### 💣 道具系统
- **💣 炸弹**（200分）：消除周围 3x3 区域
- **🌈 彩虹**（300分）：消除所有相同类型的小动物
- **🚀 火箭**（250分）：消除整行或整列
- **🔀 洗牌**（150分）：重新打乱棋盘

### 🏆 游戏模式
- **游客模式**：无需注册，成绩保存在本地浏览器
- **排行榜**：显示最高分前 10 名

## 🚀 快速开始

### 环境要求
- Node.js 14.x 或更高版本
- npm 或 yarn 包管理器

### 安装步骤

1. **克隆或解压项目**
```bash
cd antigravity01
```

2. **安装依赖**
```bash
npm install
```

3. **启动开发服务器**
```bash
npm run dev
```

4. **访问游戏**
打开浏览器访问：`http://localhost:3000`

## 📦 项目打包

### 开发模式运行
```bash
npm run dev
```
游戏将在 `http://localhost:3000` 上运行

### 生产环境构建
```bash
npm run build
```
构建完成后，生成的文件将位于 `.next` 目录

### 启动生产服务器
```bash
npm run build
npm start
```

### 导出静态网站（可选）
如需导出为纯静态 HTML 网站：

1. 修改 `next.config.js`：
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
}

module.exports = nextConfig
```

2. 运行导出命令：
```bash
npm run build
```

导出的静态文件将位于 `out` 目录，可直接部署到任何静态网站托管服务。

## 📁 项目结构

```
antigravity01/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # 根布局
│   ├── page.tsx                 # 主页（游戏入口）
│   ├── page.module.css          # 主页样式
│   ├── globals.css              # 全局样式和主题变量
│   ├── game/                    # 游戏页面
│   │   ├── page.jsx            # 游戏主页面
│   │   └── game.module.css     # 游戏页面样式
│   └── leaderboard/             # 排行榜页面
│       ├── page.jsx            # 排行榜主页面
│       └── leaderboard.module.css
├── components/                   # React 组件
│   ├── GameBoard.jsx            # 游戏棋盘组件（核心游戏逻辑）
│   └── GameBoard.module.css     # 棋盘样式
├── lib/                         # 工具库和游戏逻辑
│   ├── gameLogic.js            # 游戏核心逻辑（匹配检测、重力等）
│   ├── audioManager.js         # 音效管理器
│   └── powerUps.js             # 道具系统
├── public/                      # 静态资源
├── package.json                 # 项目依赖
├── next.config.js              # Next.js 配置
└── README.md                    # 项目说明文档
```

## 🎮 游戏操作指南

### 基础操作
1. **开始游戏**：点击主页的"开始游戏"或"游客模式"按钮
2. **交换小动物**：
   - 鼠标：按住小动物并拖拽到相邻位置
   - 触屏：触摸并拖动小动物
3. **查看渐变箭头**：拖拽时会显示金色到粉色的指示箭头

### 使用道具
1. **选择道具**：点击棋盘上方的道具图标
2. **使用道具**：点击棋盘上任意小动物
3. **购买道具**：点击道具右侧的 "+" 按钮（需消耗分数）

### 音效控制
- 点击右上角的 🔊/🔇 图标切换静音

## 🛠️ 技术栈

- **框架**：Next.js 14.2.0 (React 18)
- **样式**：Vanilla CSS (CSS Modules)
- **音效**：Web Audio API
- **状态管理**：React Hooks (useState, useEffect, useCallback)
- **数据存储**：localStorage（游客模式）

## 🎯 游戏规则

1. **消除规则**：横向或纵向匹配 3 个或更多相同的小动物即可消除
2. **得分规则**：
   - 3个匹配：10分
   - 4个匹配：30分（+10分奖励）
   - 5个匹配：60分（+20分奖励）
   - 连击加成：每次连击额外 +20% 分数
3. **胜负判定**：
   - 步数用尽时游戏结束
   - 无可用移动时游戏结束

## 🚢 部署建议

### Vercel (推荐)
1. 将项目推送到 GitHub
2. 在 [Vercel](https://vercel.com) 导入项目
3. 自动部署完成

### Netlify
```bash
npm run build
# 将 .next 目录部署到 Netlify
```

### 静态托管
```bash
# 导出静态文件
npm run build
# 将 out 目录部署到任何静态托管服务
```

## 🔮 未来计划

- [ ] 用户注册和登录系统（NextAuth.js）
- [ ] 数据库集成（SQLite + Prisma）
- [ ] 更多游戏模式（限时模式、无限模式）
- [ ] 特殊障碍物和道具
- [ ] 关卡系统
- [ ] 移动端适配优化
- [ ] PWA 支持（离线游戏）

## 📝 版本历史

### v1.0.0 (当前版本)
- ✅ 基础消除游戏功能
- ✅ 小动物主题替换
- ✅ 拖拽交换机制
- ✅ 道具系统（炸弹、彩虹、火箭、洗牌）
- ✅ 自然环境音背景音乐
- ✅ 连击系统和奖励机制
- ✅ 游客模式和本地排行榜
- ✅ 拖拽箭头可视化

## 📄 许可证

本项目仅供学习和个人使用。

## 🙏 致谢

- 游戏灵感来源于经典的 Match-3 游戏
- 使用 [Next.js](https://nextjs.org/) 框架
- Emoji 由系统原生提供

---

**享受游戏！🎉** 如有问题或建议，欢迎反馈。
