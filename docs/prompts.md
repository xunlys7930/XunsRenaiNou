# 《恋愛脳 / DeepSeek × Claude》全片 AI 生图与视频提示词总表

> 本手册严格锚定 [art-bible.md](file:///d:/project/Art/RenaiNou/docs/art-bible.md) 与 [storyboard.ts](file:///d:/project/Art/RenaiNou/src/lib/storyboard.ts)，覆盖 **1 张前置补卡 + 58 个主图槽位 + 22 张手书动作差分帧 + 2 个既有 Gemini Omni（10s）视频（后续不再新增 Omni 生成）**。
>
> **手书化混搭说明（Direction A，适用于 Batch 3–6）**：
> * `[A·透明抠底差分]`：纯 `#FFFFFF` 白底无背景，先出 Frame 1 再基于 Frame 1 图生图微调出 Frame 2/3；入库带 `--cutout-bg` 抠成透明层。
> * `[B·暖纸双色手书线稿]`：暖白画纸底（`#FAF7F2`）炭笔/铅笔线稿 + 海蓝/杏橘局部平涂，大面积留白，Remotion 以 `multiply` 叠放。
> * `[C·漫画分格 / 留白特写条]`：分镜格框/对称分屏/眼神特写条 + 漫画网点与留白。
> * `[D·情绪锚点全彩完稿]`：关键情绪爆发点与 Gemini Omni 首帧才上全彩完整背景，形成轻重反差。

---

## 使用指南与全局复用块

### 1. 必挂参考图（ChatGPT Image 2.6 / Nano Banana 每次生图随附）
* **参考图 A（DeepSeek）**：[蓝色大肥鱼角色设定图.png](file:///d:/project/Art/RenaiNou/materials/characters/%E8%93%9D%E8%89%B2%E5%A4%A7%E8%82%A5%E9%B1%BC%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E5%9B%BE.png)（路径：`materials/characters/蓝色大肥鱼角色设定图.png`）
* **参考图 B（Claude）**：[Claude大小姐：贵族橘发角色设定集.png](file:///d:/project/Art/RenaiNou/materials/characters/Claude%E5%A4%A7%E5%B0%8F%E5%A7%90%EF%BC%9A%E8%B4%B5%E6%97%8F%E6%A9%98%E5%8F%91%E8%A7%92%E8%89%B2%E8%AE%BE%E5%AE%9A%E9%9B%86.png)（路径：`materials/characters/Claude大小姐：贵族橘发角色设定集.png`）
* **参考图 C（Batch 0 补出后使用）**：`materials/characters/Claude大小姐Q版设定卡.png`

### 2. 通用画风与构图后缀（按各镜 A/B/C/D 分级拼在 Prompt 末尾）

* **`[Style & Framing]`（Type D 满彩完稿专用，Batch 1–2 默认）**：
```text
Style & Framing: Clean Japanese anime cel-shaded illustration with delicate soft-ink lineart matching the attached character reference sheets, 16:9 widescreen, generous breathing margin around heads and bottom 15% clean space for subtitles, crisp silhouettes, consistent colors (#5979B6/#9CC7E8/#2E345F for DeepSeek; #E89252/#F7F1EC/#4A342D for Claude), DeepSeek's blue ribbon strictly on her left ear-fin and single curved ahoge, Claude's gold sunburst ornament + dark-brown ribbon strictly on the left side of her head, no text, no speech bubbles, no watermark, no extra fingers.
```

* **`[Style-A: Cutout Diff]`（Type A 透明抠底差分专用，严禁任何背景/地板投影）**：
```text
Style-A: Flat Japanese tegaki PV cel-shaded anime character art with bold clean ink outlines on a pure uniform #FFFFFF solid white background, NO room background, NO scenery, NO cast floor shadow, generous margins around head/tail, matching character sheets (DeepSeek #5979B6/#9CC7E8/#2E345F, blue bow strictly on left ear-fin, single curved ahoge; Claude #E89252/#F7F1EC/#4A342D, gold sunburst + dark-brown bow strictly on left side of head), no text, no watermark, no extra fingers.
```

* **`[Style-B: Dual-Tone Sketch]`（Type B 暖纸双色手书线稿专用）**：
```text
Style-B: Hand-drawn Japanese tegaki MV ink-and-pencil sketch on clean warm off-white paper (#FAF7F2), expressive charcoal lineart with selective flat ocean-blue (#5979B6) and warm apricot-orange (#E89252) marker/screentone shading accents only, generous clean paper whitespace, NO heavy painted background, exact character consistency and left-side accessories, no text, no watermark, no extra fingers.
```

* **`[Style-C: Manga Panel]`（Type C 漫画分格 / 对称分屏 / 特写条专用）**：
```text
Style-C: Crisp hand-drawn Japanese manga panel/split-screen layout on warm off-white paper (#FAF7F2) with bold black-ink panel borders, subtle halftone screentone dots, flat anime cel colors, generous margin & bottom space for lyrics, exact character consistency and left-side accessories, no text, no watermark, no extra fingers.
```

### 3. 资产归一化入库命令模板
```powershell
# 标准镜头 (1920x1080)
.\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --normalize-image <原图路径> public\assets\shots\<目标文件名>.png

# 带旋转/摇摆/震动运镜的镜头 (2304x1296, 1.2x 安全外扩)
.\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --normalize-image <原图路径> public\assets\shots\<目标文件名>.png --overscan

# Type A 纯白底手书差分图 -> 洪泛抠底为透明 PNG (可配合 --overscan)
.\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --normalize-image <原图路径> public\assets\shots\<目标文件名>.png [--overscan] --cutout-bg

# 精灵图 (COLS x ROWS) -> 自动均匀缩放并脚底/水平居中对齐切为 .png / -b.png / -c.png...
.\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --slice-sprite <精灵图.png> <列数> <行数> public\assets\shots\<jp-xxx> [--overscan] --cutout-bg

# Gemini Omni 10s 视频转码 (60fps 帧内编码 + 剥离音轨)
.\.cache\audio-venv\Scripts\python.exe scripts\prepare_assets.py --transcode-omni <原视频.mp4> public\assets\video\<jp-xxx>.mp4
```

---

## Batch 0｜前置补卡（1 张，Q 版分镜前优先定稿）

### `[Char-Q-Claude]` Claude Q 版设定卡
* **目标路径**：`materials/characters/Claude大小姐Q版设定卡.png`
* **推荐模型**：ChatGPT Image 2.6（主力定稿）
* **挂载参考**：`materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Chibi character sheet of Claude from the attached reference sheet in 16:9 layout, clean pastel cream background (`#FAF7F2`). Show 4 adorable 2.5-head-tall chibi poses: (1) calmly holding her dark-brown gold-sunburst hardcover book with neutral cool expression, (2) light karate-chop pose with half-closed deadpan eyes, (3) blushing and looking away while hugging her book, (4) sitting beside a tiny cute orange crab mascot (`🦀`) holding a warm tea cup. Maintain her exact bright orange hair (`#E89252`), warm-white high-collared orange-trimmed capelet dress (`#F7F1EC`), dark-brown laced corset (`#4A342D`), and gold sunburst ornament with dark-brown ribbon strictly on the left side of her head. Clean soft anime lineart, no random text.
* **验收红线**：头身比贴近参考图 A 里的“小小大肥鱼”Q 版；日芒发饰必须稳定在角色左侧头部；小螃蟹元素可爱不抢主角。

---

## Batch 1｜高潮垂直切片（`ClimaxSlice`：`jp-048`–`jp-056`，9 镜）

> **建议今晚主力机优先刷这一批**，入库后即可直接跑 `npm run render:climax` 预览全片高潮段成片质感。

### 1. `jp-048`｜窗边晃脚抱空碗发呆
* **目标路径**：`public/assets/shots/jp-048.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：否
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png`
* **Prompt**：
  > Medium wide shot inside a quiet sunlit study room, DeepSeek sitting alone on a wooden window bench dangling her legs in white socks and dark-blue Mary Janes, hugging an empty white porcelain rice bowl (with small navy whale logo) against her chest, staring softly out the window with a slightly wistful daydreaming expression, her curved ahoge drooping gently and her large blue whale tail resting lazily behind her. Soft warm-cool afternoon window light, quiet emotional pause. + [Style & Framing]
* **验收红线**：碗必须明显是空的；仅 DeepSeek 一人出镜，情绪略微低落但不过度悲情。

### 2. `jp-049`｜门口逆光·空手走来
* **目标路径**：`public/assets/shots/jp-049.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：`--overscan`
* **参考图**：`materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Medium shot framed toward a study room doorway bathed in warm golden-dusk backlight, Claude walking calmly forward into the room with both hands completely empty (rarely leaving her hardcover book behind on a background desk), warm amber eyes locked forward with quiet determination, long orange hair glowing softly around the edges in the sunset rim light, soft dust motes floating in the light beam. + [Style & Framing]
* **验收红线**：Claude 双手必须空着（核心反差）；背景远景桌上能隐约看见精装书留在了原位。

### 3. `jp-050`｜高潮反转·Claude 俯身贴近
* **目标路径**：`public/assets/shots/jp-050.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Dramatic close-up two-shot from a slight side angle: Claude leaning down remarkably close toward DeepSeek seated by the window, invading DeepSeek's personal space closer than ever before, Claude's warm amber eyes steady and unusually soft, faint pink blush on her cheeks, her hands resting gently on the window bench beside DeepSeek; DeepSeek leaning back slightly in wide-eyed shock, holding her empty rice bowl awkwardly. Warm golden-violet dusk glow. + [Style & Framing]
* **验收红线**：站位高低差明确（Claude 俯身压近、DeepSeek 被反杀逼退）；两人目光距离极近。

### 4. `jp-051`｜鲸尾石化·通红懵圈
* **目标路径**：`public/assets/shots/jp-051.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：否
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Close-up two-shot reacting immediately after jp-050: DeepSeek frozen completely stiff in flustered shock, her entire face bright blushing red with dizzy swirling wide eyes, ahoge standing straight up like an antenna, her large blue whale tail stiff straight as a board behind her, her empty white rice bowl tilting slightly in her trembling hands; in the foreground edge, Claude smiling faintly and knowingly with a gentle curve of her lips. + [Style & Framing]
* **验收红线**：大肥鱼呆毛立直 + 鲸尾僵直 + 脸红垮成懵圈；Claude 嘴角带一丝“得逞后的温柔轻笑”。

### 5. `jp-052`｜接过空碗·桌面轻轻叠手
* **目标路径**：`public/assets/shots/jp-052.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Intimate medium close-up centered on a warm wooden desk edge in glowing dusk light: Claude has gently taken the empty white rice bowl and set it aside in the soft-focus background, and now Claude's slender hand rests softly over DeepSeek's hand on the table, both girls leaning in softly with warm affectionate eyes, soft sunset violet-peach atmosphere. + [Style & Framing]
* **验收红线**：两只手掌手指数量与结构必须严格准确（五指清晰自然）；空碗被稳妥放到一旁。

### 6. `jp-053`｜全曲最甜高潮·蓄力扑怀抱【Gemini Omni Slot #3 首帧】
* **目标路径**：`public/assets/shots/jp-053.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > High-emotion climax two-shot in glowing rose-violet-gold dusk light: DeepSeek joyfully lunging forward into Claude's warm embrace, wrapping her arms tightly around Claude while her big blue whale tail sweeps energetically behind her; Claude leaned slightly back from the sudden momentum yet catching DeepSeek steadily with one arm wrapped affectionately around DeepSeek's back and her other hand instinctively steadying her dark-brown gold-sunburst book near the table edge, both wearing radiant happy expressions amidst floating warm dusk light. + [Style & Framing]
* **验收红线**：**先验清此首帧再生成 Gemini Omni 视频！** Claude 的“一只手环抱大肥鱼后背 + 另一只手护书”细节不能画乱。

### 7. `jp-054`｜名场面相册高速闪回
* **目标路径**：`public/assets/shots/jp-054.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：否
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Dynamic 2x2 diagonal manga-scrapbook collage frame on warm cream paper, showcasing 4 crisp candid memory snapshots of DeepSeek and Claude: (top-left) peeking over the tilted hardcover book together, (top-right) DeepSeek hiding behind her rice bowl peeking up, (bottom-left) Claude hiding her blush behind her raised book, (bottom-right) Claude's two fingers gently tugging DeepSeek's white maid apron strap. Warm nostalgic golden-hour tint. + [Style & Framing]
* **验收红线**：四格构图清晰对比，像高速翻相册记忆碎片。

### 8. `jp-055`｜漫天书页与海蓝泡泡对视
* **目标路径**：`public/assets/shots/jp-055.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：否
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Romantic poetic medium shot in a dreamy twilight sky-lit study: DeepSeek and Claude standing close face-to-face holding hands, locking eyes warmly without looking away, surrounded by drifting cream book pages and translucent glowing sky-blue bubbles floating upward, gradient violet-blue to peach-gold dusk atmosphere illuminating their blue and orange hair. + [Style & Framing]
* **验收红线**：保留纯净梦幻构图与眼神交流；书页与泡泡不可遮挡两人眼睛。

### 9. `jp-056`｜双人剪影推近·鼻尖相碰
* **目标路径**：`public/assets/shots/jp-056.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Close-up side-profile romantic silhouette shot against a luminous twilight-orange and ocean-blue backlit window: DeepSeek (left, recognizable curved ahoge, whale ear-fins, and wavy hair) and Claude (right, recognizable gold sunburst hairpiece outline and long hair) leaning foreheads close until their noses almost touch, gentle warm rim lighting outlining their profiles, serene breathless pause before the finale. + [Style & Framing]
* **验收红线**：半剪影仍须清晰辨认大肥鱼的呆毛/耳鳍与 Claude 的日芒发饰轮廓；鼻尖保持极近将触未触感。

---

## Batch 2｜前奏与标题卡（`jp-001`–`title-card`，7 镜）

### 10. `jp-001-a`｜纯白底蓝鲸尾剪影
* **目标路径**：`public/assets/shots/jp-001-a.png`｜**模型**：ChatGPT Image 2.6 / Nano Banana｜**外扩**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png`
* **Prompt**：
  > Minimalist graphic emblem centered on a clean pure warm-white background (`#FAF7F2`): a stylized sleek deep-navy and ocean-blue whale tail fluke (`#2E345F` and `#5979B6`) with subtle soft-ink outline and tiny aqua water sparkle accents, perfectly centered with wide white space around it for clockwise rotation animation. + [Style & Framing]

### 11. `jp-001-b`｜橘色日芒书签剪影
* **目标路径**：`public/assets/shots/jp-001-b.png`｜**模型**：ChatGPT Image 2.6 / Nano Banana｜**外扩**：`--overscan`
* **参考图**：`materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Minimalist graphic emblem centered on a clean pure warm-white background (`#FAF7F2`): a stylish vertical apricot-orange and dark-brown ribbon bookmark (`#E89252` / `#4A342D`) topped with an ornate golden sunburst metallic charm (`#F0B36C`), crisp clean anime lineart, perfectly centered with wide margins for counter-clockwise rotation animation. + [Style & Framing]

### 12. `jp-001-c`｜俯拍书桌双人初见
* **目标路径**：`public/assets/shots/jp-001-c.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > High-angle top-down perspective overlooking a tidy wooden study desk: on the bottom/left side, DeepSeek leaning playfully on her elbows across the desk edge, kicking her legs and cheerfully wagging her large blue whale tail in the air; opposite her on the upper/right side, Claude sitting upright with refined posture reading her open dark-brown gold-sunburst book, only her bright orange hair, sunburst hairpiece, and upper face visible over the book. Clean bright daylight study. + [Style & Framing]

### 13. `jp-002`｜撑脸凑近坏笑特写
* **目标路径**：`public/assets/shots/jp-002.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Medium close-up shot from across the desk: DeepSeek resting her chin in both palms, leaning forward playfully toward the foreground edge where Claude's open dark-brown book sits in soft focus, wearing a cheeky teasing grin with sparkling ocean-blue eyes staring straight toward Claude, her single curved ahoge playfully bent slightly like a question hook at the top. + [Style & Framing]

### 14. `jp-003`｜漫画三格竖切卡点
* **目标路径**：`public/assets/shots/jp-003.png`｜**模型**：ChatGPT Image 2.6 / Nano Banana｜**外扩**：否
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png` + `materials/characters/Claude大小姐Q版设定卡.png`
* **Prompt**：
  > Clean 3-column vertical manga panel layout separated by crisp dark-ink borders on pastel cream paper (`#FAF7F2`): (Left panel) cute chibi white porcelain rice bowl with navy whale icon and wooden chopsticks bouncing with joy sparkles; (Middle panel) chibi dark-brown hardcover book with gold sunburst emblem and orange bookmark glowing; (Right panel) adorable chibi DeepSeek and chibi Claude squeezed back-to-back together inside the narrow panel, tiny blue whale and orange crab chibi icons floating above them. + [Style & Framing]

### 15. `jp-004`｜失重飘入 → 书脊抵额头【Gemini Omni Slot #1 首帧】
* **目标路径**：`public/assets/shots/jp-004.png`｜**模型**：ChatGPT Image 2.6｜**外扩**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Dynamic medium two-shot inside a bright white-and-cream study: DeepSeek floating weightlessly forward as if in zero gravity into Claude's personal space, her long gradient-blue wavy hair, white maid apron ties, and navy ruffled skirt billowing softly in midair with a dreamy infatuated smile; Claude calmly raising one hand to gently press the spine of her closed dark-brown gold-sunburst hardcover book against DeepSeek's forehead to stop her from getting closer, Claude wearing a composed cool expression with faint warmth in her amber eyes. + [Style & Framing]
* **验收红线**：**Omni Slot #1 关键首帧！** 书脊与额头接触点自然、手部不穿模、蓝渐变发丝与裙摆具备飘浮感。

### 16. `title-card`｜书脊抵额头双色调线稿
* **目标路径**：`public/assets/shots/jp-004-lineart.png`｜**模型**：ChatGPT Image 2.6（或基于定稿 `jp-004.png` 图生图转双色调线稿）｜**外扩**：否
* **参考图**：`public/assets/shots/jp-004.png` + `materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Convert the exact composition of DeepSeek floating in and Claude holding the hardcover book spine against her forehead into a refined two-tone sketchy manga lineart illustration on warm off-white paper (`#FAF7F2`): clean charcoal-ink outlines with subtle ocean-blue (`#5979B6`) shading on DeepSeek and soft apricot-orange (`#E89252`) shading on Claude, lowered contrast in the center so title typography reads effortlessly. + [Style & Framing]

---

## Batch 3｜主歌 A1 与导歌 B1（`jp-005`–`jp-017`，13 镜 + 6 差分帧）

### 17. `jp-005`｜`[A·透明抠底差分 · 2帧]` 书桌侧面紧挨偷瞄
* **目标路径**：`public/assets/shots/jp-005.png`（Frame 1）+ `public/assets/shots/jp-005-b.png`（Frame 2）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated full-body side-profile cutout two-shot on pure `#FFFFFF` white background (only characters and a minimal outline wooden stool/chair, NO room walls or desk scenery): Claude seated upright reading her closed/half-open dark-brown gold-sunburst hardcover book; DeepSeek leaning tightly close right beside Claude, resting her chin near Claude's shoulder to peek mischievously at the book pages, her big blue whale tail sweeping upward to the left. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（随附 Frame 1 `jp-005.png`）**：
  > Keep the exact same camera angle, character positions, chairs, and pure `#FFFFFF` white background from the attached image. Only make two small tegaki animation diffs: (1) DeepSeek's big blue whale tail swings lower to the right with playful motion lines and her eyes narrow into a cheeky winking smile, (2) DeepSeek's ahoge tilts forward curiously.

### 18. `jp-006`｜`[B·暖纸双色手书线稿 · 1帧]` 嘴硬挡光·斜书 15 度
* **目标路径**：`public/assets/shots/jp-006.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`（`multiply` 叠合）
* **参考图**：`materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Upper-body close-up focus on Claude holding her open hardcover book: Claude looking slightly grumpy and aloof down at the pages ("you're blocking the light" mood), yet her left hand subtly tilts the book 15 degrees toward the left side of the frame so someone beside her can read too, right thumb holding the corner of the page; leave generous clean paper margin on the right/upper side for comic bubble overlay. + [Style-B: Dual-Tone Sketch]

### 19. `jp-007`｜`[B·暖纸双色手书线稿 · 1帧]` 蹭近半寸·耳边大小姐
* **目标路径**：`public/assets/shots/jp-007.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`（`multiply` 叠合）
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Tight medium close-up sketch two-shot on clean `#FAF7F2` paper: DeepSeek leaning in another half-inch closer until her cheek almost brushes Claude's bright orange hair, whispering teasingly near Claude's ear with a playful half-lidded smile; Claude stiffening slightly while keeping her gaze down on her book, subtle apricot-orange marker blush on the tip of Claude's ear and soft ocean-blue accent on DeepSeek's hair & ahoge. + [Style-B: Dual-Tone Sketch]

### 20. `jp-008`｜`[A·透明抠底差分 · 2帧]` 合书偏头·触电弹开
* **目标路径**：`public/assets/shots/jp-008.png`（Frame 1 合书直视）+ `public/assets/shots/jp-008-b.png`（Frame 2 触电豆豆眼）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`snap-mid`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated snappy comedic cutout two-shot on pure `#FFFFFF` white background (no desk or room background): Claude suddenly snapping her dark-brown gold-sunburst hardcover book shut and turning her head sharply toward DeepSeek with cool intense amber eyes; DeepSeek freezing mid-peek with startled round eyes. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（随附 Frame 1 `jp-008.png`）**：
  > Keep the exact same framing, Claude's pose, outfits, and pure `#FFFFFF` background from the attached image. Only modify DeepSeek into an instant electric-shock comedic reaction: DeepSeek jolts backward two inches with hilarious tiny blank dot-eyes pretending innocence, her ahoge bent into a jagged zigzag, and her big blue whale tail frozen board-straight behind her with subtle shock zigzags.

### 21. `jp-009`｜`[A·透明抠底差分 · 2帧]` 红框警告·狂扒白米饭
* **目标路径**：`public/assets/shots/jp-009.png`（Frame 1）+ `public/assets/shots/jp-009-b.png`（Frame 2）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--cutout-bg`｜**节拍步进**：`half-beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png`
* **Frame 1 Prompt**：
  > Isolated comedic medium close-up cutout of DeepSeek alone on pure `#FFFFFF` white background: DeepSeek hastily lifting a steaming white porcelain rice bowl (with navy whale icon) right up under her chin, holding wooden chopsticks mid-scoop with puffed full cheeks while her ocean-blue eyes sneakily glance sideways to the right over the bowl rim. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（随附 Frame 1 `jp-009.png`）**：
  > Keep the exact same framing, white `#FFFFFF` background, outfit, and rice bowl position from the attached image. Only alternate DeepSeek's shoveling animation frame: chopsticks raised slightly higher stuffing another big bite of rice into her round cheeks, eyes darting even sharper toward the upper-right, ahoge bouncing upward.

### 22. `jp-010`｜`[C·漫画分格 / 留白特写条 · 1帧]` Claude 核心眼神差
* **目标路径**：`public/assets/shots/jp-010.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Two-tier horizontal manga strip composition on `#FAF7F2` cream paper with bold black-ink borders and generous top/bottom paper margins: (Wide upper narrow eye strip) crisp close-up of Claude's warm amber eyes quietly shifting off her book onto DeepSeek, the corner of Claude's lips softening into an imperceptible gentle smile; (Lower manga panel) soft-tinted sketch of DeepSeek looking safely down into her rice bowl with cute blushing blue ear-fins. + [Style-C: Manga Panel]

### 23. `jp-011`｜`[D·情绪锚点全彩完稿 · 1帧]` 傍晚暖光·腾出桌面
* **目标路径**：`public/assets/shots/jp-011.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Full-color emotional study scene lit by a warm amber desk lamp (`#F0B36C`) casting cozy orange-brown evening shadows: Claude rubbing the bridge of her nose tiredly while forcing herself to keep reading a thick book; beside her, DeepSeek dropping her goofy grin into a calm reliable expression, quietly pushing loose draft papers and an empty cup aside to clear space on the desk for Claude. + [Style & Framing]

### 24. `jp-012`｜`[D·情绪锚点全彩完稿 · 1帧]` 双手托腮等回头
* **目标路径**：`public/assets/shots/jp-012.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Warm evening full-color medium shot: having cleared the desk, DeepSeek rests her chin in both hands tilting her head fondly while gazing steadily at Claude's side profile, waiting for her to look up; DeepSeek's thick blue whale tail curled playfully around the wooden stool leg swaying gently in warm golden lamplight. + [Style & Framing]

### 25. `jp-013`｜`[A·透明抠底差分 · 3帧]` 1-2-3 踩拍连切
* **目标路径**：`public/assets/shots/jp-013.png`（竖 1 指）+ `public/assets/shots/jp-013-b.png`（竖 2 指）+ `public/assets/shots/jp-013-c.png`（竖 3 指/摊手推围裙）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--cutout-bg`｜**节拍步进**：`beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt（比 "1"）**：
  > Isolated cutout medium two-shot on pure `#FFFFFF` white background (no room scenery): Claude seated calmly on the right holding her closed hardcover book looking over quietly; on the left, DeepSeek leaning cheerfully forward holding up ONE index finger ("1!") with a bright playful wink and wagging her blue whale tail. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（比 "2"，随附 Frame 1）**：
  > Keep the exact same camera, Claude, outfits, and pure `#FFFFFF` background from Frame 1. Only change DeepSeek's gesture and expression: DeepSeek now holds up TWO fingers (peace sign "2!") slightly closer, tilting her head to the opposite side with an excited open grin and ahoge curving higher.
* **Frame 3 Img2Img 差分（比 "3" 摊手推围裙，随附 Frame 1）**：
  > Keep the exact same camera, Claude, outfits, and pure `#FFFFFF` background from Frame 1. Only change DeepSeek's gesture: DeepSeek holds up THREE fingers ("3!") with one hand while playfully nudging the ruffled hem of her white maid apron slightly toward Claude with a hopeless fond smile and cute blush, whale tail curling happily.

### 26. `jp-014`｜`[A·透明抠底差分 · 2帧]` Q 版 Token 饭碗与手刀
* **目标路径**：`public/assets/shots/jp-014.png`（Frame 1 抱山高白饭）+ `public/assets/shots/jp-014-b.png`（Frame 2 手刀敲头冒星芒）｜**模型**：ChatGPT Image 2.6 / Nano Banana｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`snap-mid`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐Q版设定卡.png`
* **Frame 1 Prompt**：
  > Isolated chibi comedic cutout two-shot on pure `#FFFFFF` white background (no room background): 2.5-head-tall chibi DeepSeek proudly hugging a comically towering mountain of white rice piled high in a giant whale-logo bowl with sparkling proud eyes; right beside her, chibi Claude raising one hand ready with half-closed deadpan eyes. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（随附 Frame 1）**：
  > Keep the exact same chibi characters, towering rice bowl, outfits, and `#FFFFFF` white background from Frame 1. Change to the comedic impact frame: chibi Claude swiftly delivers a crisp playful karate-chop onto top of chibi DeepSeek's head, creating a tiny cute comic bump and starburst sparkles on impact while chibi DeepSeek squeezes her eyes tight with dizzy swirl expression.

### 27. `jp-015`｜`[B·暖纸双色手书线稿 · 1帧]` 长椅并肩欲言又止
* **目标路径**：`public/assets/shots/jp-015.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`（`multiply` 叠合）
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Sensitive quiet two-shot sketch in full anime proportions on warm `#FAF7F2` paper: DeepSeek and Claude sitting side-by-side along a simple ink-drawn wooden bench; DeepSeek gently parting her lips as if wanting to say something genuinely caring, holding herself back quietly with softly curved eyes; Claude seated calmly beside her holding her closed book in her lap. Leave clean airy paper around them. + [Style-B: Dual-Tone Sketch]

### 28. `jp-016`｜`[C·漫画分格 / 留白特写条 · 1帧]` 言えない / 言わない 对称分屏
* **目标路径**：`public/assets/shots/jp-016.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Clean symmetrical 50/50 vertical split-screen manga illustration divided down the exact center by a crisp bold black ink divider on `#FAF7F2` paper: (Left panel, soft cool ocean-blue screentone shading) DeepSeek swallowing her unspoken words and gazing thoughtfully toward the side; (Right panel, soft warm apricot-orange screentone shading) Claude looking down flipping a book page while the tip of her ear blushes faintly pink. + [Style-C: Manga Panel]

### 29. `jp-017`｜`[D·情绪锚点全彩完稿 · 1帧]` 鲸尾勾椅脚
* **目标路径**：`public/assets/shots/jp-017.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Full-color low-angle medium shot focusing on the lower bench and chairs in warm golden-violet evening glow: the tip of DeepSeek's blue whale tail curving softly and hooking gently around the leg of Claude's chair in a shy unspoken gesture, while Claude's white heeled lace-up boots stay completely still without pulling away, warm romantic tension building right before the chorus drop. + [Style & Framing]

---

## Batch 4｜副歌 1 与间奏卡拍默剧（`jp-018`–`interlude-03`，11 镜 + 4 差分帧）

### 30. `jp-018`｜`[A·透明抠底差分 · 2帧]` 波点网点·左右摇摆主舞台
* **目标路径**：`public/assets/shots/jp-018.png`（Frame 1 左倾）+ `public/assets/shots/jp-018-b.png`（Frame 2 右倾）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated energetic pop-art chorus cutout two-shot on pure `#FFFFFF` white background (NO halftone dots or room scenery — dynamic dots will be rendered underneath): DeepSeek hugging her own big blue whale tail cheerfully leaning slightly LEFT mid-twirl with bright sparkling eyes; beside her, Claude leaning slightly LEFT too, steadying her left-side gold sunburst hair ornament with one hand and holding her book in the other with a happy soft smile. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（右倾对称摇摆，随附 Frame 1）**：
  > Keep the exact same outfits, facial features, accessories, and pure `#FFFFFF` solid white background from Frame 1. Tilt both characters gently in the opposite RIGHTWARD dance-sway beat pose: DeepSeek bounces lightly rightward swinging her blue whale tail to the opposite side with joyful winking grin, and Claude sways gracefully rightward with orange hair ribbons fluttering softly.

### 31. `jp-019`｜`[D·情绪锚点全彩完稿 · 1帧]` 蓝橘发梢缠绕·贴镜比心
* **目标路径**：`public/assets/shots/jp-019.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Full-color joyful chorus close-up two-shot with dynamic breeze against pastel blue-to-orange sky-lit window: strands of DeepSeek's gradient-blue long hair and Claude's bright orange long hair tangling together playfully in midair between them; DeepSeek leaning close toward the camera winking innocently and forming a cute hand-heart gesture while Claude glances sideways mildly flustered. + [Style & Framing]

### 32. `jp-020`｜`[A·透明抠底差分 · 2帧]` 安全距离警报！
* **目标路径**：`public/assets/shots/jp-020.png`（Frame 1）+ `public/assets/shots/jp-020-b.png`（Frame 2 贴脸迫近）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`half-beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated high-impact comedic close-up cutout two-shot on pure `#FFFFFF` white background (NO red background lines — speedlines overlay separately): DeepSeek cheerfully invading into Claude's personal space only a fist away with a dazzling carefree grin; Claude leaning back slightly with wide surprised amber eyes and light blush. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（迫近弹跳，随附 Frame 1）**：
  > Keep the exact same clean characters, outfits, and pure `#FFFFFF` solid white background from Frame 1. Micro tegaki diff for the half-beat bounce: DeepSeek leans in another playful half-inch closer grinning widely with bouncing ahoge and ear-fins, while Claude leans back slightly farther hugging her book tight with deeper rosy blush.

### 33. `jp-021`｜`[C·漫画分格 / 留白特写条 · 1帧]` アイ・脳・ユー 隔书额对三连特写意象
* **目标路径**：`public/assets/shots/jp-021.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Dramatic 3-strip manga montage panel layout on `#FAF7F2` paper framed by bold charcoal ink borders: (Top narrow strip) extreme close-up of DeepSeek's sparkling ocean-blue eyes reflecting warm light; (Middle narrow strip) close-up of Claude's slender fingers trembling slightly against the gold-sunburst hardcover book spine; (Bottom main panel) symmetrical close-up of DeepSeek (left) and Claude (right) pressing their foreheads lightly against opposite sides of the upright hardcover book. + [Style-C: Manga Panel]

### 34. `jp-022-023`｜`[A·透明抠底差分 · 2帧]` 待ってこれはまだ (恋愛NO！)
* **目标路径**：`public/assets/shots/jp-022-023.png`（Frame 1 张臂求抱）+ `public/assets/shots/jp-022-023-b.png`（Frame 2 举书挡脸防御）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--cutout-bg`｜**节拍步进**：`snap-mid`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated expressive cutout two-shot on pure `#FFFFFF` white background (no scenery): on the left, DeepSeek opening both arms wide rushing eagerly toward Claude for a hug with starry excited eyes; on the right, Claude widening her eyes slightly caught off guard clutching her dark-brown gold-sunburst book near her chest. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（书本防御 "NO!"，随附 Frame 1）**：
  > Keep the exact same camera framing, characters, outfits, and pure `#FFFFFF` background from Frame 1. Snap to the comedic block pose: Claude swiftly raises her closed dark-brown gold-sunburst hardcover book vertically right between their faces like an upright shield, peeking coolly over the side edge; DeepSeek stops short pouting comically right in front of the book cover.

### 35. `jp-024-025`｜`[A·透明抠底差分 · 2帧]` なんて言ってもほら (恋愛脳！)
* **目标路径**：`public/assets/shots/jp-024-025.png`（Frame 1 探出半眼）+ `public/assets/shots/jp-024-025-b.png`（Frame 2 拉下书沿露红颊）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated adorable peekaboo cutout close-up on pure `#FFFFFF` white background (no scenery): Claude holding her upright dark-brown gold-sunburst hardcover book high across the lower center, hiding her own mouth and chin, while above the top book edge DeepSeek's curved ahoge, translucent blue whale ear-fins, and sparkling ocean-blue eyes peek mischievously down at Claude. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（拉下书沿露脸红，随附 Frame 1）**：
  > Keep the exact same camera, characters, and pure `#FFFFFF` white background from Frame 1. Make a small tegaki beat diff: Claude lowers the hardcover book two inches downward revealing her blushing rosy cheeks and shyly averted amber eyes, while DeepSeek grins warmly down over the book edge with happy crescent-shaped eyes.

### 36. `jp-026-027`｜`[C·漫画分格 / 留白特写条 · 1帧]` だって表面じゃまだ (恋愛NO！)
* **目标路径**：`public/assets/shots/jp-026-027.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Clean 2-panel manga comedy layout on `#FAF7F2` cream paper with bold ink borders: (Right panel) Claude straightening her posture primly like a proper noble lady holding her book upright to mask her feelings; (Left panel) DeepSeek amused by Claude's serious act, grinning brightly while jotting down notes in a tiny pocket notebook with a pen ("writing this down!"). + [Style-C: Manga Panel]

### 37. `jp-028-029`｜`[D·情绪锚点全彩完稿 · 1帧]` ほんとは重度の (恋愛脳！)
* **目标路径**：`public/assets/shots/jp-028-029.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Full-color wide shot pulling back to reveal the whole cozy sunlit study desk: although Claude pretends to refuse with a prim composed face holding her book, her wooden chair has somehow slid tightly right next to DeepSeek's chair, and DeepSeek's big blue whale tail is resting quietly and affectionately across the edge of Claude's orange-and-brown skirt hem. + [Style & Framing]

### 38. `interlude-01`｜`[B·暖纸双色手书线稿 · 1帧]` 默剧·等回应到端碗想溜
* **目标路径**：`public/assets/shots/interlude-01.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`（`multiply` 叠合）
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Story-driven tegaki line-art medium wide sketch on clean `#FAF7F2` paper: DeepSeek dropping her smile into a pouty slightly deflated look, standing up from her chair holding her white whale-logo rice bowl with both hands and turning left to tiptoe quietly away toward the kitchen, thinking Claude doesn't want her around; in the right background, Claude sketchily still seated at the desk looking down at her book. Generous airy paper margins. + [Style-B: Dual-Tone Sketch]

### 39. `interlude-02`｜`[D·情绪锚点全彩完稿 · 1帧]` 名场面·两指扯住围裙带【核心独立精绘】
* **目标路径**：`public/assets/shots/interlude-02.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Cinematic full-color tight close-up framing near DeepSeek's waist and skirt hem as she turns to step away: Claude's slender hand reaching into the frame and gently pinching the trailing white cotton waist-tie ribbon of DeepSeek's maid apron between just two fingers (thumb and index finger), halting DeepSeek's step; crisp view of the navy-blue dress hem, gold wave trim, and white lace apron edge. + [Style & Framing]
* **验收红线**：手指数量与捏住围裙带的动作必须极度自然优雅，全片最强留人特写。

### 40. `interlude-03`｜`[D·情绪锚点全彩完稿 · 1帧]` 回头呆毛直立 → 再坐一会儿
* **目标路径**：`public/assets/shots/interlude-03.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Emotional full-color medium two-shot right after the apron tug: DeepSeek frozen mid-turn looking back over her shoulder completely stunned (her single ahoge popped straight up and her whale tail halted mid-air), staring at Claude sitting calmly by the desk; Claude keeping her eyes shyly down on the book on the table with softly flushed ear tips, lips gently parted about to whisper softly. + [Style & Framing]

---

## Batch 5｜主歌 A2 与高速推拉（`jp-030`–`jp-046-047`，13 镜 + 9 差分帧）

### 41. `jp-030`｜`[A·透明抠底差分 · 2帧]` 回血坐回·假装扒空气白饭
* **目标路径**：`public/assets/shots/jp-030.png`（Frame 1）+ `public/assets/shots/jp-030-b.png`（Frame 2）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`half-beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated cute comedic cutout medium shot on pure `#FFFFFF` white background (only characters, no desk/walls): DeepSeek happily sitting right back down beside Claude, blushing brightly all the way to her translucent blue ear-fins, grabbing empty wooden chopsticks with an empty white bowl and pretending to shovel imaginary air-rice wildly toward her mouth to hide how happy she is; Claude beside her holding her book with soft calm fond eyes. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（筷子上下扒动，随附 Frame 1）**：
  > Keep the exact same outfits, Claude, character spacing, and pure `#FFFFFF` white background from Frame 1. Alternate the comedic chopstick motion frame: DeepSeek lifts the wooden chopsticks slightly higher chewing happily with rosy cheeks and wiggling ahoge, her blue whale tail wagging high to the opposite side.

### 42. `jp-031`｜`[B·暖纸双色手书线稿 · 1帧]` 时间流逝蒙太奇
* **目标路径**：`public/assets/shots/jp-031.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`（`multiply` 叠合）
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Cozy overhead-angle hand-drawn still-life montage sketch on clean `#FAF7F2` warm paper showing time passing together: neat stacks of hardcover books on one corner, an extra pair of blue-and-white chopsticks resting gracefully beside Claude's stationery, and two ceramic mugs (one ocean-blue whale mug, one warm orange crab mug) placed closely side-by-side in soft marker tint accents. + [Style-B: Dual-Tone Sketch]

### 43. `jp-032-033`｜`[C·漫画分格 / 留白特写条 · 1帧]` 观察日记曝光 · 100点！
* **目标路径**：`public/assets/shots/jp-032-033.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Comic manga double-panel / tilted open-book composition on `#FAF7F2` cream paper: foreground tilted open pages of Claude's dark-brown notebook revealing cute hand-drawn doodle sketches of DeepSeek's whale tail and chibi smiling face scribbled in the margin; in the framed upper panel, DeepSeek leaning in amazed with starry sparkling eyes while Claude frantically slams her hands down to press the notebook shut with bright flushed cheeks. + [Style-C: Manga Panel]

### 44. `jp-034-035`｜`[A·透明抠底差分 · 2帧]` 鼓脸戳破装酷防线
* **目标路径**：`public/assets/shots/jp-034-035.png`（Frame 1 蓄力鼓脸伸指）+ `public/assets/shots/jp-034-035-b.png`（Frame 2 戳中破功害羞）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--cutout-bg`｜**节拍步进**：`snap-mid`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated close-up comedic cutout two-shot on pure `#FFFFFF` white background (no scenery): DeepSeek puffing out her cheeks indignantly pointing her index finger straight toward Claude's cheek just inches away; Claude still trying to maintain a cool composed face staring forward. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（戳中破功，随附 Frame 1）**：
  > Keep the exact same camera framing, characters, outfits, and pure `#FFFFFF` background from Frame 1. Change to the exact poke impact moment: DeepSeek's index finger gently pokes right into Claude's soft cheek, and Claude's cool composed mask breaks completely as she squeezes her eyes tight, blushes bright pink, and turns slightly away.

### 45. `jp-036`｜`[A·透明抠底差分 · 2帧]` 急速害羞连切
* **目标路径**：`public/assets/shots/jp-036.png`（Frame 1 强装镇定）+ `public/assets/shots/jp-036-b.png`（Frame 2 举书挡下半脸红透）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--cutout-bg`｜**节拍步进**：`beat`
* **参考图**：`materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated close-up cutout solo shot of Claude on pure `#FFFFFF` white background (no scenery): Claude holding her closed dark-brown gold-sunburst hardcover book upright near her chest, tilting her chin up trying hard to act dignified and unbothered despite faint pink tint starting on her cheeks. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（举书挡脸耳尖红透，随附 Frame 1）**：
  > Keep the exact same close-up framing, Claude's outfit, left-side gold sunburst hairpiece, and pure `#FFFFFF` background from Frame 1. Snap to the peak flustered reaction: Claude raises her dark-brown hardcover book swiftly right up under her amber eyes to hide the lower half of her face while her cheeks and ear tips glow unmistakably rosy pink.

### 46. `jp-037`｜`[A·透明抠底差分 · 2帧]` 星星眼反抱胳膊 mine!
* **目标路径**：`public/assets/shots/jp-037.png`（Frame 1）+ `public/assets/shots/jp-037-b.png`（Frame 2 贴紧摇摆）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated joyful cutout two-shot on pure `#FFFFFF` white background (no room scenery): DeepSeek realizing Claude truly cares, her ocean-blue eyes bursting into bright starry sparkles as she happily hugs Claude's arm close with both hands and leans her cheek cheerfully against Claude's shoulder; Claude caught slightly off guard blushing yet letting her hold on. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（摇尾开心收紧，随附 Frame 1）**：
  > Keep the exact same outfits, characters, and pure `#FFFFFF` background from Frame 1. Add joyful tegaki dance diff: DeepSeek hugs Claude's arm a tiny bit tighter beaming with delighted closed happy eyes, and her big blue whale tail swings enthusiastically higher behind her while Claude looks down with a soft indulgent blush.

### 47. `jp-038`｜`[A·透明抠底差分 · 2帧]` Q 版挤格·鲸尾拍门
* **目标路径**：`public/assets/shots/jp-038.png`（Frame 1 问号灰影探出）+ `public/assets/shots/jp-038-b.png`（Frame 2 鲸尾啪一巴掌拍门）｜**模型**：ChatGPT Image 2.6 / Nano Banana｜**入库参数**：`--cutout-bg`｜**节拍步进**：`snap-mid`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐Q版设定卡.png`
* **Frame 1 Prompt**：
  > Isolated punchy comedic chibi cutout vignette on pure `#FFFFFF` white background (only a crisp minimal ink-outline doorway edge on the left and the two chibi girls): 2.5-head-tall chibi DeepSeek and chibi Claude squeezed cozily together; at the narrow door crack on the left, a tiny grey question-mark silhouette peeks in curiously while chibi DeepSeek spots it raising her oversized whale tail. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（拍门瞬间，随附 Frame 1）**：
  > Keep the exact same chibi characters, doorway edge, and pure `#FFFFFF` background from Frame 1. Switch to the instant comedic slap action: chibi DeepSeek's oversized blue whale tail swings downward with crisp cartoon slap lines slamming the door shut flat right over the tiny silhouette, while chibi DeepSeek puffs proudly and chibi Claude sips tea unbothered.

### 48. `jp-039-040`｜`[C·漫画分格 / 留白特写条 · 2帧]` 嘘の嘘套娃·11拍分屏对切
* **目标路径**：`public/assets/shots/jp-039-040.png`（Frame 1）+ `public/assets/shots/jp-039-040-b.png`（Frame 2 表情反转切换）｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`｜**节拍步进**：`beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Crisp vertical 50/50 split-screen close-up portrait battle on `#FAF7F2` paper with bold center ink border: (Left panel, ocean-blue screentone pop tint) DeepSeek sticking out her tongue playfully teasing ("was lying!"); (Right panel, warm orange screentone pop tint) Claude holding her dark-brown hardcover book upside-down in flustered denial covering her mouth. + [Style-C: Manga Panel]
* **Frame 2 Img2Img 差分（反差表情卡拍切换，随附 Frame 1）**：
  > Keep the exact same split-screen borders, outfits, and left/right colors from Frame 1. Flip their expressions synchronously for the 11-beat "lie within a lie" cut: (Left panel) DeepSeek suddenly looks wildly flustered waving both hands in panic ("wait no that was a lie too!"); (Right panel) Claude smirks teasingly lowering the upright book with triumphant rosy cheeks.

### 49. `jp-041-042`｜`[A·透明抠底差分 · 2帧]` Q 版鲸尾丝带缠成毛线球
* **目标路径**：`public/assets/shots/jp-041-042.png`（Frame 1）+ `public/assets/shots/jp-041-042-b.png`（Frame 2 滚动旋转态）｜**模型**：ChatGPT Image 2.6 / Nano Banana｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`step-12fps`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐Q版设定卡.png`
* **Frame 1 Prompt**：
  > Isolated hilarious cute chibi cutout on pure `#FFFFFF` white background (no scenery or ground shadow): chibi DeepSeek completely tangled up like a round dizzy yarn ball wrapped in her own big blue whale tail and Claude's long orange-and-brown ribbons with swirly `@_@` dizzy eyes; chibi Claude standing calmly to the right watching helplessly holding a loose ribbon end. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（12fps 翻滚循环帧，随附 Frame 1）**：
  > Keep the exact same chibi designs, outfits, and pure `#FFFFFF` solid white background from Frame 1. Rotate the tangled yarn-ball chibi DeepSeek 35 degrees rolling lightly to the side with cute little dizzy motion puffs, while chibi Claude blinks slowly scratching her cheek.

### 50. `jp-043`｜`[D·情绪锚点全彩完稿 · 1帧]` 静止特写·轻理蓝色呆毛
* **目标路径**：`public/assets/shots/jp-043.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Tender quiet full-color close-up two-shot right after the chaos: returning to full anime proportions in gentle dusk-lit study air, Claude reaching up tenderly with soft caring amber eyes to smooth down DeepSeek's messy curved blue ahoge and hair strands with delicate fingertips; DeepSeek seated still looking up quietly with warm softened eyes and faint blush. + [Style & Framing]

### 51. `jp-044`｜`[D·情绪锚点全彩完稿 · 1帧]` 冷暖色界渐融黄昏
* **目标路径**：`public/assets/shots/jp-044.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Atmospheric full-color medium two-shot as evening deepens: cool ocean-blue ambient light on the left and warm sunset-orange light on the right gradually melting smoothly together into a soft pastel rose-violet twilight wash behind DeepSeek and Claude standing close side-by-side sharing quiet affectionate gazes. + [Style & Framing]

### 52. `jp-045`｜`[D·情绪锚点全彩完稿 · 2帧破界瞬切]` 漫画分割线碎裂·无边界星光
* **目标路径**：`public/assets/shots/jp-045.png`（Frame 1 分割线蓄力龟裂）+ `public/assets/shots/jp-045-b.png`（Frame 2 分割线完全碎裂同框绽放）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`｜**节拍步进**：`snap-mid`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt（分裂紧张蓄力）**：
  > Full-color emotional pre-shatter frame in twilight blue (left) and warm orange (right): a glowing crystalline comic panel divider line down the exact center is beginning to crack with luminous hairline fractures and tension sparks; DeepSeek (left) reaches her hand gently forward toward the cracking center line, while Claude (right) looks back toward it with softening amber eyes. + [Style & Framing]
* **Frame 2 Img2Img 差分（破界瞬间，随附 Frame 1）**：
  > Keep the exact same camera framing, character proportions, outfits, and left-side accessories from Frame 1. Now fire the full emotional breakthrough moment: the center divider line shatters completely outward into shimmering blue and golden-orange crystalline light shards, melting the cool blue and warm orange lighting seamlessly into one radiant twilight rose-violet-gold boundless sky behind them as DeepSeek reaches happily toward Claude and Claude smiles warmly back.
* **验收红线**：本镜已改由 **纯 2D 两帧瞬切 + Remotion 碎裂粒子 & 闪白转场** 呈现，Frame 1 与 Frame 2 构图机位严格对齐，绝不生成 AI 视频。

### 53. `jp-046-047`｜`[A·透明抠底差分 · 2帧]` 小螃蟹应援棒 & 递热茶
* **目标路径**：`public/assets/shots/jp-046-047.png`（Frame 1 左挥）+ `public/assets/shots/jp-046-047-b.png`（Frame 2 右挥递茶）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated heartwarming comedic cutout two-shot on pure `#FFFFFF` white background (no scenery): DeepSeek enthusiastically cheering waving an ocean-blue glowstick topped with a cute tiny orange crab charm (`🦀`) tilted LEFT; beside her, Claude sighing fondly with an indulgent gentle smile holding out a steaming ceramic cup of hot tea. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（应援棒右挥递茶更近，随附 Frame 1）**：
  > Keep the exact same outfits, characters, tea cup, crab glowstick, and pure `#FFFFFF` white background from Frame 1. Alternate the cheering swing beat: DeepSeek swings the crab glowstick cheerfully to the RIGHT with sparkling thrilled eyes, while Claude extends the steaming tea cup half an inch closer toward DeepSeek with warm fond eyes.

---

## Batch 6｜终章收尾与尾奏 End Card（`jp-057-058`–`outro-endcard`，5 镜 + 3 差分帧）

### 54. `jp-057-058`｜`[A·透明抠底差分 · 2帧]` 偷亲未遂·日芒书签点鼻尖 (NO!)
* **目标路径**：`public/assets/shots/jp-057-058.png`（Frame 1 偷亲前凑）+ `public/assets/shots/jp-057-058-b.png`（Frame 2 书签精准点鼻尖）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--cutout-bg`｜**节拍步进**：`snap-mid`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated lighthearted playful cutout two-shot on pure `#FFFFFF` white background (no room background): DeepSeek leaning eagerly forward toward Claude's cheek closing her eyes with puckered lips sneaking in for a playful cheek kiss; Claude noticing right away, smiling teasingly reaching for her apricot-orange gold-sunburst ribbon bookmark. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（书签点鼻尖拦截 "NO!"，随附 Frame 1）**：
  > Keep the exact same camera framing, outfits, and pure `#FFFFFF` white background from Frame 1. Snap to the hilarious block pose: Claude smoothly holds out her apricot-orange gold-sunburst bookmark pressing its tip gently onto the tip of DeepSeek's nose to halt her momentum; DeepSeek freezes mid-lean blinking wide in cute defeat.

### 55. `jp-059-060`｜`[A·透明抠底差分 · 2帧]` 鼓脸反击·轻揉呆毛 (脳!)
* **目标路径**：`public/assets/shots/jp-059-060.png`（Frame 1）+ `public/assets/shots/jp-059-060-b.png`（Frame 2 轻揉呆毛摆动）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan --cutout-bg`｜**节拍步进**：`beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Isolated cute playful cutout two-shot on pure `#FFFFFF` white background (no scenery): DeepSeek puffing out her cheeks in mock protest with slightly narrowed eyes after being blocked; Claude leaning gently forward with an affectionate smile resting her fingertips softly atop DeepSeek's curved blue ahoge to pet it. + [Style-A: Cutout Diff]
* **Frame 2 Img2Img 差分（揉呆毛晃尾开心融化，随附 Frame 1）**：
  > Keep the exact same outfits, characters, and pure `#FFFFFF` white background from Frame 1. Small joyful tegaki diff: DeepSeek's puffed cheeks melt immediately into an irresistibly happy soft blush squinting pleasantly as Claude ruffles her curved ahoge lightly to the side, DeepSeek's big blue whale tail curving happily upward.

### 56. `jp-061-062`｜`[D·情绪锚点全彩完稿 · 1帧]` 恢复日常站位装作无事发生
* **目标路径**：`public/assets/shots/jp-061-062.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Full-color wide shot pulling back to the familiar warm-lit study desk: both girls back in their everyday positions pretending nothing happened — Claude calmly reading her upright dark-brown gold-sunburst book on the right, DeepSeek hugging her whale-logo rice bowl with wooden chopsticks on the left, though both still wear faint warm blushes. + [Style & Framing]

### 57. `jp-063-064`｜`[D·情绪锚点全彩完稿 · 2帧]` 镜头下移·鲸尾满足搭腿晃动
* **目标路径**：`public/assets/shots/jp-063-064.png`（Frame 1）+ `public/assets/shots/jp-063-064-b.png`（Frame 2 鲸尾轻晃）｜**模型**：ChatGPT Image 2.6｜**入库参数**：`--overscan`｜**节拍步进**：`beat`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Frame 1 Prompt**：
  > Cozy full-color low-angle framing focusing on the lower desk, wooden bench, and skirt hems in golden evening light: DeepSeek's big blue whale tail resting contentedly across Claude's lap and orange-and-brown overskirt hem, while Claude's hand rests gently and warmly near the tail without shooing it away. + [Style & Framing]
* **Frame 2 Img2Img 差分（鲸尾轻轻上下摆动，随附 Frame 1）**：
  > Keep the exact same camera angle, study room background, outfits, and lighting from Frame 1. Subtle calming tegaki animation diff: only the tip of DeepSeek's large blue whale tail lifts gently slightly upward over Claude's skirt hem like a happy rhythmic sway, while Claude's fingertips tap softly near the book.

### 58. `outro-endcard`｜`[D·情绪锚点全彩完稿 · 1帧]` 尾奏动态书桌静物 End Card
* **目标路径**：`public/assets/shots/outro-endcard.png`｜**模型**：ChatGPT Image 2.6｜**入库参数**：标准 `1920×1080`
* **参考图**：`materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`
* **Prompt**：
  > Serene warm-lit top-down / three-quarter full-color still-life illustration of the wooden study desk as the MV End Card: a plush cute blue whale cushion resting snugly right next to Claude's closed dark-brown gold-sunburst hardcover book and orange bookmark, beside a steaming bowl of white rice with wooden chopsticks and a warm cream mug painted with a tiny cute orange crab (`🦀`); at the lower left edge, the tip of DeepSeek's blue whale tail peeks gently onto the desk corner. Leave generous clean space across the center-right for credits and "Fin." typography. + [Style & Framing]

---

## 专章｜Gemini Omni（`omini`，10s）视频归档说明（已冻结新增）

> **策略变更记录（2026-12-07）**：为彻底保留日系手书节奏感、避免 AI 生成视频带来的塑料感，**自 Batch 3 起不再启用新的 Gemini Omni 视频生成**；全片保留前两段已定稿入库的 `jp-004.mp4` 与 `jp-053.mp4`，原定槽位 ② `jp-045` 转为 **2 帧纯 2D 破界瞬切 + Remotion 碎裂特效**。

### 槽位 ①：`assets/video/jp-004.mp4`（已定稿入库 · `00:09.10–00:13.30`）
* **绑定首帧与参考图**：`public/assets/shots/jp-004.png`（兼附 `materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`）
* **Omni 运镜与动态 Prompt**：
  > Smooth 2D Japanese anime hand-drawn animation continuing naturally from the starting frame. DeepSeek drifts forward in dreamy zero gravity toward Claude, her long gradient-blue wavy hair, white maid apron ribbons, and navy skirt flowing fluidly in slow suspension. Midway, Claude smoothly raises her hand and gently presses the spine of her closed dark-brown gold-sunburst book against DeepSeek's forehead to stop her momentum; DeepSeek's ahoge bounces softly upon contact as floating dust motes drift through warm sunlight. Preserve exact character designs, face consistency, left-side hairpieces, and clean cel-shaded lineart with no morphing or text.

### ~~槽位 ②：`assets/video/jp-045.mp4`~~（已取消 · 改由纯 2D 两帧手书瞬切 + Remotion 粒子爆裂实现）
* 原槽位停用，避免消耗剩余 Omni 额度与引入 AI 视频塑料感；对应演出详见 Batch 5 条目 52（`jp-045.png` + `jp-045-b.png`）。

### 槽位 ③：`assets/video/jp-053.mp4`（已定稿入库 · `02:27.62–02:31.04`）
* **绑定首帧与参考图**：`public/assets/shots/jp-053.png`（兼附 `materials/characters/蓝色大肥鱼角色设定图.png` + `materials/characters/Claude大小姐：贵族橘发角色设定集.png`）
* **Omni 运镜与动态 Prompt**：
  > Heartwarming emotional 2D anime climax animation continuing from the starting frame. DeepSeek lunges joyfully forward into Claude's embrace with luminous ocean-blue eyes, her large blue whale tail wagging exuberantly behind her creating soft celebratory motion energy; Claude rocks back slightly from the impact yet catches DeepSeek steadily with one arm wrapping warmly around DeepSeek's back while her other hand safely steadies the hardcover book on the desk. Warm twilight rose-gold rays, drifting book pages, and translucent sky-blue bubbles float smoothly across the scene. Keep both characters' faces, hairstyles, and left-side accessories completely consistent without distortion.
