# Antigravity01 工作区

这是 antigravity01 的主工作目录，包含多个独立的项目工作区。

## 📁 工作区结构

```
/Users/zhai/antigravity01/
├── xiaoxiaole/          # 消消乐游戏项目（Next.js）
│   ├── app/
│   ├── components/
│   ├── package.json
│   └── ...
│
└── zjydnjbot/           # AI Agent 智能体项目（Python）
    ├── core/
    ├── tools/
    ├── config/
    └── main.py
```

## 🎮 消消乐项目 (xiaoxiaole)

Match-3 消消乐游戏，使用 Next.js + React 构建。

**运行方式**:
```bash
cd xiaoxiaole
npm run dev
# 访问 http://localhost:3000
```

## 🤖 zjydnjbot Agent

基于本地 Qwen 模型的智能助手，类似 ClaudeBot 功能。

**运行方式**:
```bash
cd zjydnjbot
source venv/bin/activate
python main.py
```

**远程服务**: 连接到 192.168.2.96 的 vLLM 和 Xinference 服务

## 📝 注意事项

- 每个项目都是独立的工作区
- 各自有独立的依赖和配置
- 可以同时运行多个项目
