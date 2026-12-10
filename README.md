# Caelum · Beyond Dimensions

[![CI](https://github.com/mycherish/caelum-beyond-dimensions/actions/workflows/ci.yml/badge.svg)](https://github.com/mycherish/caelum-beyond-dimensions/actions/workflows/ci.yml)

**Caelum（云岫）** 的独立浏览器游戏项目。四个章节、双引擎、离线单文件发布。

> 穿过草甸的石门，走进第一人称森林。收集金币，登上观测站，穿过雾海渡口。

- 正式地址：<https://mycherish.github.io/games/mario/>
- 开发仓库：<https://github.com/mycherish/caelum-beyond-dimensions>
- 许可证：MIT

## 当前阶段

**Phase 2.1 — 原样构建基线。**

原始游戏仍然是唯一可运行源码，已从个人网站仓库逐字节迁入
[`legacy/index.html`](legacy/index.html)，SHA-256 与线上版本完全一致。
本阶段建立可复现的 `dist/index.html` 生产基线：构建会校验源文件哈希、大小和 HTML 完整性，
验证脚本还会用 Chromium 以 `file://` 启动一次，确认离线可运行。**不做模块化重构，不改游戏行为**。

| 项目 | 状态 |
| --- | --- |
| 原始 HTML | `legacy/index.html`，157,045 B，SHA-256 `83f30e67…4794e7` |
| 自动化测试 | 14 项迁移完成，全部通过 |
| CI | GitHub Actions，测试 + 构建 + 验证，不发布 |
| 生产构建 | `dist/index.html`，Phase 2.1 为逐字节基线 + 构建/验证 |
| 发布 | 尚未启用；Phase 4 接入 GitHub Release published |

原始文件来源与备份信息见 [`legacy/MANIFEST.md`](legacy/MANIFEST.md)。

## 游戏内容

四个章节共用一套 campaign、存档与 UI：

1. **Meadow** — Canvas 2D 横版冒险。
2. **Woodland** — 自研 WebGL 第一人称森林探索。
3. **Observatory** — 3D 观测站 + 2D 投影解谜。
4. **Mistwater Landing** — 雾海渡口与环境解谜。

保留：双引擎、物理/碰撞/跳跃、金币与机关、检查点、音效、明暗主题、
中英文切换、移动端操作、`localStorage` 存档，以及原有 URL 与 `?lang=` 参数。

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
| `npm run test:unit` | 7 项结构 / 引擎逻辑测试 |
| `npm run test:browser` | 7 项 Playwright 测试（Chromium + WebKit） |
| `npm test` | 全部 14 项 |
| `npm run build` | 生成 `dist/index.html`，校验哈希、大小与 HTML 完整性 |
| `npm run verify` | 对比 legacy 哈希/大小、检查离线资源，并做 `file://` 启动冒烟 |
| `npm run check` | 测试 + 构建 + 验证 |

浏览器测试默认使用本地 `playwright`；也支持 `PLAYWRIGHT_MODULE` 指向其他安装。

## 目录

```text
.
├─ legacy/                 # 原始单文件基线 + 来源清单
├─ tests/                  # 迁移后的 Node.js Test 与 Playwright 用例
│  └─ fixtures/i18n/       # 迁移时冻结的站点双语词典
├─ scripts/
│  ├─ build.mjs            # 基线构建：复制 + 哈希/大小/完整性校验
│  └─ verify-build.mjs     # 独立运行、离线资源、哈希与冒烟验证
├─ docs/
│  ├─ architecture.md
│  ├─ development.md
│  ├─ release.md
│  └─ save-format.md
├─ .github/workflows/ci.yml
├─ package.json
└─ LICENSE
```

Phase 2.2 起在 `src/` 下按 `core / engines / chapters / systems / ui / styles / copy`
渐进拆分。目标结构见 [`docs/architecture.md`](docs/architecture.md)。

## 构建与发布

- 开发阶段使用 ES Modules 源码（Phase 2+）。
- 生产阶段由 esbuild 生成单文件 `dist/index.html`，内联 HTML/CSS/JS，
  不依赖外部 CDN、脚本、样式或运行时资源，支持 `file://` 离线运行。
- `dist/` 不提交；作为 Release artifact 上传。
- 正式发布由 **GitHub Release published** 触发，将构建产物写入
  `mycherish/mycherish.github.io/static/games/mario/index.html`。
- 开发分支只运行 CI，不发布。

当前尚未配置发布密钥或发布工作流。权限与回滚设计见
[`docs/release.md`](docs/release.md)。

## 存档兼容

存档键保持 `beyond-dimensions-v1`，主题键保持 `meadow-run-theme`。
正式 URL 不变，因此 `localStorage` 存档不受仓库拆分影响。
字段含义、旧档回填规则与迁移约束见 [`docs/save-format.md`](docs/save-format.md)。

## 来源与备份

| 项目 | 值 |
| --- | --- |
| 原仓库 | `mycherish/mycherish.github.io` |
| 迁移提交 | `bc31bfe266d575dbd53ae2e42e95dec340e462ab` |
| 原路径 | `static/games/mario/index.html` |
| 备份 tag | `pre-caelum-split-2026-12-10` |
| SHA-256 | `83f30e67a4e67ba28dcaa7866d1bda77b087be721ec82b7afbb2e012904794e7` |

备份 tag 与站点仓库历史共同构成恢复路径；`legacy/index.html` 在模块化验收前
保持只读。

## 许可证

[MIT](LICENSE) © 2026 Caelum（云岫）
