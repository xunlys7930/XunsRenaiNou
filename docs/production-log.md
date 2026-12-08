# 《恋愛脳 / DeepSeek × Claude》资产制作与视频用量台账

> 纳入 Git 版本管理，用于在双机协作间同步美术入库进度、返工记录与 Gemini Omni 稀缺视频额度消耗。

---

## 1. Gemini Omni（`omini`）视频用量台账

* **配额基线说明**：每日仅 `2–3` 次 × `10s` 额度，仅投给全片 1–3 个核心高光动态槽位（须先验过首帧静图）。浏览器默认下载路径确认：`D:\download\`。

| 日期时间 | 操作事件 | 开始前用量 | 完成后用量 | 本次消耗 | 关联槽位 / 首帧 | 验收与入库状态 |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| `2026-12-07 12:30` | 启动高光视频生成 | `17` | — | — | 槽位 ① `jp-004.mp4`（`阳光图书馆里的鲸尾女仆.png`） | **S+ 过审并已转码入库（1080p60 去音轨帧内编码）** |
| `2026-12-07 14:20` | 完成槽位 ① & ③ 生成 | `17` | **`48`** | **`31`**（2 条合计，约 `15.5`/条） | 槽位 ③ `jp-053.mp4`（`夕阳书房里的温暖拥抱.png`） | **S++ 过审并已转码入库（1080p60 去音轨帧内编码）** |
| `2026-12-07 15:10` | **策略冻结：后续停用 Omni** | — | — | `0`（已停用） | 槽位 ② `jp-045.mp4` 改为纯 2D 两帧手书破界瞬切 | 规避 AI 视频塑料感；保留已入库 `jp-004.mp4` 与 `jp-053.mp4`，后续专注纯 2D 手书差分 + Remotion 演出 |

---

## 2. 分批原画资产进度看板（共 1 补卡 + 58 主镜 + 22 手书差分帧 + 2 既有视频）

> 自 **Batch 3–6** 起启用 **Direction A + B 手书化混合规格**：Type A 透明抠底 2–3 帧动作差分（`--cutout-bg`）+ Type B 暖纸双色手书线稿（`multiply`）+ Type C 漫画分格/特写条 + Type D 关键情绪完稿，配合 Remotion 纸纹、蓝橘扫屏转场与动态排版大字；`jp-045` 已取消 Omni 视频生成并转为 **2 帧纯 2D 破界瞬切 + Remotion 碎裂粒子**。

| 批次 | 范围 | 进度 | 详情与文件状态 |
| :--- | :--- | :---: | :--- |
| **Batch 0** | Claude Q 版设定卡 | **`1 / 1` 已入库** | `橙发贵族小姐角色设定集.png` → [Claude大小姐Q版设定卡.png](file:///d:/project/Art/RenaiNou/materials/characters/Claude%E5%A4%A7%E5%B0%8F%E5%A7%90Q%E7%89%88%E8%AE%BE%E5%AE%9A%E5%8D%A1.png) |
| **Batch 1** | `ClimaxSlice` 高潮切片（`jp-048`–`jp-056`） | **`9 / 9` 已入库** | 9 镜全部 S / A+ 过审并已归一化写入 `public/assets/shots/`（`jp-049/050/052/053/056` 为 `2304×1296` `--overscan`） |
| **Batch 2** | 前奏与标题卡（`jp-001-a`–`jp-004`、`jp-004-lineart`） | **`7 / 7` 已入库** | 7 镜均已验收通过并写入 `public/assets/shots/`（其中 `jp-001-b` 已升级为 `克劳德风格太阳纹金色书签吊坠.png` 并以 `#FAF4F0` 补边至 `2304×1296`；`jp-002` 升级为 `蓝鲸女仆的暖光书房邂逅.png` [`--overscan`]；`jp-003` 升级为 `萌趣三联画：饭碗、书本与双姝.png` [`1920×1080`]；`jp-001-a/c`、`jp-004` 保持 `--overscan`） |
| **Batch 3** | 主歌 A1 + 导歌 B1（`jp-005`–`jp-017`） | `0 / 13` 主 + `0 / 6` 差分 | 待生成（Type A×5 抠底差分 + B×3 线稿 + C×2 漫画 + D×3 完稿，见 [prompts.md](file:///d:/project/Art/RenaiNou/docs/prompts.md)） |
| **Batch 4** | 副歌 1 + 间奏卡拍默剧（`jp-018`–`interlude-03`） | `0 / 11` 主 + `0 / 4` 差分 | 待生成（Type A×4 抠底差分 + B×1 线稿 + C×2 漫画 + D×4 完稿，见 [prompts.md](file:///d:/project/Art/RenaiNou/docs/prompts.md)） |
| **Batch 5** | 主歌 A2 与高速推拉（`jp-030`–`jp-046-047`） | `0 / 13` 主 + `0 / 9` 差分 | 待生成（Type A×7 抠底差分 + B×1 线稿 + C×2 漫画[含2帧对切] + D×3 完稿[含 `jp-045` 2帧破界瞬切]，见 [prompts.md](file:///d:/project/Art/RenaiNou/docs/prompts.md)） |
| **Batch 6** | 终章收尾与尾奏 End Card（`jp-057-058`–`outro-endcard`） | `0 / 5` 主 + `0 / 3` 差分 | 待生成（Type A×2 抠底差分 + D×3 完稿[含 `jp-063-064` 2帧摇尾]，见 [prompts.md](file:///d:/project/Art/RenaiNou/docs/prompts.md)） |

---

## 3. 质检返工记录（持续沉淀）

* **`jp-004` 初版淘汰与返工**：
  * `图书馆里的猫娘拦书对决-2.png`（严重跑偏成猫耳+兽尾）直接淘汰；
  * `阳光图书馆的书本轻敲-1.png` 构图优秀但头顶误生蓝猫耳且缺呆毛，使用局部改图提示词附带 `蓝色大肥鱼角色设定图.png` 返工 1 次产出 `阳光图书馆里的鲸尾女仆.png`，猫耳完全消除并准确恢复荷叶边头带、单根弯曲呆毛与左耳鳍蓝蝴蝶结，随即以此图 1:1 转为双色调线稿 `暖纸双彩图书馆精灵.png`（`jp-004-lineart`）。
* **Batch 2 备选变体筛选与 `jp-004` 书本透视保留决策**：
  * **择优升级 3 镜**：`jp-003` 替换为 `萌趣三联画：饭碗、书本与双姝.png`（日芒边框与表情更佳）、`jp-002` 替换为 `蓝鲸女仆的暖光书房邂逅.png`（桌角鲸鱼饭碗与书架鲸鱼摆件细节更完整）、`jp-001-b` 替换为 `克劳德风格太阳纹金色书签吊坠.png`（金扣与底部橘色菱形吊坠更精致，已用 `#FAF4F0` 同色补边至 `2304×1296`）；
  * **淘汰/留旧 2 镜**：保留原版 `jp-001-a`（原生 `16:9` 水花漩涡更完整，未用 `海浪闪耀的鲸尾徽章.png`）与原版 `jp-001-c`（新版 `阳光图书馆的鲸尾少女与学者.png` 左肩露肩违背长袖女仆装设定）；
  * **保留现版 `jp-004` 整组**：`阳光图书馆的书本拦额戏.png` 虽修复了精装书厚度与书脊透视，但为保持 `jp-004-lineart.png` → `jp-004.png` → `jp-004.mp4` 三者的 1:1 严格对齐、且将最后 1 次 Gemini Omni 稀缺额度留给高潮破界镜头 `jp-045`，本轮暂不单换静态图或重刷 `jp-004.mp4`。

---

## 4. Pop-Tegaki 标杆 Demo 定型里程碑（`2026-12-07 16:40`）

* **用户拍板**：`PopDemoSlice`（`00:57.30–01:15.47`，6 幕波普动态图形 + 纯平涂抠底角色 + 底部中文字幕条）通过完整视觉验收，正式作为后续全片统一画风与工程基准（`ok，就按照这个风格来了`）。
* **已入库波普角色资产（`public/assets/demo/` & `public/assets/pop/`，共 23 张原画 → 44 张紧致透明 PNG）**：
  * `demo-01-sway.png` & `demo-01-sway-b.png`（`877×889`，`--cutout-bg --tight --seal-bottom` 2×1 双人卡拍摇摆，经品红底 QA 验证围裙/裙摆零渗漏）；
  * `demo-02-deepseek-pop.png`（`1138×1223`，`--cutout-bg --tight --seal-bottom` DeepSeek 指点挑眉立绘）；
  * `demo-03-claude-pop.png`（`1216×1238`，`--cutout-bg --tight --seal-bottom` Claude 竖书遮面锐利眼神立绘）；
  * `demo-04-chibi-chaos.png` & `demo-04-chibi-chaos-b.png`（`849×708`，`--cutout-bg --tight` 2×1 Q 版扑抱 & 竖书拦截含小螃蟹）；
  * **Batch A（`4 / 4` 已入库 `public/assets/pop/`，`S++` 经品红底 QA 全检通过）**：
    * `pop-a1-bowl-panic` / `-b`（`820×933`，`--cutout-bg --tight --seal-bottom` 鲸碗偷瞄与慌张掩饰）；
    * `pop-a2-eye-contact-freeze` / `-b`（`772×856`，`--cutout-bg --tight --seal-bottom` 锐利侧目对视与呆住）；
    * `pop-a3-unsaid-split` / `-b`（`837×941`，`--cutout-bg --tight --seal-bottom` 抱尾嘴硬与轻压书角）；
    * `pop-a4-chibi-123` / `-b`（`791×943`，`--cutout-bg --tight` Q 版比 3 计数与轻敲书本吐槽）。
  * **Batch B（`4 / 4` 已入库 `public/assets/pop/`，`S++` 经品红底 QA 全检通过）**：
    * `pop-b1-mime-notes` / `-b`（`749×821`，`--cutout-bg --tight` Q 版间奏举牌吹泡泡与书上喝茶打拍）；
    * `pop-b2-100pt-smug` / `-b`（`807×805`，`--cutout-bg --tight --seal-bottom` 得意亮卷与羞恼抗议）；
    * `pop-b3-mine-pout` / `-b`（`862×928`，`--cutout-bg --tight --seal-bottom` 独占索要与害羞摆手）；
    * `pop-b4-lie-loop-duo` / `-b`（`853×732`，`--cutout-bg --tight --seal-bottom` 双人正反谎言套娃反转）。
  * **Batch S（`3 / 3` 已入库 `public/assets/pop/`，`S++` 经品红底 QA 全检通过，已回装升级 Act 5 副歌 1 去复用）**：
    * `pop-s1-overload-hearts` / `-b`（`855×855`，`--cutout-bg --tight --seal-bottom` 沉溺过载与动摇失守）；
    * `pop-s2-unstable-float` / `-b`（`754×920`，`--cutout-bg --tight` 失重动摇全身漂浮）；
    * `pop-s3-chorus-finale-duo` / `-b`（`685×641`，`--cutout-bg --tight --seal-bottom` 表面嘴硬背对背与重度沦陷终极爆发）。
  * **Batch C（`7 / 7` 已全部入库 `public/assets/pop/`，`S++` 经品红底 QA 全检通过）**：
    * `pop-c1-boundary-reach` / `-b`（`849×800`，`--cutout-bg --tight --seal-bottom` 破界伸手相迎）；
    * `pop-c2-ego-cheer-tea` / `-b`（`810×934`，`--cutout-bg --tight` Q 版打 call 应援与宠溺递热茶）；
    * `pop-c3-empty-bowl-quiet` / `-b`（`842×904`，`--cutout-bg --tight --seal-bottom` 静谧抱空碗与空手温柔走近）；
    * `pop-c4-close-tease-duo` / `-b`（`754×548`，`--cutout-bg --tight --seal-bottom` 返工定稿版双人近距离轻挑下颌与温柔整理刘海，衣袖与白围裙零渗漏）；
    * `pop-c5-confession-embrace` / `-b`（`857×774`，`--cutout-bg --tight --seal-bottom` 十指相握告白与紧紧相拥大爆发）；
    * `pop-c6-finale-call-response` / `-b`（`852×805`，`--cutout-bg --tight --seal-bottom` 甜趣假拒绝与双人头顶拼大爱心定格）；
    * `pop-c7-outro-wave-chibi` / `-b`（`766×956`，`--cutout-bg --tight` 尾奏 Q 版挥手告别与贵族屈膝礼）；
    * `pop-emblems-duo` / `-b`（`590×598`，`--cutout-bg --tight` 蓝鲸 × 小螃蟹双圆形手绘徽章，已实装至 Act 6 Phase 1 并供 Act 9 复用）。
  * **正片模块化重构进度**：已完成 **Acts 1–9 全片 Pop-Tegaki 舞台（`00:00.0 – 03:06.5`，含 Act 8 过渡高潮与 Act 9 尾奏谢幕）**（[Act1IntroAndTitlePop.tsx](file:///d:/Projects/xunsMV/RenaiNou/src/compositions/acts/Act1IntroAndTitlePop.tsx)、[Act3VerseA1Pop.tsx](file:///d:/Projects/xunsMV/RenaiNou/src/compositions/acts/Act3VerseA1Pop.tsx)、[Act4PreChorusB1Pop.tsx](file:///d:/Projects/xunsMV/RenaiNou/src/compositions/acts/Act4PreChorusB1Pop.tsx)、[Act5Chorus1Pop.tsx](file:///d:/Projects/xunsMV/RenaiNou/src/compositions/acts/Act5Chorus1Pop.tsx)、[Act6InterludeMimePop.tsx](file:///d:/Projects/xunsMV/RenaiNou/src/compositions/acts/Act6InterludeMimePop.tsx)、[Act7VerseA2FastPop.tsx](file:///d:/Projects/xunsMV/RenaiNou/src/compositions/acts/Act7VerseA2FastPop.tsx)、[Act8BridgeClimaxPop.tsx](file:///d:/Projects/xunsMV/RenaiNou/src/compositions/acts/Act8BridgeClimaxPop.tsx)、[Act9OutroEndcardPop.tsx](file:///d:/Projects/xunsMV/RenaiNou/src/compositions/acts/Act9OutroEndcardPop.tsx)）并全片贯通挂载进 `RenaiNouFull`。
* **工程与字幕基线落地**：
  * **Scene 3 修正与 Scene 4 留白**：移除空心黑洞圆环，实装全中心轻芒射线 + 网点 + `LIMIT: チョウド/テキド → OVERLOAD 999%!!` 分段能量条与角位双人探头；上移 `不安定していたい` 字块彻底避让立绘；
  * **方案 A 中文字幕管线**：新增全曲 64 句翻译 `materials/lyrics/renainou.zh.json`、`ZhSubtitleBar.tsx`（含 `showZhSubtitles` 开关与 9/9 单测），由 `scripts/sync_public_data.py` 同步运行时数据并自动导出 `renainou.zh.srt` 与 `renainou.bilingual.srt`；
  * **全片规划路线**：见 [pop-mv-roadmap.md](file:///d:/project/Art/RenaiNou/docs/pop-mv-roadmap.md)（9 幕分镜重组架构 + 精简 16 组波普角色池 + 随时可复制的 Batch A / B 扩展提示词）。

---

## 5. 双机交接快照（`2026-12-07 17:25`）

* **Git 同步进度**：**Acts 1–5（`00:00.0–01:22.1`）** Pop-Tegaki 重构、Batch A 资产注册与 **Batch B 4 组完整生图提示词**已核验通过（`tsc --noEmit` + `9/9` 单测），准备/已推送至 `origin/main`。
* **离线资源交接包**：打包生成 `out/RenaiNou-assets-handoff-2026-12-07.zip`，覆盖全部未入库本地核心资产：
  * `public/audio/`（主音频 `.m4a`）
  * `public/assets/demo/`（已定稿 6 张 Demo 紧致 PNG）
  * `public/assets/pop/`（已定稿 8 张 Batch A 紧致 PNG）
  * `public/data/local/`（4 个运行时同步 JSON）
  * `materials/`（3 张角色设定原图、音轨分析、歌词时间轴与中文字幕 `.json` / `.srt` / `.ass`）
* **回家主力机接手步骤**：
  1. `git pull origin main`
  2. 将 `RenaiNou-assets-handoff-2026-12-07.zip` 直接解压覆盖到仓库根目录（确认生成 `public/` 与 `materials/`）
  3. 如需重装依赖运行 `npm install`，随后 `npm run dev` 启动 Remotion Studio；按 [pop-mv-roadmap.md](file:///d:/project/Art/RenaiNou/docs/pop-mv-roadmap.md) 第四节生成 **Batch B（`pop-b1`–`pop-b4`）** 并切片入库 `public/assets/pop/`，继续开发 **Acts 6–7（`82.10s–121.75s`）**。

---

## 6. 全片 Acts 1–9 贯通与观众评审精修快照（`2026-12-08`）

* **全片完成度**：Batch B（4 组）、Batch S（3 组）、Batch C（7 组 + 蓝鲸 × 小螃蟹双徽章，含 `pop-c4` 与 `pop-c6-b` 双人比心手部返工定稿）全部通过品红底 QA 入库；**Acts 1–9（`00:00.0–03:06.5`）** 已全片贯通接入 `RenaiNouFull`。
* **观众审片与全片精修**：整合三方观众审片建议（见 [audience-review-2026-12-07.md](./audience-review-2026-12-07.md) 与 Studio 实机评审），落地 `PopCharacterCard` 四档情绪动效（`pop / tender / shock / float`）、三层视差、多风格转场（`wipe / iris-heart / flash / fade`）、`34px` 中文字幕与短句安全延寿（`findDisplayCue`）、全片「恋愛脳」真唱同步逐字弹出、木牌实测 `-15.2°` 倾角对齐与小螃蟹爬行彩蛋、片尾拍立得回忆杀与 `FIN.` 彩蛋延时缓白。
* **新增交付物**：高对比专属封面 `RenaiNouCover`（`src/compositions/RenaiNouCover.tsx`）与可选 `-18 dBFS` 轻拟音轨离线生成脚本 `scripts/generate_pop_sfx.py`（默认 `enableSfx: false`）。
* **该轮快照的待办**：
  1. 为 `<Composition>` 绑定轻量 Zod `schema`（暴露 `enableSfx`、`sfxVolume`、`showZhSubtitles`），消除 Remotion Studio 右侧 Props 面板的不可编辑提示；
  2. 确认封面 `RenaiNouCover` 保持拥抱图还是切换为手部已修好的新版双人比心图 `pop-c6-finale-call-response-b.png`；
  3. 审片定稿后使用 Windows 本机 Chrome 导出 1080p60 正式成片。

## 7. 封面定稿与 1440p60 正式输出（2026-12-08）

- **观众反馈精修**：标题拆为三拍，主歌拟声词延时，螃蟹彩蛋调整位置与最大缩放下的安全边距，桥段补充谐音翻牌与双人机位变化。1977 附近抽查进入和退场，3060 附近抽查小螃蟹在缩放中的完整性。
- **封面定稿**：主 `RenaiNouCover` 采用铅笔分镜破框版。人物局部修改后保留挽臂、抱书和书顶螃蟹，标题通过 Remotion 排入左下留白。无字原画和成图由本地素材交接。
- **Studio 选项**：已添加 Zod Props 表单。中文字幕默认开启，额外拟音默认关闭，正式输出沿用这组设置。
- **本地正式成片**：`out/renainou-1440p60.mp4`，2560×1440、60 fps、H.264，共 11,280 帧（03:08），AAC 双声道 48 kHz，520,576,695 字节。Windows 本机 Chrome 双并发耗时约 13 分 19 秒。已完成音视频全量解码和六处关键画面抽查，并通过 TypeScript 检查与 10 项单测。