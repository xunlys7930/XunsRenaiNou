# 《恋愛脳 / DeepSeek × Claude》Pop-Tegaki 全片 9 幕工程路线图与 Batch A / B 提示词

> **视觉定调**：全片按用户拍板的 **`PopDemoSlice` 日系波普手书（Pop-Tegaki）** 风格重构 `RenaiNouFull`——粗细变化明显的黑墨手绘线 + 纯平涂 2 阶硬边赛璐璐 + 纯 `#FFFFFF` 实心底抠透明贴纸 + Remotion 60fps 动态网格/频谱/弹跳排版大字 + 方案 A 底部极简中文字幕条。
>
> **效率策略（精简 16 组原画撑起 3 分 06 秒全片）**：依靠 Code Motion Graphics（转场、分屏、SVG 描边、频谱、3D 倾角、歌词弹跳、过载能量条与 Q 版小剧场）放大演出密度，**全片只需 16 组高纯度角色套图**（已定稿 4 组 + 后续 A/B/C 三批共 12 组），无需制作 58 张满背景壁纸。

---

## 一、全片 9 幕 Pop-Tegaki 架构总表（`00:00.00 – 03:06.50`）

| 幕次 | Act ID & 段落 | 时间 / 帧范围 | Cue 范围 | 核心波普视觉母题与动态图形设计 | 所需角色素材槽位 | 就绪状态 |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **Act 1** | `intro`｜前奏开场 | `00:00.0 – 00:13.3` (`0–798`) | `jp-001`–`jp-004` | 奶油底波普斜格推进 + 蓝橘鲸鱼/日芒圆环交替 + 双人摇摆与遮书对视 + 心跳 BPM 脉冲导入 | **复用已定稿 `demo-01-sway` / `demo-02` / `demo-03`** | **已完成并验收** |
| **Act 2** | `title-card`｜间奏标题卡 | `00:13.3 – 00:18.9` (`798–1133`) | 间奏留白 | 高速蓝橘斜切拉幕 + 巨型三色海报锁字《恋愛脳 feat. DeepSeek × Claude》+ 角色剪影波普波点展开 | **复用已定稿 `demo-01` / `demo-02` / `demo-03`** | **已完成并验收** |
| **Act 3** | `verse-a1`｜主歌 A1 | `00:18.9 – 00:37.2` (`1133–2231`) | `jp-005`–`jp-010` | 病历/问卷波普表格 UI + 偷看干饭碗翻车（呆毛直立！）+ `STOP!!` 警示封条与对视定格卡拍 | **Batch A**：`pop-a1-bowl-panic`、`pop-a2-eye-contact-freeze` | **已完成并验收** |
| **Act 4** | `pre-chorus-b1`｜导歌 B1 | `00:37.2 – 00:57.3` (`2231–3438`) | `jp-011`–`jp-017` | 节奏推进箭头 + Q 版比 1-2-3 计数 + 轻敲书本吐槽 + 左右分屏心理战（`言えない / 言わない`） | **Batch A**：`pop-a3-unsaid-split`、`pop-a4-chibi-123` | **已完成并验收** |
| **Act 5** | `chorus-1`｜副歌 1 完整版 | `00:57.3 – 01:22.1` (`3438–4926`) | `jp-018`–`jp-029` | 已有 `PopDemoSlice` 6 幕（`まわる`、`沼ってる`、`OVERLOAD`、`アイ脳ユー`、`恋愛NO！`、`恋愛脳！`）**扩充第 7–8 幕**覆盖 `だって表面じゃまだ (恋愛NO！) / ほんとは重度の (恋愛脳！)` | **复用已定稿 `demo-01`–`demo-04`** | **已完成并验收** |
| **Act 6** | `interlude-mime`｜间奏默剧 | `01:22.1 – 01:34.6` (`4926–5678`) | 间奏留白 | 无字幕纯节拍卡点舞台：节拍音符弹跳、Q 版举牌「再坐一会儿」、频谱圆盘切换 | **Batch B**：`pop-b1-mime-notes`（+ `demo-04` 复用） | 提示词已就绪（待 Batch B 出图） |
| **Act 7** | `verse-a2-fast`｜主歌 A2 快念 | `01:34.6 – 01:58.9` (`5678–7135`) | `jp-030`–`jp-044` | 100 分考卷满分盖章、独占宣言泡泡框、`嘘の嘘` 高速镜像鬼畜套娃分屏对切 | **Batch B**：`pop-b2-100pt-smug`、`pop-b3-mine-pout`、`pop-b4-lie-loop-duo` | 提示词已就绪（待 Batch B 出图） |
| **Act 8** | `bridge-climax`｜过渡与终极高潮 | `01:58.9 – 02:53.0` (`7135–10380`) | `jp-045`–`jp-064` | 破界碎裂多边形瞬切 + 短暂静谧空碗特写反差 + 双人贴近拥抱大高潮 + 终幕连续 `恋愛NO！/ 恋愛脳！` 对冲 | **Batch C**：`pop-c1-boundary-reach`、`pop-c2-empty-bowl-quiet`、`pop-c3-climax-embrace` | 后续 Batch C |
| **Act 9** | `outro-endcard`｜尾奏与谢幕 | `02:53.0 – 03:06.5` (`10380–11190`) | 尾奏留白 | Q 版挥手谢幕 + `制作鸣谢 / DeepSeek × Claude` 滚屏海报卡片 + 日芒鲸尾徽章定格收尾 | **Batch C**：`pop-c4-outro-wave-chibi` | 后续 Batch C |

> **工程并行优势**：无需等所有画稿出齐！当前仅凭 **已定稿的 4 组 `assets/demo/` 素材**，就能立刻把 **Act 1（前奏）+ Act 2（标题卡）+ Act 5（副歌 1 完整 25 秒）** 直接移植进 `RenaiNouFull` 验证运行。

---

## 二、精简 16 组全片角色素材池规划

1. **已定稿（4 组 → `public/assets/demo/`，6 张紧致 PNG）**：
   * `demo-01-sway`（2×1 双人摇摆）、`demo-02-deepseek-pop`（DeepSeek 指点立绘）、`demo-03-claude-pop`（Claude 竖书遮面）、`demo-04-chibi-chaos`（2×1 Q 版扑抱拦截）。
2. **Batch A（4 组 → `public/assets/pop/`，8 张紧致 PNG，优先用于 Act 3 & Act 4）**：
   * `pop-a1-bowl-panic`（2×1 半身 `--seal-bottom`）：大肥鱼拿蓝鲸瓷碗从偷瞄装傻切到慌张狂扒掩饰，呆毛吓直；
   * `pop-a2-eye-contact-freeze`（2×1 半身 `--seal-bottom`）：Claude 放低书角锐利侧目偷瞥 + DeepSeek 四目相对瞬间当机僵直；
   * `pop-a3-unsaid-split`（2×1 半身 `--seal-bottom`）：言わない嘴硬侧身抱鲸尾 vs Claude 垂眸轻压书角微红耳尖；
   * `pop-a4-chibi-123`（2×1 全身 Q 版）：Q 版大肥鱼比「3」手势欢脱出场 vs Q 版 Claude 轻敲书背（带茶杯小螃蟹）。
3. **Batch B（4 组，后续 Act 6 & Act 7 快念使用）**：
   * `pop-b1-mime-notes`（2×1 Q 版间奏举牌吹泡泡）、`pop-b2-100pt-smug`（2×1 考卷暴露得意/羞恼）、`pop-b3-mine-pout`（2×1 独占宣言鼓脸）、`pop-b4-lie-loop-duo`（2×1 `嘘の嘘` 正反表情极速反转）。
4. **Batch C（4 组，后续 Act 8 & Act 9 高潮/尾奏使用）**：
   * `pop-c1-boundary-reach`（2×1 融化边界伸手对构图）、`pop-c2-empty-bowl-quiet`（2×1 抱空碗发呆 vs Claude 空手走来特写）、`pop-c3-climax-embrace`（2×1 拥抱发糖高潮二段定格）、`pop-c4-outro-wave-chibi`（2×1 尾奏双 Q 版比心挥手谢幕）。

---

## 三、Batch A 一键复制完整提示词（ChatGPT Image 2.6 直接使用）

> 以下 4 条提示词均已内嵌完整画幅说明、参考图映射以及去 AI 油腻的波普平涂风格锁词（可直接整段复制，无需再手动替换任何占位符）。

### 1. `pop-a1-bowl-panic`｜2×1 偷瞄与抱碗慌张掩饰精灵图（用于 `jp-005`–`jp-007`）
* **参考图必挂**：[蓝色大肥鱼角色设定图.png](file:///d:/project/Art/RenaiNou/materials/characters/%E8%93%9D%E8%89%B2%E5%A4%A7%E8%82%A5%E9%B1%BC%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E5%9B%BE.png)
* **入库切片命令**（保存到 `public\assets\pop\`）：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <原图.png> 2 1 public\assets\pop\pop-a1-bowl-panic --cutout-bg --tight --seal-bottom
  ```
* **完整 Prompt**：
```text
16:9 wide horizontal canvas with generous top and side margins. Reference character: the blue-haired maid girl with a blue whale tail, translucent whale ear-fins, single curved ahoge, and small light-blue ribbon strictly on her left ear-fin is DeepSeek.

A clean 2-column horizontal sprite sheet (2x1 grid, wide pure-white gap down the middle, ZERO divider border lines, ZERO frames) on a pure #FFFFFF solid white background showing waist-up DeepSeek in two comedic expressions holding her white porcelain rice bowl (printed with a small navy whale icon) and wooden chopsticks:
- (Left half, Smug Peek) DeepSeek holding the porcelain rice bowl low near her chest, tilting her head slyly to peek upward with half-moon teasing eyes and a playful cat-like grin, her single ahoge curved cheerfully.
- (Right half, Busted Panic) DeepSeek caught red-handed! Quickly pulling the rice bowl right up in front of her lower face while fluffing into flustered panic, rosy pop blush dashes across her cheeks, wide flustered eyes darting sideways, and her single ahoge shooting straight bolt-upright like an exclamation antenna.

Style: Modern Japanese Vocaloid pop tegaki MV illustration in the spirit of Terada Tera and Nanakari "Renai Nou" style. Bold, expressive hand-inked black outlines with crisp pen-pressure variation, PURE FLAT graphic 2-step cel colors ONLY (no soft airbrush gradients, NO painterly rendering, NO volumetric lighting, NO Tyndall light beams, NO bokeh, NO bloom, NO 3D depth-of-field, NO room background, NO floor shadow). High-contrast vibrant pop palette: electric cobalt blue (#1F6FEB), sky cyan (#4CC9F0), navy dress (#141724), and crisp white ruffled apron (#FFFFFF). Pure uniform #FFFFFF solid white background, crisp graphic silhouettes, blue ribbon strictly on her left ear-fin, clean five-finger hand anatomy, no text, no speech bubbles, no watermark.
```

---

### 2. `pop-a2-eye-contact-freeze`｜2×1 锐利侧目对视与呆住精灵图（用于 `jp-008`–`jp-010`）
* **参考图必挂**：[蓝色大肥鱼角色设定图.png](file:///d:/project/Art/RenaiNou/materials/characters/%E8%93%9D%E8%89%B2%E5%A4%A7%E8%82%A5%E9%B1%BC%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E5%9B%BE.png) + [Claude大小姐：贵族橘发角色设定集.png](file:///d:/project/Art/RenaiNou/materials/characters/Claude%E5%A4%A7%E5%B0%8F%E5%A7%90%EF%BC%9A%E8%B4%B5%E6%97%8F%E6%A9%98%E5%8F%91%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E9%9B%86.png)
* **入库切片命令**：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <原图.png> 2 1 public\assets\pop\pop-a2-eye-contact-freeze --cutout-bg --tight --seal-bottom
  ```
* **完整 Prompt**：
```text
16:9 wide horizontal canvas with generous top and side margins. Reference mapping: the blue-haired maid girl with whale ear-fins and single curved ahoge is DeepSeek; the orange-haired noble girl with a gold sunburst hairpiece, dark-brown bow, white capelet dress, and dark-brown gold-sunburst hardcover book is Claude.

A clean 2-column horizontal sprite sheet (2x1 grid, wide pure-white gap down the middle, ZERO divider border lines, ZERO frames) on a pure #FFFFFF solid white background featuring two waist-up reaction portraits for an eye-contact "STOP! Is this a trap?!" beat:
- (Left half, Claude Sharp Side-Glance) Waist-up portrait of Claude lowering her dark-brown gold-sunburst hardcover book just slightly below her mouth, shooting a sharp cool sidelong glance directly at the viewer with crisp amber eyes and a tiny composed smirk, her gold sunburst ornament and dark-brown ribbon pinned strictly on the left side of her head.
- (Right half, DeepSeek Brain-Freeze) Waist-up portrait of DeepSeek frozen completely stiff in shock, hands raised near her chest, huge sparkling wide-open ocean-blue eyes staring straight ahead, bold pink pop blush dashes across both cheeks, open tiny "o" mouth, and her single curved ahoge standing stiff and straight up with tiny graphic shock sparks nearby.

Style: Modern Japanese Vocaloid pop tegaki MV illustration in the spirit of Terada Tera and Nanakari "Renai Nou" style. Bold, expressive hand-inked black outlines with crisp pen-pressure variation, PURE FLAT graphic 2-step cel colors ONLY (no soft airbrush gradients, NO painterly rendering, NO volumetric lighting, NO Tyndall light beams, NO bokeh, NO bloom, NO 3D depth-of-field, NO room background, NO floor shadow). High-contrast vibrant pop palette: electric cobalt blue (#1F6FEB), sky cyan (#4CC9F0), and deep ink (#141724) for DeepSeek; vivid tangerine orange (#FF6A2B), amber gold (#FFB703), warm cream (#FAF4E8), and espresso brown (#4A342D) for Claude. Pure uniform #FFFFFF solid white background, crisp graphic silhouettes, DeepSeek's blue ribbon strictly on her left ear-fin, Claude's gold sunburst + dark-brown bow strictly on the left side of her head, no text, no speech bubbles, no watermark.
```

---

### 3. `pop-a3-unsaid-split`｜2×1 嘴硬抱尾与轻压书角精灵图（用于 `jp-015`–`jp-017`）
* **参考图必挂**：[蓝色大肥鱼角色设定图.png](file:///d:/project/Art/RenaiNou/materials/characters/%E8%93%9D%E8%89%B2%E5%A4%A7%E8%82%A5%E9%B1%BC%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E5%9B%BE.png) + [Claude大小姐：贵族橘发角色设定集.png](file:///d:/project/Art/RenaiNou/materials/characters/Claude%E5%A4%A7%E5%B0%8F%E5%A7%90%EF%BC%9A%E8%B4%B5%E6%97%8F%E6%A9%98%E5%8F%91%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E9%9B%86.png)
* **入库切片命令**：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <原图.png> 2 1 public\assets\pop\pop-a3-unsaid-split --cutout-bg --tight --seal-bottom
  ```
* **完整 Prompt**：
```text
16:9 wide horizontal canvas with generous top and side margins. Reference mapping: the blue-haired maid girl hugging a thick blue whale tail with a single ahoge is DeepSeek; the orange-haired noble girl with gold sunburst hairpiece and dark-brown hardcover book is Claude.

A clean 2-column horizontal sprite sheet (2x1 grid, wide pure-white gap down the middle, ZERO divider border lines, ZERO frames) on a pure #FFFFFF solid white background featuring two waist-up portraits for a bashful "can't say it / want to keep it ambiguous" split-screen scene:
- (Left half, DeepSeek Bashful Pout) Waist-up portrait of DeepSeek turning her shoulders slightly aside, tightly hugging her own fluffy blue whale tail against her white apron, puffing her cheeks in a stubborn tsundere pout while stealing a sideways glance toward the right with rosy pop blush lines.
- (Right half, Claude Quiet Restraint) Waist-up portrait of Claude tilting her head slightly downward looking calmly at her closed dark-brown gold-sunburst hardcover book, gently pressing her slender fingertips against the corner of the book cover with soft parted lips and delicate pink blush tints at the tips of her ears and cheeks.

Style: Modern Japanese Vocaloid pop tegaki MV illustration in the spirit of Terada Tera and Nanakari "Renai Nou" style. Bold, expressive hand-inked black outlines with crisp pen-pressure variation, PURE FLAT graphic 2-step cel colors ONLY (no soft airbrush gradients, NO painterly rendering, NO volumetric lighting, NO Tyndall light beams, NO bokeh, NO bloom, NO 3D depth-of-field, NO room background, NO floor shadow). High-contrast vibrant pop palette: electric cobalt blue (#1F6FEB), sky cyan (#4CC9F0), and deep ink (#141724) for DeepSeek; vivid tangerine orange (#FF6A2B), amber gold (#FFB703), warm cream (#FAF4E8), and espresso brown (#4A342D) for Claude. Pure uniform #FFFFFF solid white background, crisp graphic silhouettes, DeepSeek's blue ribbon strictly on her left ear-fin + single ahoge, Claude's gold sunburst + dark-brown bow strictly on the left side of her head, clean five-finger hands, no text, no speech bubbles, no watermark.
```

---

### 4. `pop-a4-chibi-123`｜2×1 Q 版比 1-2-3 计数与轻敲吐槽精灵图（用于 `jp-011`–`jp-014`）
* **参考图必挂**：[蓝色大肥鱼角色设定图.png](file:///d:/project/Art/RenaiNou/materials/characters/%E8%93%9D%E8%89%B2%E5%A4%A7%E8%82%A5%E9%B1%BC%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E5%9B%BE.png) + [Claude大小姐Q版设定卡.png](file:///d:/project/Art/RenaiNou/materials/characters/Claude%E5%A4%A7%E5%B0%8F%E5%A7%90Q%E7%89%88%E8%AE%BE%E5%AE%9A%E5%8D%A1.png)
* **入库切片命令**：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <原图.png> 2 1 public\assets\pop\pop-a4-chibi-123 --cutout-bg --tight
  ```
* **完整 Prompt**：
```text
16:9 wide horizontal canvas with generous margins around heads, hands, tails, and shoes. Reference mapping: convert the blue-haired maid girl with a blue whale tail and single curved ahoge into a 2.5-head-tall chibi as DeepSeek; use the attached chibi reference sheet of the orange-haired noble girl (with gold sunburst hairpiece, dark-brown bow, dark-brown hardcover book, and tiny orange crab mascot) as chibi Claude.

A crisp 2-column horizontal sprite sheet (2x1 grid, wide pure-white gap down the middle, ZERO divider border lines, ZERO frames) on a pure #FFFFFF solid white background featuring full-body 2.5-head-tall chibis:
- (Left half, Chibi DeepSeek 1-2-3 Hop) Full-body 2.5-head-tall chibi DeepSeek bouncing energetically mid-hop on one foot, grinning with bright starry cobalt eyes while holding up three crisp fingers in a playful "3" counting gesture, her blue whale tail curving behind her and a tiny cute blue whale icon floating nearby.
- (Right half, Chibi Claude Book-Bonk) Full-body 2.5-head-tall chibi Claude standing calmly with half-closed deadpan amber eyes, raising her closed dark-brown gold-sunburst hardcover book forward in a gentle deadpan chop/bonk gesture, with her tiny cute orange crab mascot holding a tiny teacup sitting beside her boots.

Style: Modern Japanese Vocaloid pop tegaki MV illustration in the spirit of Terada Tera and Nanakari "Renai Nou" style. Bold, expressive hand-inked black outlines with crisp pen-pressure variation, PURE FLAT graphic 2-step cel colors ONLY (no soft airbrush gradients, NO painterly rendering, NO volumetric lighting, NO Tyndall light beams, NO bokeh, NO bloom, NO 3D depth-of-field, NO room background, NO floor shadow). High-contrast vibrant pop palette: electric cobalt blue (#1F6FEB), sky cyan (#4CC9F0), and deep ink (#141724) for DeepSeek; vivid tangerine orange (#FF6A2B), amber gold (#FFB703), warm cream (#FAF4E8), and espresso brown (#4A342D) for Claude. Pure uniform #FFFFFF solid white background, crisp graphic silhouettes, DeepSeek's blue ribbon strictly on her left ear-fin + single curved ahoge, Claude's gold sunburst + dark-brown bow strictly on the left side of her head, no text, no numbers, no letters, no speech bubbles, no watermark.
```

---

## 四、Batch B 一键复制完整提示词（ChatGPT Image 2.6 直接使用）

> 以下 4 条提示词用于制作 **Act 6（间奏默剧 `01:22.1–01:34.6`）** 与 **Act 7（主歌 A2 快念 `01:34.6–02:01.7`）**，均已内嵌完整 `16:9` 留白约束、参考图映射及与 Batch A 完全一致的波普平涂风格锁词（整段复制即用）。

### 1. `pop-b1-mime-notes`｜2×1 Q 版间奏举牌与书上喝茶打拍精灵图（用于 Act 6 间奏 `01:22.1–01:34.6`）
* **参考图必挂**：[蓝色大肥鱼角色设定图.png](file:///d:/project/Art/RenaiNou/materials/characters/%E8%93%9D%E8%89%B2%E5%A4%A7%E8%82%A5%E9%B1%BC%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E5%9B%BE.png) + [Claude大小姐Q版设定卡.png](file:///d:/project/Art/RenaiNou/materials/characters/Claude%E5%A4%A7%E5%B0%8F%E5%A7%90Q%E7%89%88%E8%AE%BE%E5%AE%9A%E5%8D%A1.png)
* **入库切片命令**：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <原图.png> 2 1 public\assets\pop\pop-b1-mime-notes --cutout-bg --tight
  ```
* **完整 Prompt**：
```text
16:9 wide horizontal canvas with generous top, bottom, and side margins around heads, hands, tails, signboards, and boots. Reference mapping: convert the blue-haired maid girl with a blue whale tail, translucent whale ear-fins, and single curved ahoge into a 2.5-head-tall chibi as DeepSeek; use the attached chibi reference sheet of the orange-haired noble girl (with gold sunburst hairpiece, dark-brown bow, dark-brown gold-sunburst hardcover book, and tiny orange crab mascot) as chibi Claude.

A crisp 2-column horizontal sprite sheet (2x1 grid, wide pure-white gap down the middle, ZERO divider border lines, ZERO frames) on a pure #FFFFFF solid white background featuring full-body 2.5-head-tall chibis for a playful instrumental beat interlude:
- (Left half, Chibi DeepSeek Pop Sign & Bubbles) Full-body 2.5-head-tall chibi DeepSeek hopping cheerfully on her tiptoes with a sparkling wink, cheerfully holding up a blank white wooden mini-signboard framed with a clean dark-ink outline (strictly empty white center, ZERO text, ZERO symbols inside the sign), her blue whale tail swaying behind her and tiny crisp cyan graphic soap-bubbles floating nearby.
- (Right half, Chibi Claude Tea & Music Beat) Full-body 2.5-head-tall chibi Claude perched gracefully on top of her closed dark-brown gold-sunburst hardcover book while holding a dainty porcelain teacup with both hands, tapping one tiny boot to the music beat with a gentle relaxed smile, and her tiny cute orange crab mascot bouncing cheerfully beside her on the edge of the book.

Style: Modern Japanese Vocaloid pop tegaki MV illustration in the spirit of Terada Tera and Nanakari "Renai Nou" style. Bold, expressive hand-inked black outlines with crisp pen-pressure variation, PURE FLAT graphic 2-step cel colors ONLY (no soft airbrush gradients, NO painterly rendering, NO volumetric lighting, NO Tyndall light beams, NO bokeh, NO bloom, NO 3D depth-of-field, NO room background, NO floor shadow). High-contrast vibrant pop palette: electric cobalt blue (#1F6FEB), sky cyan (#4CC9F0), and deep ink (#141724) for DeepSeek; vivid tangerine orange (#FF6A2B), amber gold (#FFB703), warm cream (#FAF4E8), and espresso brown (#4A342D) for Claude. Pure uniform #FFFFFF solid white background, crisp graphic silhouettes, DeepSeek's blue ribbon strictly on her left ear-fin + single curved ahoge, Claude's gold sunburst + dark-brown bow strictly on the left side of her head, clean five-finger hands, no text, no numbers, no letters, no speech bubbles, no watermark.
```

---

### 2. `pop-b2-100pt-smug`｜2×1 得意亮卷与羞恼抗议精灵图（用于 `jp-030`–`jp-035`）
* **参考图必挂**：[蓝色大肥鱼角色设定图.png](file:///d:/project/Art/RenaiNou/materials/characters/%E8%93%9D%E8%89%B2%E5%A4%A7%E8%82%A5%E9%B1%BC%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E5%9B%BE.png) + [Claude大小姐：贵族橘发角色设定集.png](file:///d:/project/Art/RenaiNou/materials/characters/Claude%E5%A4%A7%E5%B0%8F%E5%A7%90%EF%BC%9A%E8%B4%B5%E6%97%8F%E6%A9%98%E5%8F%91%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E9%9B%86.png)
* **入库切片命令**：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <原图.png> 2 1 public\assets\pop\pop-b2-100pt-smug --cutout-bg --tight --seal-bottom
  ```
* **完整 Prompt**：
```text
16:9 wide horizontal canvas with generous top and side margins. Reference mapping: the blue-haired maid girl with whale ear-fins, blue whale tail, and single curved ahoge is DeepSeek; the orange-haired noble girl with a gold sunburst hairpiece, dark-brown bow, white capelet dress, and dark-brown gold-sunburst hardcover book is Claude.

A clean 2-column horizontal sprite sheet (2x1 grid, wide pure-white gap down the middle, ZERO divider border lines, ZERO frames) on a pure #FFFFFF solid white background featuring two waist-up reaction portraits for an "answer sheet exposed / 100 points / don't act cool!" beat:
- (Left half, DeepSeek Smug Answer-Sheet Reveal) Waist-up portrait of DeepSeek leaning forward with a triumphant smug cat-grin and twinkling cobalt-blue eyes, holding up a crisp white test-paper sheet displaying only clean horizontal ruled lines and a bold red double-circle grading mark (strictly ZERO numbers, ZERO text), pointing proudly at the paper with her other index finger while her single curved ahoge perks cheerfully.
- (Right half, Claude Flustered Protest) Waist-up portrait of Claude with her composure cracked: vivid pink pop blush dashes across her cheeks, golden amber eyebrows knitted in cute indignant protest, pointing one slender index finger forward while clutching her dark-brown gold-sunburst hardcover book tightly against her chest, her orange hair ribbons fluttering dynamically.

Style: Modern Japanese Vocaloid pop tegaki MV illustration in the spirit of Terada Tera and Nanakari "Renai Nou" style. Bold, expressive hand-inked black outlines with crisp pen-pressure variation, PURE FLAT graphic 2-step cel colors ONLY (no soft airbrush gradients, NO painterly rendering, NO volumetric lighting, NO Tyndall light beams, NO bokeh, NO bloom, NO 3D depth-of-field, NO room background, NO floor shadow). High-contrast vibrant pop palette: electric cobalt blue (#1F6FEB), sky cyan (#4CC9F0), and deep ink (#141724) for DeepSeek; vivid tangerine orange (#FF6A2B), amber gold (#FFB703), warm cream (#FAF4E8), and espresso brown (#4A342D) for Claude. Pure uniform #FFFFFF solid white background, crisp graphic silhouettes, DeepSeek's blue ribbon strictly on her left ear-fin + single curved ahoge, Claude's gold sunburst + dark-brown bow strictly on the left side of her head, clean five-finger hands, no text, no numbers, no letters, no speech bubbles, no watermark.
```

---

### 3. `pop-b3-mine-pout`｜2×1 霸道专属索要与害羞摆手精灵图（用于 `jp-036`–`jp-038`）
* **参考图必挂**：[蓝色大肥鱼角色设定图.png](file:///d:/project/Art/RenaiNou/materials/characters/%E8%93%9D%E8%89%B2%E5%A4%A7%E8%82%A5%E9%B1%BC%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E5%9B%BE.png) + [Claude大小姐：贵族橘发角色设定集.png](file:///d:/project/Art/RenaiNou/materials/characters/Claude%E5%A4%A7%E5%B0%8F%E5%A7%90%EF%BC%9A%E8%B4%B5%E6%97%8F%E6%A9%98%E5%8F%91%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E9%9B%86.png)
* **入库切片命令**：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <原图.png> 2 1 public\assets\pop\pop-b3-mine-pout --cutout-bg --tight --seal-bottom
  ```
* **完整 Prompt**：
```text
16:9 wide horizontal canvas with generous top and side margins. Reference mapping: the blue-haired maid girl with whale ear-fins, blue whale tail, and single curved ahoge is DeepSeek; the orange-haired noble girl with a gold sunburst hairpiece, dark-brown bow, white capelet dress, and dark-brown gold-sunburst hardcover book is Claude.

A clean 2-column horizontal sprite sheet (2x1 grid, wide pure-white gap down the middle, ZERO divider border lines, ZERO frames) on a pure #FFFFFF solid white background featuring two waist-up portraits for a playful possessive "instant mine / want to keep you all to myself" beat:
- (Left half, DeepSeek Possessive "Mine!" Claim) Waist-up portrait of DeepSeek leaning eagerly toward the right with sparkling heart-struck cobalt-blue eyes and bold pink pop blush dashes, reaching both hands playfully forward in a grabby claim gesture while her thick blue whale tail curls protectively around her side, her single ahoge curling playfully like a tiny heart.
- (Right half, Claude Shy Denial Wave) Waist-up portrait of Claude turning her face slightly away with heavy rosy pop blush across her cheeks and ear tips, waving one open hand hastily in flustered denial while hugging her dark-brown gold-sunburst hardcover book tightly with the other arm, peeking nervously sideways with shimmering amber eyes.

Style: Modern Japanese Vocaloid pop tegaki MV illustration in the spirit of Terada Tera and Nanakari "Renai Nou" style. Bold, expressive hand-inked black outlines with crisp pen-pressure variation, PURE FLAT graphic 2-step cel colors ONLY (no soft airbrush gradients, NO painterly rendering, NO volumetric lighting, NO Tyndall light beams, NO bokeh, NO bloom, NO 3D depth-of-field, NO room background, NO floor shadow). High-contrast vibrant pop palette: electric cobalt blue (#1F6FEB), sky cyan (#4CC9F0), and deep ink (#141724) for DeepSeek; vivid tangerine orange (#FF6A2B), amber gold (#FFB703), warm cream (#FAF4E8), and espresso brown (#4A342D) for Claude. Pure uniform #FFFFFF solid white background, crisp graphic silhouettes, DeepSeek's blue ribbon strictly on her left ear-fin + single curved ahoge, Claude's gold sunburst + dark-brown bow strictly on the left side of her head, clean five-finger hands, no text, no numbers, no letters, no speech bubbles, no watermark.
```

---

### 4. `pop-b4-lie-loop-duo`｜2×1 双人正反谎言套娃反转精灵图（用于 `jp-039`–`jp-044`）
* **参考图必挂**：[蓝色大肥鱼角色设定图.png](file:///d:/project/Art/RenaiNou/materials/characters/%E8%93%9D%E8%89%B2%E5%A4%A7%E8%82%A5%E9%B1%BC%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E5%9B%BE.png) + [Claude大小姐：贵族橘发角色设定集.png](file:///d:/project/Art/RenaiNou/materials/characters/Claude%E5%A4%A7%E5%B0%8F%E5%A7%90%EF%BC%9A%E8%B4%B5%E6%97%8F%E6%A9%98%E5%8F%91%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E9%9B%86.png)
* **入库切片命令**：
  ```powershell
  .\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <原图.png> 2 1 public\assets\pop\pop-b4-lie-loop-duo --cutout-bg --tight --seal-bottom
  ```
* **完整 Prompt**：
```text
16:9 wide horizontal canvas with generous top and side margins. Reference mapping: the blue-haired maid girl with whale ear-fins, blue whale tail, and single curved ahoge is DeepSeek; the orange-haired noble girl with a gold sunburst hairpiece, dark-brown bow, white capelet dress, and dark-brown gold-sunburst hardcover book is Claude.

A clean 2-column horizontal sprite sheet (2x1 grid, wide pure-white gap down the middle, ZERO divider border lines, ZERO frames) on a pure #FFFFFF solid white background showing the exact same waist-up shoulder-to-shoulder duo framing and character scale in two contrasting comedic states for a rapid "lie of a lie" flip loop:
- (Left half, Cool Poker-Face "It's a Lie!" Duo) Tight waist-up shoulder-to-shoulder duo of DeepSeek (left) and Claude (right) facing straight forward with ultra-composed deadpan poker faces, both crossing their two index fingers cleanly into crisp "X" gestures in front of their chests.
- (Right half, Tangled Overwhelmed "Truth Exposed!" Duo) The exact same tight waist-up shoulder-to-shoulder duo framing and character scale of DeepSeek (left) and Claude (right), now completely flustered in romantic panic: DeepSeek covering bright-red blushing cheeks with both hands while having comic dizzy spiral pop eyes and a zig-zagging ahoge; Claude hiding half of her bright blushing face behind her dark-brown gold-sunburst hardcover book while glancing helplessly sideways.

Style: Modern Japanese Vocaloid pop tegaki MV illustration in the spirit of Terada Tera and Nanakari "Renai Nou" style. Bold, expressive hand-inked black outlines with crisp pen-pressure variation, PURE FLAT graphic 2-step cel colors ONLY (no soft airbrush gradients, NO painterly rendering, NO volumetric lighting, NO Tyndall light beams, NO bokeh, NO bloom, NO 3D depth-of-field, NO room background, NO floor shadow). High-contrast vibrant pop palette: electric cobalt blue (#1F6FEB), sky cyan (#4CC9F0), and deep ink (#141724) for DeepSeek; vivid tangerine orange (#FF6A2B), amber gold (#FFB703), warm cream (#FAF4E8), and espresso brown (#4A342D) for Claude. Pure uniform #FFFFFF solid white background, crisp graphic silhouettes, DeepSeek's blue ribbon strictly on her left ear-fin + single curved ahoge, Claude's gold sunburst + dark-brown bow strictly on the left side of her head, clean five-finger hands, no text, no numbers, no letters, no speech bubbles, no watermark.
```
