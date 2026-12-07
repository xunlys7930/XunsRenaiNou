# RenaiNou MV 三层混合增强架构设计

为让观众获得优于常规静态手书 / PPT MV 的观感，同时保持双机 Git 协作与 Antigravity 高效迭代，本工程采用 **「Remotion 总装调度 + WebGL/Canvas 60fps 演出引擎 + Python/FFmpeg 资产与声学管线」** 的三层架构：

```text
materials/ (音频分析 & 对齐源文件，.gitignore 隔离)
   │
   ▼  scripts/sync_public_data.py & scripts/prepare_assets.py
public/data/local/  +  public/assets/{shots,video}/  (按需探测加载)
   │
   ▼  src/Root.tsx (calculateMetadata 探测，缺失自动回退 timeline.example.json)
┌─────────────────────────────────────────────────────────────┐
│  Layer 1: Remotion 60fps 骨架与排版 (RenaiNouFull / ClimaxSlice) │
│    - 全片 8 幕 / 64 句零缝隙 ShotManifest 调度             │
│    - 虚拟摄像机（1.12x+ 外扩防露边）与鼓点震动              │
│    - 漫画气泡、警告框、标题卡、End Card、逐词 KineticLyrics │
├─────────────────────────────────────────────────────────────┤
│  Layer 2: 确定性 WebGL GLSL + Canvas 2D 视觉演出层          │
│    - ShaderStage: paper-warm / halftone-pop / dusk-bloom /  │
│                   speedlines-impact（无状态按 frame 演算）  │
│    - ParticleCanvas: floating-dust / sparkle-burst /        │
│                      boundary-shatter / pages-and-bubbles   │
├─────────────────────────────────────────────────────────────┤
│  Layer 3: Python + FFmpeg 声学与资产预处理管线              │
│    - analyze_audio.py -> BPM/底鼓/军鼓/60fps 五频段包络     │
│    - align_lyrics.py -> 立体声中心提取 + DP 逐词/逐字时间轴 │
│    - prepare_assets.py -> 图片 1080p/超采样归一 & Omni 视频帧内转码 │
└─────────────────────────────────────────────────────────────┘
```

---

## 目录与资产命名约定

* `public/assets/shots/<shotId>.png`：ChatGPT Image 2.6 / Nano Banana 生成并归一化后的独立分镜原画（例如 `jp-001-a.png`、`jp-004.png`、`interlude-02.png`、`outro-endcard.png`）。
* `public/assets/video/<shotId>.mp4`：Gemini Omni 生成并经 `prepare_assets.py --transcode-omni` 帧内编码转码后的 10s 高光视频片段（目前规划 `jp-004.mp4`、`jp-045.mp4`、`jp-053.mp4` 三个候选槽位；本地未放入时自动回退到同镜头的原画或动态分镜占位板）。
* `public/data/local/`：由 `scripts/sync_public_data.py` 从 `materials/` 同步过来的运行期 JSON，不入 Git。
* `docs/rhythm-reference.json`：脱敏后的节拍与段落基准（不含歌词文本），入 Git 供双机共享。

---

## 确定性渲染原则（为什么观众观感更稳）

1. **严格无状态帧函数**：无论是 WebGL Shader 的 `u_time` / `u_beat` / `u_energy`，还是 `ParticleCanvas` 的书页、泡泡、分屏碎裂碎片，全部以 `(frame, seed)` 纯函数计算，保证 `remotion render` 多线程并发切片渲染与 `remotion studio` 任意拖进度条时画面 100% 一致、绝不闪烁跳帧。
2. **WebGL + Canvas 2D 双保险**：`ShaderStage` 优先走 WebGL GLSL 着色器；若在无 GPU/受限无头环境中拿不到 WebGL 上下文，自动无缝降级到同算法的 Canvas 2D 确定性渲染。
3. **垂直切片先行**：先用 `ClimaxSlice`（`02:12.62–02:40.06`）验证运镜、粒子、字幕描边与高潮切镜，再扩展到全片 `RenaiNouFull`。
