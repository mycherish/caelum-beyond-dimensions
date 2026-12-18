# Caelum · Beyond Dimensions

[![CI](https://github.com/mycherish/caelum-beyond-dimensions/actions/workflows/ci.yml/badge.svg)](https://github.com/mycherish/caelum-beyond-dimensions/actions/workflows/ci.yml)

[![Deploy to GitHub Pages](https://github.com/mycherish/caelum-beyond-dimensions/actions/workflows/pages.yml/badge.svg)](https://github.com/mycherish/caelum-beyond-dimensions/actions/workflows/pages.yml)

**Caelum（云岫）** 的独立浏览器游戏项目。四个章节、双引擎、离线单文件发布。

> 穿过草甸的石门，走进第一人称森林。收集金币，登上观测站，穿过雾海渡口。

- 正式地址：<https://mycherish.github.io/caelum-beyond-dimensions/?lang=zh-CN>
- 开发仓库：<https://github.com/mycherish/caelum-beyond-dimensions>
- 许可证：MIT

## 当前阶段

**草甸主角试作版。** 第一关的星露精灵使用八帧跑步循环，另有待机、起跳、下落和落地动作，保留原有碰撞盒和存档格式。其他章节仍用原来的绘制逻辑。
运行 `npm run build` 后打开 [dist/index.html](dist/index.html) 试玩。
[legacy/index.html](legacy/index.html) 保留原始角色，用于回归对照。

| 项目 | 状态 |
| --- | --- |
| 基线 HTML | `legacy/index.html`，157,021 B，SHA-256 `3b8d972e…f12a10` |
| 自动化测试 | 共 29 项，包括 11 项单元测试和 18 项 Playwright 浏览器测试 |
| CI | GitHub Actions：`ci.yml` 测试 + 构建 + 验证；`pages.yml` 部署 GitHub Pages |
| 生产构建 | `dist/index.html`，构建时内嵌角色模块和 WebP 图集 |
| 发布 | GitHub Pages 项目站；push `main` 或手动 `workflow_dispatch` 自动部署 |

原始文件来源与备份信息见 [`legacy/MANIFEST.md`](legacy/MANIFEST.md)。

## 游戏内容

四个章节共用一套 campaign、存档与 UI：

1. **Meadow** — Canvas 2D 横版冒险。
2. **Woodland** — 自研 WebGL 第一人称森林探索。
3. **Observatory** — 3D 观测站 + 2D 投影解谜。
4. **Mistwater Landing** — 雾海渡口与环境解谜。

保留：双引擎、物理/碰撞/跳跃、金币与机关、检查点、音效、明暗主题、
中英文切换、移动端操作、`localStorage` 存档与 `?lang=` 语言参数；站点路径改为 `/caelum-beyond-dimensions/`。

## 开发

需要 **Node.js 22 LTS**。

```bash
npm ci
npx playwright install chromium webkit
npm test
npm run build
npm run verify
```

常用脚本：

| 命令 | 作用 |
| --- | --- |
| `npm run test:unit` | 11 项结构 / 引擎逻辑测试 |
| `npm run test:browser` | 18 项 Playwright 测试（Chromium + WebKit） |
| `npm test` | 全部 29 项 |
| `npm run build` | 生成 `dist/index.html`，校验哈希、大小与 HTML 完整性 |
| `npm run verify` | 核对 HTML 哈希与大小，检查离线资源、图集解码和尺寸，验证 `file://` 启动 |
| `npm run check` | 测试 + 构建 + 验证 |

浏览器测试默认使用本地 `playwright`；也支持 `PLAYWRIGHT_MODULE` 指向其他安装。

## 目录

```text
.
├─ legacy/                 # 原始单文件基线 + 来源清单
├─ src/
│  ├─ runtime.js           # 模块入口
│  ├─ bridge.js            # 对接原有游戏状态和渲染
│  ├─ chapters/meadow/     # 草甸场景、主角、动效和图集
│  ├─ systems/             # 存档与横版移动
│  ├─ ui/                  # 游戏界面、暂停布局、主题与全屏
│  └─ copy/                # 中英文界面与存档提示
├─ tests/                  # 迁移后的 Node.js Test 与 Playwright 用例
│  └─ fixtures/i18n/       # 迁移时冻结的站点双语词典
├─ scripts/
│  ├─ build.mjs            # 构建、校验与写入单文件
│  ├─ compose.mjs          # 校验基线并组装游戏模块
│  └─ verify-build.mjs     # 独立运行、离线资源、哈希与冒烟验证
├─ docs/
│  ├─ architecture.md
│  ├─ development.md
│  ├─ release.md
│  └─ save-format.md
├─ .github/workflows/
│  ├─ ci.yml              # 测试 + 构建 + 验证
│  └─ pages.yml           # push main / 手动部署 GitHub Pages
├─ package.json
└─ LICENSE
```

后续在 `src/` 下按 `core / engines / chapters / systems / ui / styles / copy`
渐进拆分。目标结构见 [`docs/architecture.md`](docs/architecture.md)。

## 构建与发布

- 构建先按 `legacy/SHA256SUMS` 校验基线，再使用 esbuild 打包游戏模块和图集，组合成离线 HTML。
- 生产产物为单文件 `dist/index.html`，内联 HTML/CSS/JS，
  不依赖外部 CDN、脚本、样式或运行时资源，支持 `file://` 离线运行。
- `dist/` 不提交。`.github/workflows/pages.yml` 在 push `main` 或手动 `workflow_dispatch`
  时执行 `npm ci`、`npm run build`，然后将 `dist/` 上传并部署到 GitHub Pages 项目站。
- 正式地址：<https://mycherish.github.io/caelum-beyond-dimensions/>（中文 `?lang=zh-CN`）。
- 首次部署前需在仓库 Settings → Pages 将 Source 设为 GitHub Actions，并把仓库 homepage
  设为正式地址。权限、验证与回滚说明见 [`docs/release.md`](docs/release.md)。

## 存档兼容

存档键保持 `beyond-dimensions-v1`，主题键保持 `meadow-run-theme`。
站点从 `/games/mario/` 迁到 `/caelum-beyond-dimensions/`，但仍属于同源
`https://mycherish.github.io`；`localStorage` 按源隔离，既有存档可继续读取。
写入失败时，游戏会提示刷新可能丢失进度，并在下次触发存档时重试。
字段含义、旧档回填规则与迁移约束见 [`docs/save-format.md`](docs/save-format.md)。

## 来源与备份

| 项目 | 值 |
| --- | --- |
| 原仓库 | `mycherish/mycherish.github.io` |
| 迁移提交 | `bc31bfe266d575dbd53ae2e42e95dec340e462ab` |
| 原路径 | `static/games/mario/index.html` |
| 备份 tag | `pre-caelum-split-2026-12-10` |
| 导入时 SHA-256 | `83f30e67a4e67ba28dcaa7866d1bda77b087be721ec82b7afbb2e012904794e7`（历史记录） |
| 当前基线 SHA-256 | `3b8d972e9ba85db1fc11aeaa610725a2502653223526c83569f46217f1f12a10` |

备份 tag 与站点仓库历史保留了导入时的原始文件。当前 `legacy/index.html` 已做 URL 与返回链接的
最小修改，不再是逐字节原件；构建时保留该文件不变。

## 许可证

[MIT](LICENSE) © 2026 Caelum（云岫）
