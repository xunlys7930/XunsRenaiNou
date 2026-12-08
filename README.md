# 《恋愛脳》｜DeepSeek × Claude 手书 MV

用 Remotion 制作的波普手书同人 PV。正片结合角色动作差分、漫画分镜、逐词卡拍和简体中文字幕，以蓝鲸与螃蟹的书房小剧场串联全曲。原曲为ナナヲアカリ演唱的《恋愛脳》。

## 当前成片

- 正片合成 `RenaiNouFull`，设计画布 1920×1080，60 fps，共 11,280 帧（03:08）。
- 本地正式导出为 **2560×1440、60 fps** 的 H.264 MP4，带 AAC 双声道和简体中文字幕，使用原曲与默认关闭的额外拟音配置。
- 主封面 `RenaiNouCover` 采用纸面铅笔分镜与前景双人破框构图。其他封面仍可在 Studio 单独预览。
- 正片、封面出图、完整歌词和运行用原画均为本地制作文件。克隆后可用公开示例数据查看占位版本，完整效果需要同步本地素材。

## 本地预览

建议使用 Node.js 22.18+ 或 24 和 npm。在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

在 Studio 中选 `RenaiNouFull` 看全片，选 `ClimaxSlice` 看高潮切片，选 `PopDemoSlice` 看早期风格样片。视频合成的 Props 面板提供 `showZhSubtitles`（默认开）、`enableSfx`（默认关）和 `sfxVolume`（额外音效的音量倍率，默认 0.28）。

### 双机交接

| 路径 | 内容 |
| --- | --- |
| `public/audio/` | 原曲和可选拟音 WAV |
| `public/assets/` | 角色差分、道具和无字封面原画 |
| `public/data/local/` | 节拍分析、60 fps 能量曲线、日语词轴与中文字幕 |
| `materials/` | 原始素材及供脚本生成运行时数据的源文件 |
| `out/` | 小样、关键帧和正式成片 |

通过离线交接包单独同步这些目录。运行时 JSON 已随交接包提供时可直接预览。需要重新同步 JSON 时，从仓库根目录运行 `py -3 scripts/sync_public_data.py`，或在已配置 `.cache/audio-venv` 的 Windows 环境使用 `npm run sync:data`。

## 验证与导出

```sh
npm run typecheck
npm test
npm run render:climax
```

完整媒体齐备并确认 Studio 画面与字幕后，在 Windows PowerShell 中执行下列命令。按实际安装位置指定 Chrome，并为新一轮导出选一个空闲的输出文件名。

```powershell
$chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
npx remotion render RenaiNouFull out/renainou-1440p60.mp4 --scale=1.3333333333333333 --concurrency=2 "--browser-executable=$chrome"
npx remotion still RenaiNouCover out/renainou-cover.png "--browser-executable=$chrome"
```

4K60 使用 `--scale=2`。两个规格都沿用合成的原始帧率，镜头与歌词时间轴按 60 fps 编排。

## 项目文档

- [分镜与节拍表](docs/storyboard.md) · [角色与美术设定](docs/art-bible.md) · [工程架构](docs/architecture.md)
- [制作日志与成片记录](docs/production-log.md)
- [仓库技能 `renainou-mv`](.agents/skills/renainou-mv/SKILL.md) · [审片与导出操作](.agents/skills/renainou-mv/references/render-and-review.md)

本作是非商业同人创作。原曲、相关角色与标识的权利归各自权利人所有。
