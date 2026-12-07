# 三层架构与工程验收检查清单（Architecture & QA Checklist）

## 1. 双机 Git 协作边界

* **必须进 Git 追踪**：
  * `AGENTS.md`（工作区规则）
  * `docs/`（分镜、架构设计、脱敏 `rhythm-reference.json`）
  * `scripts/`（音频解析、歌词对齐、数据同步、资产预处理）
  * `src/`（Remotion 源码与单元测试）
  * `public/data/timeline.example.json`（零私有媒体的公开占位数据）
  * `skills/`（经验沉淀包）
* **保持 `.gitignore` 隔离**：
  * `/public/audio/`、`/public/assets/`、`/public/data/local/`、`/materials/`、`/out/`、`/.cache/`
* **跨机交接验证**：任意一台新机器 `git pull` 后，哪怕还没有同步私有音频和原画，也必须能够直接通过 `tsc --noEmit`、`node --test` 并在 `remotion studio` 里跑通占位预览。

---

## 2. 三层架构职责划分

1. **Layer 1（Remotion 60fps 调度与手书排版层）**
   * `SHOT_MANIFEST` 必须从帧 `0` 到 `MV_DURATION_FRAMES` 严格首尾相接（零空隙、零重叠），并校验每镜 `transitionIn`/`frameStyle`、差分帧路径、以及 `transparentLayer` 严禁 `multiply`。
   * 绝不在 `src/` 中静态 `import` 本地音频/原画/私有歌词；统一在 `Root.tsx` 的 `calculateMetadata` 中 `fetch(staticFile(...), { method: 'HEAD' })` 探测全部主图与 `framePaths`。
   * `ShotStage` 支持多帧步进（`beat` / `half-beat` / `step-12fps` / `snap-mid`）、`manga-border` / `letterbox` 画框与挤压拉伸/8fps 沸腾 Transform，保持 `>= 1.12` 基础外扩防露边。
   * `TegakiAtmosphere` 用零 `<filter>` 的静态 Data URI 平铺 12fps 纸纹并承担拉幕（Wipe）、闪白、墨门与 `snap-mid` 翻页闪白转场。
   * `KineticLyrics` **严格按歌词条目（Cue）自身属性锁定排版与位置**（支持左右竖排 `vertical-rl`、Call/Response 错落气泡、副歌倾斜弹字），绝不随 `ShotStage` 切镜而跳位；开启 `WebkitTextStroke` + `paintOrder: 'stroke fill'`，纯伴奏区间返回 `null`。
2. **Layer 2（确定性 WebGL / Canvas 2D 演出层）**
   * `ShaderStage`：所有 uniform（`u_time`、`u_energy`、`u_beat`）纯由当前 `frame` 计算，并提供 Canvas 2D 确定性降级路径。
   * `ParticleCanvas`：用固定种子 PRNG（如 `mulberry32`）和闭合时间公式计算粒子位置，禁止使用 `requestAnimationFrame` 或跨帧累加状态。
3. **Layer 3（Python / FFmpeg 预处理层）**
   * 音频分析、歌词对齐、数据同步与资产规范化（`--normalize-image`、`--pad-bg`、`--cutout-bg`、`--slice-sprite`、`--check`）全部脚本化、幂等化，避免手工修剪导致的不可复现。

---

## 3. 阶段交付验收闸门

* [ ] **代码质量**：`npm run typecheck` 0 错误；`npm test` 全量通过。
* [ ] **数据同步**：`sync_public_data.py` 与 `prepare_assets.py --check` 正常退出。
* [ ] **垂直切片**：先渲染 `ClimaxSlice` `--scale=0.5` 粗剪预览，检查音频同步、特效、字幕描边与无露边。
* [ ] **关键帧抽检**：使用 `remotion still` 对标题卡、间奏转折、高潮爆点与 End Card 抽帧检查后再出 1080p60 终版。
