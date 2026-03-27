# 基于 Remotion AI 智能视频开发的小程序宣传视频

（Windows 专属 | 梯子适配 | 无超时报错 | AI Skills + 专业 UI 工作流）

严格适配你的操作流程，全程复制粘贴即可运行，解决所有网络 / 安装坑

---

## 📋 前置准备（必做）

- 安装 Node.js 20+ （ https://nodejs.org/）
- 开启你的梯子（SakuraCat，端口默认 7897）
- 安装 Git （ https://git-scm.com/）
- 安装 Trae IDE（AI 代码编辑器）
- 全程使用 PowerShell 运行命令

---

## 🚀 完整步骤（严格按顺序执行）

### 步骤 1：配置终端梯子代理（解决所有网络超时）

打开 PowerShell，直接复制运行，每次新开终端必须执行

```powershell
# 配置梯子代理（你的 SakuraCat 端口 7897）
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
```

### 步骤 2：创建 Remotion 官方项目

```powershell
# 执行官方创建命令，无魔改、无报错
npx create-video@latest
```

### 步骤 3：项目创建选项（严格按这个选，避免超时）

按照提示依次选择：

- Choose a template → Blank（默认，直接回车）
- Add TailwindCSS? → Yes
- Add agent skills? → No（核心！选 Yes 必超时，我们手动安装）

### 步骤 4：进入项目 + 安装依赖 + 启动开发服务

```powershell
# 1. 进入项目文件夹（默认名 my-video）
cd my-video

# 2. 安装项目依赖
npm i

# 3. 启动 Remotion 实时预览（先运行，后面用 AI 写代码）
npm run dev
```

✅ 启动成功：浏览器自动打开 http://localhost:3000

### 步骤 5：手动安装 Remotion 官方 AI Skills

新开一个 PowerShell 窗口，执行代理命令后，安装技能包：

```powershell
# 重新配置代理（新开终端必执行）
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"

# 进入项目
cd my-video

# 安装官方 AI 技能库（教程核心功能）
npx skills add remotion-dev/skills
```

安装时会提示选择 IDE → 输入 `trae` 并回车

### 步骤 6：安装专业级 UI 工具 ui-ux-pro-max-skill

```powershell
# 全局安装 UI 专业脚手架
npm install -g uipro-cli

# 进入你的 Remotion 项目路径
cd D:\你的项目路径\my-video

# 初始化 AI UI 工作流（绑定 Trae）
uipro init --ai trae
```

### 步骤 7：用 Trae 打开项目，调用 AI 写代码

1. 打开 Trae IDE
2. 点击 File → Open Folder，选择你的 my-video 项目文件夹
3. 在 Trae 中直接使用 AI Skills：

   输入提示词：用Remotion写一个专业级视频页面，包含动态文字、配色、动画

4. AI 自动生成 Remotion 视频代码
5. 代码自动保存到项目中

### 步骤 8：实时预览 AI 生成的视频效果

回到最初的 PowerShell 窗口，保持服务运行

```powershell
# 服务已启动，无需重复运行
# 浏览器 http://localhost:3000 会自动刷新，实时看视频效果
```

---

## ✅ 最终效果

- Remotion 开发服务正常运行
- AI Skills 安装完成，支持提示词生成视频代码
- Trae IDE 无缝联动
- 专业 UI 工具加持，生成高质量视频页面
- 全程无超时、无报错、和教程完全对齐

---

## 🛠️ 常见问题（提前避坑）

### 命令报错 ETIMEDOUT

→ 重新执行步骤 1 的代理命令

### skills 安装失败

→ 检查代理是否开启，Git 是否正常

### npm 报错

→ 删除 node_modules 重新执行 `npm i`

### Git 提交报错 nul 文件

→ 执行以下命令删除：

```powershell
Remove-Item -Path "\\?\D:\项目路径\nul" -Force
```

---

## 📚 项目结构说明

```
my-video/
├── public/              # 静态资源文件夹
│   ├── images/         # 图片资源
│   └── ...
├── src/
│   ├── Composition.tsx  # 主视频组件
│   ├── Root.tsx        # 根组件配置
│   └── ...
├── .agents/            # AI Skills 配置
│   └── skills/         # Remotion 官方技能库
├── package.json
├── remotion.config.ts
└── README.md          # 本文档
```

---

## 🎬 视频开发快速开始

### 1. 启动开发服务器

```powershell
# 配置代理（每次新开终端必做）
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"

# 进入项目
cd my-video

# 启动开发服务
npm run dev
```

### 2. 编辑视频代码

打开 `src/Composition.tsx` 文件，使用 Remotion API 编写视频内容：

```tsx
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

const MyVideo = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#fff' }}>
      <h1>我的视频标题</h1>
    </AbsoluteFill>
  );
};

export default MyVideo;
```

### 3. 实时预览

浏览器访问 http://localhost:3000 ，代码修改后自动刷新

---

## 🔧 技术栈

- **Remotion**: 使用 React 创建视频的专业框架
- **React 18**: 用户界面库
- **TypeScript**: 类型安全的 JavaScript 超集
- **TailwindCSS**: 实用优先的 CSS 框架
- **AI Skills**: AI 辅助代码生成工具
- **Trae IDE**: AI 代码编辑器

---

## 📖 学习资源

- [Remotion 官方文档](https://www.remotion.dev/)
- [Remotion GitHub](https://github.com/remotion-dev/remotion)
- [Node.js 官网](https://nodejs.org/)
- [Git 官网](https://git-scm.com/)

---

## 📝 许可证

本项目基于 MIT 许可证开源。

---

**🎉 祝您视频开发愉快！**
