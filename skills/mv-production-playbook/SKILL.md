---
name: mv-production-playbook
description: >-
  End-to-end production runbook and distilled lessons for building high-craft,
  beat-synced anime/hand-drawn music videos with Remotion 60fps, deterministic
  WebGL/Canvas visual effects, Python/FFmpeg audio & asset pipelines, and
  multi-model AI art/video workflows. Use when starting, structuring, or
  debugging a new code-driven MV project.
---

# MV Production Playbook（动画/手书向代码 MV 工程经验库）

本 Skill 用于沉淀多部代码驱动 MV（`XunLysRollingGirlMv` → `RenaiNou` → 后续新作）的全流程实战经验、架构模板与避坑清单，目标是让每一部新 MV 的**制作效率与成片观感持续超越前作**。

---

## 六阶段标准生产流程

### 1. 声学解析与节奏基线（Audio Analysis）
* 运行音频解析脚本提取：真实 `BPM`、4/4 强拍相位（`downbeatPhase`）、底鼓/军鼓瞬态（HPSS + 频段带通）、段落能量分类（区分间奏/低能快念/高潮副歌）以及 60fps 五频段能量曲线。
* 导出运行期本地 JSON 与**脱敏的公开 `docs/rhythm-reference.json`**（不含版权歌词），保障双机协作对齐基准一致。

### 2. 逐词 / 逐字歌词强制对齐（Lyric Alignment）
* 先评估下载带宽；在弱网或本地快速迭代场景，采用**立体声 Mid-Side 中置人声分离 + HPSS + 10ms 起音动态规划（DP）**完成逐词与日语拍重逐字对齐；网络/GPU 条件充足时可叠加 Whisper/Demucs 精校。
* 强制输出 `.ass` 卡拉 OK 预览字幕（`\kf` 扫色），配合原曲人工听审高快念段与 Call & Response。

### 3. 实测数据驱动的分镜核拍（Audio-Verified Storyboard）
* **禁止拍脑袋定时间点**：把分镜文本与实测音频能量/节拍曲线逐段核对，重点检查：
  * 尾奏是否还有未利用的高能量伴奏段、以及末尾纯静音裁切点；
  * 间奏的实际响度与伴奏骤停/抽空拍点（反差气泡/沉默时刻必须卡在真实抽空点）；
  * 连续快切（如 1-2-3 计数、左右分屏套娃对切）严格锁死 `60 / BPM` 拍点序列，避免整数秒估算累积脱拍。

### 4. 设定前置与手书向纯 2D 分级出图/动画调度
* 详情见 [AI 生图与视频调度规范](./references/asset-model-policy.md)。
* **铁律**：先定稿角色/道具一致性设定卡；禁止全片一律堆砌满背景完稿 CG（会显“PPT 相册感”），改用 **A/B/C/D 四级手书混搭**（透明白底抠底差分 / 暖纸双色线稿 / 漫画分格特写 / 情绪锚点完稿）。
* **纯 2D 动画优先（默认停用 AI 视频）**：动作表现优先走 **精灵图切片（`--slice-sprite`）+ 2–3 帧动作差分（`framePaths`）+ Remotion 位移/旋转/挤压**，默认不依赖 AI 图生视频（避免 AI 塑料动感与高返工损耗，见 `P-10`）。
* **多模态审片隔离（防会话拖垮）**：严禁在长主会话中直接 `read_file` 原始 `.mp4` 视频或堆积大量高清原图；审图/验片一律先用 FFmpeg 抽低分关键帧/拼图，或交由一次性子会话/独立会话完成、仅将文字验收结论带回主会话，并定期 `/compact` 控制主会话上下文在 `100K` 以内（详见 `P-07`）。

### 5. 三层混合增强与手书演出架构
* 详情见 [三层架构与验收检查清单](./references/architecture-checklist.md)。
* **Layer 1（Remotion 60fps + 手书演出层）**：`ShotStage` 多帧踩拍步进（`beat`/`half-beat`/`step-12fps`/`snap-mid`）、`manga-border`/`letterbox` 画框与 1.12x+ 外扩运镜；`TegakiAtmosphere` 静态 Data URI 12fps 纸纹 + 拉幕/闪白/墨门转场；`KineticLyrics` 条目级锁位竖排/错落/弹字排版（小屏描边 + 间奏留白）。
* **Layer 2（确定性 WebGL / Canvas 2D）**：无状态按 `frame` 演算的背景着色器（纸纹、波点网点、黄昏光晕、集中线）与粒子层（碎裂碎片、书页与泡泡），自带 Canvas 2D 降级兜底。
* **Layer 3（Python / FFmpeg）**：统一图片超采样归一、角点无痕补边（`--pad-bg`）、边界连通域白底抠透明（`--cutout-bg`）、精灵图自动居中切片（`--slice-sprite`）及既有视频 `-g 1` 帧内转码。

### 6. 垂直切片先行与经验反哺
* 先通过 `ClimaxSlice`（15–30 秒高潮切片）+ `--scale=0.5` + `remotion still` 验证运镜、粒子、混合模式与字幕描边，再跑全片 1080p60 终版。
* **长视频审片强制分段**：严禁单会话直接审阅 3 分钟+ 整段成片（会触发载荷过载永久卡死，发 `continue` 也无效）；先用 FFmpeg 按约 30 秒/段切分（如拆 6 段），派发多子代理分段审片再由主会话汇总文字报告（详见 `P-08`）。
* 每次解决新坑或完成里程碑后，立即将复盘条目追加到 [踩坑记录与防复发清单](./references/pitfalls-log.md)。

---

## 参考文档（按需读取）
* [踩坑记录与防复发清单](./references/pitfalls-log.md)
* [AI 生图与视频调度规范](./references/asset-model-policy.md)
* [三层架构与验收检查清单](./references/architecture-checklist.md)

---

## 维护与激活说明（开发沉淀阶段）
* **当前状态**：本文件夹置于仓库根目录 `skills/mv-production-playbook/` 纳入 Git 管理，**暂不放入 `.agents/skills/`**，避免当前项目开发期间被提前当作成品指令触发。
* **持续迭代**：在开发 `RenaiNou` 过程中每遇到环境坑、生图一致性技巧、Shader 演出模式或 Remotion 渲染问题，随时向 `references/`、`scripts/` 或 `examples/` 补充条目。
* **未来启用方式**：当提炼成熟准备用于下一部 MV 时，复制或软链到全局 `~/.gemini/config/skills/mv-production-playbook/` 或新项目 `.agents/skills/mv-production-playbook/` 即可被 Antigravity 自动发现加载。
