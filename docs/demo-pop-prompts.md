# 《恋愛脳》18s 日系波普手书标杆 Demo 专用生图提示词（4 张纯平涂·去 AI 油腻感）

> **设计目标**：彻底摒弃厚涂、软光晕、丁达尔紫金光斑与复杂房间背景；向**《恋愛脳》官方 MV / 寺田てら式日系波普手书（Pop-Tegaki）**对齐——**粗细变化明显的利落黑墨手绘线 + 纯平涂高对比撞色色块 + 极度克制的 2 阶硬边赛璐璐阴影 + 纯 `#FFFFFF` 实心白底**。
>
> **入库路径**：统一放到 `public/assets/demo/`（已由 `Root.tsx` 与 `PopDemoSlice` 自动探测加载；若暂未放图，`PopDemoSlice` 会自动用矢量波普徽章与动态几何主视觉占位并正常渲染）。

---

## 0. 全局复用后缀（必须拼在每条 Prompt 末尾，锁死去 AI 油腻感）

* **参考图必挂**：
  * `materials/characters/蓝色大肥鱼角色设定图.png`（DeepSeek）
  * `materials/characters/Claude大小姐：贵族橘发角色设定集.png`（Claude 正比）
  * `materials/characters/Claude大小姐Q版设定卡.png`（Claude Q 版 + 小螃蟹，仅槽位 4 需要）

* **`[Style-Pop-Tegaki]`（每次生图完整复制拼到最后）**：
```text
Style-Pop-Tegaki: Modern Japanese Vocaloid pop tegaki MV illustration in the spirit of Terada Tera and Nanakari "Renai Nou" style. Bold, expressive hand-inked black outlines with crisp pen-pressure variation, PURE FLAT graphic 2-step cel colors ONLY (no soft airbrush gradients, NO painterly rendering, NO volumetric lighting, NO Tyndall light beams, NO bokeh, NO bloom, NO 3D depth-of-field, NO room background, NO floor shadow). High-contrast vibrant pop palette: electric cobalt blue (#1F6FEB), sky cyan (#4CC9F0), and deep ink (#141724) for DeepSeek; vivid tangerine orange (#FF6A2B), amber gold (#FFB703), warm cream (#FAF4E8), and espresso brown (#4A342D) for Claude. Pure uniform #FFFFFF solid white background, crisp graphic silhouettes, DeepSeek's blue ribbon strictly on her left ear-fin + single curved ahoge, Claude's gold sunburst + dark-brown bow strictly on the left side of her head, no text, no speech bubbles, no watermark.
```

---

## 1. `demo-01-sway`｜2×1 双帧波普摇摆精灵图（用于 Scene 1 & Scene 6）

* **目标路径**：`public/assets/demo/demo-01-sway.png` & `public/assets/demo/demo-01-sway-b.png`
* **参考图**：`蓝色大肥鱼角色设定图.png` + `Claude大小姐：贵族橘发角色设定集.png`
* **入库切片命令**（自动切成左右 2 帧并抠除 `#FFFFFF` 白底 + 居中脚底对齐）：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <原图.png> 2 1 public\assets\demo\demo-01-sway --cutout-bg
  ```
* **Prompt**：
  > A clean 2-column horizontal sprite sheet (`2x1` grid, wide white gap down the middle, ZERO divider border lines) on a pure `#FFFFFF` solid white background showing the exact same anime duo swaying to a pop beat in two frames:
  > - (Left cell, Sway Left) DeepSeek hugging her large blue whale tail tilting cheerfully 10 degrees LEFT with sparkling flat-cel eyes and wide playful grin; beside her, Claude tilting 10 degrees LEFT steadying her left-side gold sunburst hairpiece with one hand and holding her dark-brown hardcover book with a cool slight smile.
  > - (Right cell, Sway Right) The exact same characters, outfits, and proportions now tilted cleanly 10 degrees RIGHT as the beat flips, DeepSeek winking playfully while swinging her tail to the right and Claude's orange hair ribbons fluttering cleanly right.
  > + [Style-Pop-Tegaki]

---

## 2. `demo-02-deepseek-pop`｜DeepSeek 高张力半身波普立绘（用于 Scene 2 & Scene 4 左视差层）

* **目标路径**：`public/assets/demo/demo-02-deepseek-pop.png`
* **参考图**：`蓝色大肥鱼角色设定图.png`
* **入库抠底命令**：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --normalize-image <原图.png> public\assets\demo\demo-02-deepseek-pop.png --cutout-bg
  ```
* **Prompt**：
  > Graphic upper-body pop tegaki character cutout of DeepSeek isolated on a pure `#FFFFFF` solid white background (waist-up portrait framed cleanly inside margins): tilting her head playfully with a bold mischievous fang grin, winking one ocean-blue eye while pointing forward playfully toward the viewer with her fingers (clean crisp five-finger hand anatomy), gradient cobalt-to-cyan hair drawn in sharp graphic flat-cel shapes, white frilly maid headband, single curved ahoge bouncing high, small blue ribbon strictly on her left ear-fin, navy maid dress with crisp white apron. High-attitude pop poster pose. + [Style-Pop-Tegaki]

---

## 3. `demo-03-claude-pop`｜Claude 竖书遮脸锐利眼神立绘（用于 Scene 2、Scene 4、Scene 5 右视差层）

* **目标路径**：`public/assets/demo/demo-03-claude-pop.png`
* **参考图**：`Claude大小姐：贵族橘发角色设定集.png`
* **入库抠底命令**：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --normalize-image <原图.png> public\assets\demo\demo-03-claude-pop.png --cutout-bg
  ```
* **Prompt**：
  > Graphic upper-body pop tegaki character cutout of Claude isolated on a pure `#FFFFFF` solid white background (waist-up portrait framed cleanly inside margins): raising her closed dark-brown gold-sunburst hardcover book crisply upright right in front of her mouth and nose like a sharp shield, peeking over the top edge of the book with cool sharp amber-orange eyes and flat stylized pink pop blush dashes across her cheeks, bright tangerine-orange hair with bold sharp graphic strands, gold sunburst + dark-brown ribbon pinned strictly on the left side of her head, crisp white high-collar orange-trimmed capelet dress. + [Style-Pop-Tegaki]

---

## 4. `demo-04-chibi-chaos`｜2×1 Q 版扑抱与竖书拦截精灵图（用于 Scene 5 `(恋愛NO！)` 对冲）

* **目标路径**：`public/assets/demo/demo-04-chibi-chaos.png` & `public/assets/demo/demo-04-chibi-chaos-b.png`
* **参考图**：`蓝色大肥鱼角色设定图.png` + `Claude大小姐Q版设定卡.png`
* **入库切片命令**：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <原图.png> 2 1 public\assets\demo\demo-04-chibi-chaos --cutout-bg
  ```
* **Prompt**：
  > A crisp 2-column horizontal sprite sheet (`2x1` grid, generous white gap down the middle, ZERO box borders) on pure `#FFFFFF` solid white background featuring 2.5-head-tall chibi DeepSeek and chibi Claude:
  > - (Left cell, Frame 1 Lunge) Chibi DeepSeek opening both arms wide rushing excitedly forward with starry sparkles and floating mini blue whale icon; chibi Claude on the right bracing back raising her book with wide surprised eyes.
  > - (Right cell, Frame 2 Block NO!) Chibi Claude swiftly slamming her upright dark-brown gold-sunburst hardcover book flat right in front of chibi DeepSeek's face with crisp deadpan eyes and mini orange crab mascot (`🦀`) beside her; chibi DeepSeek squished slightly back against the book cover pouting comically.
  > + [Style-Pop-Tegaki]
