# FitTrack

FitTrack 是一个面向减脂和规律健身用户的个人健身记录与复盘产品项目。


## 项目背景

在日常健身和减脂过程中，用户通常需要同时记录饮食、体重和训练。

现实问题是：

- 饮食和体重常用薄荷健康等 App 记录，但广告、会员推荐和商业内容较多。
- 训练动作常用手机便签记录，虽然方便，但无法统计训练容量和历史变化。
- 多个工具之间数据割裂，用户很难复盘“最近体重变化到底和饮食、训练有什么关系”。

FitTrack 的切入点不是做一个大而全的健身平台，而是做一个更轻量、低干扰、围绕减脂复盘的一体化记录工具。

## 产品定位

**一句话定位：**

为愿意持续记录的健身用户，提供饮食、训练、体重一体化记录和每周数据复盘。

**核心价值：**

- 减少多个 App 之间切换。
- 降低每日记录成本。
- 结构化记录训练数据，支持训练容量统计。
- 将热量、三大营养素、体重趋势、训练完成度放在同一视角中复盘。

## MVP 功能

| 模块 | 功能 |
|---|---|
| 目标设置 | 当前体重、目标体重、每日热量目标、蛋白质/碳水/脂肪目标、每周训练次数目标 |
| 饮食记录 | 食物搜索、常吃食物、自定义食物、餐次记录、热量和三大营养素统计 |
| 训练记录 | 训练部位、动作、重量、次数、组数、训练时长、消耗热量、训练容量 |
| 体重记录 | 体重、体脂率、腰围、备注 |
| 首页看板 | 今日热量、营养素完成率、体重趋势、本周训练完成度 |
| 周复盘 | 平均热量、训练完成、体重变化、关键发现、下周建议 |

## 竞品机会点

| 竞品类型 | 代表产品 | FitTrack 的机会 |
|---|---|---|
| 饮食与体重管理 | 薄荷健康 | 保留饮食记录价值，减少广告、会员和商业干扰 |
| 运动内容平台 | Keep | 不做课程平台，聚焦用户自己的记录和复盘 |
| 力量训练记录 | Strong | 借鉴结构化训练记录，但补足饮食和体重联动 |
| 训练记录与社交 | Hevy | 首版不做社区，降低信息噪音，强化个人工具属性 |

## 项目结构

```text
FitTrack_PM_Project/
  app/
    index.html              可运行 Web App
    styles.css              App 样式
    app.js                  App 交互、数据和计算逻辑
    README.md               App 运行说明
  prd/
    prd_v1.0.html           初版 PRD
    prd_final_v1.0.html     最终版 PRD，包含原型切片和流程图
  prototype/
    prototype_v1.0.html     高保真 HTML 原型
  flowcharts/
    core_user_flow_v1.0.mmd
    meal_record_flow_v1.0.mmd
    workout_record_flow_v1.0.mmd
    weight_record_flow_v1.0.mmd
    weekly_report_flow_v1.0.mmd
  annex/
  templates/
```

## 如何运行

### 运行 App

直接用浏览器打开：

```text
app/index.html
```

App 不依赖 npm 包，不需要安装依赖。数据会保存在浏览器 `localStorage` 中。

### 查看最终 PRD

```text
prd/prd_final_v1.0.html
```

最终 PRD 内嵌了 Mermaid 流程图和原型 iframe 切片。由于使用了 CDN 加载 Mermaid，建议联网打开。

### 查看高保真原型

```text
prototype/prototype_v1.0.html
```

原型支持以下专注模式，方便 PRD 中嵌入模块切片：

```text
prototype/prototype_v1.0.html?focus=meal#meal
prototype/prototype_v1.0.html?focus=workout#workout
prototype/prototype_v1.0.html?focus=weight#weight
prototype/prototype_v1.0.html?focus=report#report
prototype/prototype_v1.0.html?focus=goals#goals
```

## App 实现说明

当前 App 是一个静态前端 MVP，重点用于验证产品闭环和作品集展示。

已实现：

- 多页面导航：首页、饮食、训练、体重、周复盘、目标设置。
- 饮食记录：食物搜索、常吃食物、自定义食物、营养计算。
- 训练记录：组数、重量、次数输入，自动计算训练容量。
- 体重记录：支持备注和身体维度。
- 周复盘：基于本周记录生成关键发现和建议。
- 本地存储：使用 `localStorage` 保存用户记录。
- 示例数据：App 顶部提供“填充示例”按钮，方便演示。

暂未实现：

- 真实账号系统。
- 后端数据库。
- 拍照识别食物。
- 扫码识别食品。
- 穿戴设备数据接入。
- AI 个性化建议。

这些能力被放入 Roadmap，避免 MVP 过度膨胀。


## Roadmap

| 版本 | 方向 | 说明 |
|---|---|---|
| v1.0 | 核心记录闭环 | 饮食、训练、体重、首页看板、基础周复盘 |
| v1.1 | 记录效率优化 | 复制上一餐、复制上次训练、动作模板 |
| v1.2 | 复盘增强 | 热量差、周平均体重、训练容量趋势 |
| v2.0 | 智能化能力 | 拍照识别、AI 周报、穿戴设备接入 |

## 项目状态

当前版本：`v1.0`

