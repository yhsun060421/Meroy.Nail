# Meroy.Nail 微信小程序 - 界面设计文件

## 概述

本目录包含了 Meroy.Nail 美甲小程序所有前端界面的 Pencil.dev 设计文件 (.pen)。这些是 JSON 格式的设计文件，可以在 VSCode 中通过 Pencil 扩展进行查看和编辑。

## 文件映射表

| .pen 文件 | 对应小程序页面 | 页面路径 | 说明 |
|-----------|---------------|----------|------|
| [home.pen](home.pen) | 首页 - 门店信息与预约 | `miniprogram/pages/home/index.wxml` | 包含门店信息、地图、预约日历 |
| [index.pen](index.pen) | 款式馆 - 美甲作品列表 | `miniprogram/pages/index/index.wxml` | 瀑布流展示美甲款式 |
| [user.pen](user.pen) | 用户中心 | `miniprogram/pages/user/index.wxml` | 包含登录/未登录状态、菜单列表 |
| [reserve.pen](reserve.pen) | 预约页 | `miniprogram/subpkg-functional/pages/reserve/index.wxml` | 选择预约日期和时间 |
| [detail.pen](detail.pen) | 款式详情页 | `miniprogram/subpkg-functional/pages/detail/index.wxml` | 查看款式大图和详情 |
| [works-index.pen](works-index.pen) | 作品管理页 | `miniprogram/subpkg-admin/pages/works/index.wxml` | 管理员管理作品列表 |
| [works-edit.pen](works-edit.pen) | 作品编辑页 | `miniprogram/subpkg-admin/pages/works/edit.wxml` | 编辑已有作品信息 |
| [admin.pen](admin.pen) | 管理后台 | `miniprogram/subpkg-admin/pages/admin/index.wxml` | 预约管理、日期管理 |

## 设计规范

### 主题色
- 主色调：`#FF69B4` (粉色)
- 辅助色：`#FFB6C1` (浅粉色)
- 背景色：`#FFF5F7` (淡粉背景)
- 成功色：`#4CAF50` (绿色)
- 警告色：`#FFA500` (橙色)
- 错误色：`#FF4444` (红色)

### 布局尺寸
- 屏幕宽度：375px
- 屏幕高度：812px (iPhone X)
- 间距标准：15px, 20px
- 圆角标准：8px, 12px, 16px, 25px

### 字体规范
- 大标题：18-24px, 粗体
- 中标题：14-16px, 粗体
- 正文：13-14px, 常规
- 辅助文字：10-12px, 浅色

## 如何使用

### 1. 安装 Pencil VSCode 扩展

1. 打开 VSCode
2. 点击左侧扩展图标
3. 搜索 **Pencil** (发布者: High Agency)
4. 点击安装

### 2. 打开设计文件

- 在 VSCode 中直接打开 `.pen` 文件
- 或点击 Pencil 图标选择 "New .pen file"
- 文件会以可视化画布形式展示

### 3. 编辑设计

- 直接在画布上拖拽元素
- 右侧面板可修改属性
- 支持实时预览
- 修改自动保存到 `.pen` 文件

### 4. 映射到小程序

1. 根据 `.pen` 文件中的设计结构
2. 修改对应的小程序 `wxml` 文件
3. 调整 `wxss` 样式文件以匹配设计

## .pen 文件格式

`.pen` 文件是 JSON 格式的设计文件，包含：

```json
{
  "version": "1.0.0",
  "type": "pencil/design",
  "metadata": {
    "name": "页面名称",
    "canvas": {
      "width": 375,
      "height": 812
    }
  },
  "theme": {
    "colors": {},
    "spacing": {},
    "borderRadius": {}
  },
  "screens": [
    {
      "id": "screen-id",
      "name": "屏幕名称",
      "elements": [...]
    }
  ]
}
```

## 界面结构说明

### 首页 (home.pen)
- 用户欢迎区
- 门店地图预览
- 门店信息卡片（地址、电话、营业时间）
- 预约日历组件

### 款式馆 (index.pen)
- 顶部装饰区
- 搜索框
- 标签筛选栏
- 瀑布流作品展示
- 悬浮按钮（收藏、预约）

### 用户中心 (user.pen)
- 用户头像和昵称
- 菜单列表（去预约、联系客服、关于我们、退出登录）
- 管理员入口（管理后台、作品管理）

### 预约页 (reserve.pen)
- 日历组件
- 日期选择
- 时间选择
- 顾客信息表单
- 确认预约按钮

### 款式详情页 (detail.pen)
- 图片轮播
- 款式名称和描述
- 分类标签
- 底部操作栏（收藏、预约）

### 作品管理页 (works-index.pen)
- 搜索和筛选
- 作品列表
- 编辑和删除操作
- 添加新作品按钮

### 作品编辑页 (works-edit.pen)
- 作品名称
- 分类选择（多选）
- 描述
- 图片上传

### 管理后台 (admin.pen)
- 预约管理（确认、取消）
- 日期管理（日历视图）
- 日期设置编辑

## 注意事项

1. **文件格式**：`.pen` 是 JSON 格式，可读且版本控制友好
2. **VSCode 扩展**：需要安装 [Pencil - Design on canvas. Land in code.](https://marketplace.visualstudio.com/items?itemName=highagency.pencildev) 扩展
3. **尺寸单位**：.pen 文件使用 px，小程序推荐使用 rpx
4. **图片资源**：设计文件中使用占位色，实际开发需替换为真实图片
5. **交互逻辑**：设计文件仅包含视觉设计，实际交互需在 js 中实现

## 文件结构

```
design/
├── README.md              # 本文档
├── home.pen               # 首页设计
├── index.pen              # 款式馆设计
├── user.pen               # 用户中心设计
├── reserve.pen            # 预约页设计
├── detail.pen             # 详情页设计
├── works-index.pen        # 作品管理设计
├── works-edit.pen         # 作品编辑设计
└── admin.pen              # 管理后台设计
```

## 相关链接

- [Pencil.dev 官网](https://pencil.dev)
- [Pencil 文档](https://docs.pencil.dev)
- [VSCode Marketplace](https://marketplace.visualstudio.com/items?itemName=highagency.pencildev)

---

*最后更新时间：2024*
