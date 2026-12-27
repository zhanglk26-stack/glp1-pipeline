# GLP-1 管线全景图谱

全球GLP-1靶点药物研发进展追踪平台 - 多靶点创新 · 中国突破

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Data](https://img.shields.io/badge/data-56%20products-green.svg)
![China](https://img.shields.io/badge/China-34%20products-red.svg)
![Multi-target](https://img.shields.io/badge/Multi--target-20%20products-purple.svg)

## 🌐 在线访问

**部署地址**: `https://glp1.zlkai.cn`

## 🏠 首页：三分天下与下一代破局（v2 精简重构）

首页 `/` 不再平铺 30 款产品，而是聚焦原研与强数据管线，按 4 个层级组织（共 18 款，其余仿制与老一代药物统一收进 `/pipeline`）：

| 层级 | 数量 | 品种 |
|------|------|------|
| 在售主角 · 注射三强 | 3 | 司美格鲁肽注射液（诺和诺德）、替尔泊肽（礼来）、玛仕度肽（信达） |
| 在售主角 · 口服双雄 | 2 | 口服司美格鲁肽（诺和诺德）、Orforglipron（礼来 · 穆优达®） |
| 下一代破局者 · 跨国巨头核心 | 5 | Retatrutide、CagriSema、Amycretin、UBT251、MariTide / AMG133 |
| 下一代破局者 · 国产强数据双靶 | 3 | RAY1225、HRS9531 瑞普泊肽、BGM0504 |
| 二线原研与追赶观察（默认折叠） | 5 | 埃诺格鲁肽、Survodutide、HRS-7535、HDM1002、BGM0504 口服片剂 |
| 首页移除（仅保留在 `/pipeline`） | 12 | 司美格鲁肽仿制群、利拉鲁肽、度拉糖肽、洛塞那肽、贝那鲁肽、维培那肽、艾塞那肽/利司那肽、GZR18 等 |

核心交互：

- **视图切换**：`格局与份额`（默认）/ `竞品时间轴 (2024–2029E)`。
- **堆叠份额比例条**：支持 `按产品`（司美格鲁肽 / 替尔泊肽 / 玛仕度肽 / 其他原研）与 `按阵营`（诺和诺德 / 礼来 / 国产原研）切换，以及 `整体 / 减重 / 降糖` 三种口径；点击任意段或图例即可高亮下方对应卡片。所有比例均为区间测算，并标注「基于公开财报与行业测算区间，仅供趋势参考」。
- **在售主角**：按「注射三强」「口服双雄」分组，卡片以克制单色细横条呈现相对规模与放量阶段。
- **下一代破局者**：细横条对比临床减重峰值（0–30% 刻度），背景绘制司美格鲁肽 ~15% 与替尔泊肽 ~22.5% 两条虚线基准；未披露峰值的品种标注「待读出」。
- **竞品时间轴**：横轴 `2024 / 2025 / 2026 / 2027E / 2028E+`，纵轴 `诺和诺德 / 礼来 / 中国原研 / 其他跨国` 四条泳道；实心圆点表示已发生，空心圆点表示预期节点；悬停显示简述，点击打开详情。
- **极简筛选条**：`全部重点 / 只看礼来 vs 诺和 / 口服线 / 新靶点·强数据`，与当前视图联动。
- **右侧详情抽屉**：展示阵营、靶点、阶段、临床数据 vs 双王基准、中/美里程碑、份额口径说明、对三强格局的冲击点、真实来源外链与 `/pipeline` 入口；支持 Esc、遮罩点击关闭与焦点循环。
- **视觉**：深炭黑暖底 `#0c0907 → #120e0b`，扁平卡片 `#171310`（hover `#1e1915`）与 `1px solid rgba(255,255,255,0.08)` 细边框，仅保留三种阵营色（诺和 `#e07a5f` / 礼来 `#d4a359` / 中国原研及其他 `#7d9b8a`），去渐变、去霓虹、去粒子。

## 📊 数据覆盖

| 指标 | 数值 |
|------|------|
| 总产品数 | 56 |
| 中国产品 | 34 |
| 全球产品 | 22 |
| 多靶点产品 | 20 |
| GCG靶点产品 | 10 |
| 已上市 | 20 |
| III期临床 | 15 |
| NDA申报中 | 11 |

### 🎯 多靶点产品亮点

| 产品 | 公司 | 靶点 | 阶段 | 最佳数据 |
|------|------|------|------|----------|
| Retatrutide | 礼来 | **GLP-1/GIP/GCG三靶点** | III期 | TRIUMPH-5 80周 25.7%（非糖尿病28.9%） |
| CagriSema (Glemway®) | 诺和诺德 | **GLP-1/Amylin双机制** | 已上市 | REDEFINE-1 68周 22.7% |
| 玛仕度肽 | 信达生物 | **GLP-1/GCG双靶点** | 已上市 | 9mg 60周 18.55%（非糖尿病20.08%） |
| Tirzepatide | 礼来 | GLP-1/GIP双靶点 | 已上市 | 52周 22.5% |
| UBT251 | 联邦制药/诺和诺德 | **GLP-1/GIP/GCG三靶点** | III期 | II期 24周 19.7% |

### 🇨🇳 中国突破

- **信达生物 玛仕度肽**: 全球首个获批的GLP-1/GCG双靶点激动剂
- **甘李药业 GZR18**: 全球首个GLP-1双周制剂
- **司美格鲁肽仿制药**: 核心化合物专利已于2026年3月20日到期；受中瑞自贸协定6年数据保护期影响，部分3.3类生物类似药首证节奏延后至2027年前后
- **先为达生物 / 辉瑞 埃诺格鲁肽（先颐达®/先维盈®）**: 全球首个获批的 cAMP 偏向型 GLP-1RA，已覆盖成人2型糖尿病与长期体重管理

## 🚀 Cloudflare Pages 部署指南

### 方法一：Git 部署（推荐）

1. **创建 GitHub 仓库**
   ```bash
   cd /workspace/projects/workspace/glp1-pipeline
   git init
   git add .
   git commit -m "Initial commit: GLP-1 Pipeline Tracker"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/glp1-pipeline.git
   git push -u origin main
   ```

2. **连接 Cloudflare Pages**
   - 登录 [Cloudflare Dashboard](https://dash.cloudflare.com)
   - 进入 **Pages** → **Create a project**
   - 选择 **Connect to Git**
   - 授权 GitHub 并选择 `glp1-pipeline` 仓库
   - 构建设置:
     - Build command: `npm run build`
     - Build output directory: `dist`
     - ⚠️ 不要把发布目录设为 `/`，本项目已迁移到 Vite，直接发布源码根目录会导致 CSS/JS 模块 MIME 报错且页面白屏。
   - 点击 **Save and Deploy**

3. **自定义域名**（可选）
   - 在 Pages 设置中添加自定义域名
   - 按照 Cloudflare 指引配置 DNS

### 方法二：直接上传

1. 压缩项目文件:
   ```bash
   cd /workspace/projects/workspace
   zip -r glp1-pipeline.zip glp1-pipeline/
   ```

2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com) → **Pages**

3. 点击 **Create a project** → **Upload assets**

4. 拖拽上传压缩包或解压后的文件夹

5. 项目自动部署完成

## 📁 项目结构

```
glp1-pipeline/
├── index.html               # 首页：三分天下与下一代破局（格局与份额 + 2024–2029E 时间轴）
├── pipeline.html            # 完整数据库：56 款管线筛选/排序/详情（/pipeline）
├── competitor-analysis.html # 玛仕度肽竞品分析（/competitor-analysis）
├── visualization.html       # 靶点-阶段气泡矩阵（/visualization）
├── predictor.html           # 智能匹配器（/predictor）
├── about.html               # 关于页面（/about）
├── favicon.ico              # 网站图标
├── css/
│   ├── style.css            # 站点通用与黑曜石主题样式
│   └── flame.css            # 首页独立样式（作用域限定于 .theme-flame，不影响其他页面）
├── src/
│   ├── pages/               # flame.js / main.js / visualization.js / predictor.js / about.js
│   └── shared/              # site-shell.js / constants.js / utils.js
├── data/
│   ├── china-market.json    # 中国市场竞争数据（层级/阵营/份额情景/时间轴/真实来源）
│   ├── pipeline.json        # 56 款全局管线主数据
│   └── predictor-profiles.json
└── README.md
```

## 🔄 数据更新

### 更新频率建议
- **月度更新**: 检查新产品、临床进展
- **季度更新**: 全面数据审查、重大里程碑
- **年度更新**: 架构优化、功能升级

### 更新步骤
1. 编辑 `data/pipeline.json`
2. 如需调整匹配页专用参数，编辑 `data/predictor-profiles.json`
3. 修改 `data/pipeline.json` 中的 `metadata.last_updated`
4. 本地运行 `npm test`
5. 提交并推送至 GitHub
6. Cloudflare Pages 自动重新部署

## 🛠️ 本地开发

```bash
npm install
npm test        # 运行数据与常量完整性测试
npm run build   # prebuild 同步 data/ 到 static/ 后执行 Vite 构建，产物在 dist/
npm run dev     # 本地开发预览
```

## 🎯 功能特性

- ✅ 产品数据库（56款GLP-1产品）
- ✅ 首页格局与份额比例条（按产品 / 按阵营 × 整体 / 减重 / 降糖，可点击高亮）
- ✅ 首页 2024–2029E 竞品时间轴（四条公司泳道，实心已发生 / 空心预期）
- ✅ 右侧详情抽屉（双王基准对比、中/美里程碑、口径说明、真实来源）
- ✅ 极简联动筛选（全部重点 / 只看礼来 vs 诺和 / 口服线 / 新靶点·强数据）
- ✅ 交互式表格（排序、搜索、筛选）
- ✅ 多靶点产品标识（GCG三靶点⭐）
- ✅ 中国专区（红色高亮）
- ✅ 分周期减重数据对比
- ✅ 临床信息链接（NCT/CTR）
- ✅ 响应式设计（移动端适配）
- ✅ 数据可视化图表
- ✅ 产品对比功能
- ✅ 最新动态时间线

## 📊 数据来源

- [ClinicalTrials.gov](https://clinicaltrials.gov)
- [CDE官网](https://www.cde.org.cn)
- [中国临床试验登记平台](https://www.chinadrugtrials.org.cn)
- 各公司官方公告/年报
- 权威医药媒体报道

## 📝 数据字段说明

| 字段 | 说明 |
|------|------|
| `molecule_type` | 分子类型（单靶点/双靶点/三靶点） |
| `stage` | 管线阶段（已上市/NDA/临床I-III期） |
| `efficacy_data.weight_loss` | 减重数据（按周期） |
| `efficacy_data.nash` | NASH/脂肪肝相关数据 |
| `clinical_trials` | 临床试验信息（NCT/CTR） |
| `latest_update` | 最新里程碑节点 |

### `data/china-market.json` 首页字段

| 字段 | 说明 |
|------|------|
| `tier` | 首页层级：`hero`（5 款在售主角）/ `nextgen`（8 款下一代破局者）/ `watch`（5 款二线观察）/ `archive`（12 款仅保留在 `/pipeline`） |
| `home_group` | 分组：`inject_trio` / `oral_duo` / `nextgen_global` / `nextgen_china` / `watch` / `archive` |
| `camp` | 阵营：`novo`（诺和诺德）/ `lilly`（礼来）/ `china`（中国原研）/ `other`（其他跨国） |
| `route` | 给药途径：`inject` / `oral` |
| `card_metric` | 卡片核心数字（已上市看份额/规模与状态，在研看临床减重数据）及口径备注 |
| `scale_bar` | 在售主角卡片细横条的相对规模/放量阶段 |
| `efficacy_pct` / `efficacy_metric_label` | 临床减重峰值与试验口径（用于基准对比，未披露则为 `null`） |
| `impact_note` | 对当前三强格局的冲击点研判 |
| `shareScenarios` | 份额情景：`overall` / `obesity` / `diabetes` 三种口径 × `by_product` / `by_camp` 两种维度，`pct` 合计 100，`productIds` 关联卡片用于点击高亮 |
| `timelineEvents` | 时间轴节点：`lane` / `productId` / `year` / `dateLabel` / `type` / `status`（`done` 实心，`expected` 空心）/ `title` / `note` |

## 🤝 贡献

欢迎通过以下方式参与：
1. 提交 Issue 报告数据错误
2. 提交 PR 补充新产品信息
3. 建议新功能或改进

## 📄 许可

MIT License - 自由使用和修改

## 📧 联系

如有问题或建议，请通过 GitHub Issues 联系。

---

**数据最后更新**: 2026年12月27日  
**司美格鲁肽中国专利到期**: 2026年3月20日
