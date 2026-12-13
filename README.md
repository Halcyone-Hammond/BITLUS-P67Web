# BITLUS · P67 Web

非官方戏仿与网页技术实验。用浏览器重建预告片与音乐会，再把预告片里的走廊变成一款可以通关的地牢 RPG。

> **闪光提示**　预告片第 10–21 秒包含强光与快速闪切。播放页可选择「从走廊开始」，编辑器可直接跳到「主角头像」。

## 下载与运行

从 [GitHub Releases](https://github.com/Halcyone-Hammond/BITLUS-P67Web/releases/latest) 下载所需文件。ZIP 请先解压，再用桌面版 Chrome 或 Edge 打开 HTML。无需安装或启动服务器。

| 文件 | 内容 |
| --- | --- |
| [BITLUS-P67-Editor.html](https://github.com/Halcyone-Hammond/BITLUS-P67Web/releases/download/v1.0.0/BITLUS-P67-Editor.html) | 离线编辑器，可替换标识和人物，导出独立播放页或 PNG 截帧 |
| [BITLUS-P67-v7-Web.zip](https://github.com/Halcyone-Hammond/BITLUS-P67Web/releases/download/v1.0.0/BITLUS-P67-v7-Web.zip) | P67 预告片 v7 与逐帧对照台 |
| [BITLUS-Concert-v2-Web.zip](https://github.com/Halcyone-Hammond/BITLUS-P67Web/releases/download/v1.0.0/BITLUS-Concert-v2-Web.zip) | 3D 音乐会 v2 与逐帧对照台 |
| [BITLUS-Echo67-Web.zip](https://github.com/Halcyone-Hammond/BITLUS-P67Web/releases/download/v1.0.0/BITLUS-Echo67-Web.zip) | 《异廊 67》游戏、源码和通关操作记录 |
| [BITLUS-Echo67-Playthrough.mp4](https://github.com/Halcyone-Hammond/BITLUS-P67Web/releases/download/v1.0.0/BITLUS-Echo67-Playthrough.mp4) | 60 秒实机通关录像，1080p60，片尾署名 GPT6.3Astra制作 |

两个视频包内，文件名带 `FrameLab` 的网页是逐帧对照台，另一个网页用于直接播放。实际渲染帧率取决于设备性能。音乐会需要开启硬件加速并支持 WebGL 2。

### 换一版自己的 P67

1. 打开编辑器，选择「片头 Logo」「主角头像」或「片尾 Logo」，预览会自动跳至相应镜头。
2. 拖入 PNG、WebP 或 JPG，建议使用透明底图片。调整缩放、水平和垂直位置，用左右方向键逐帧检查。
3. 片尾第一击和第二击默认共用替换图。要重现 P6 变成 P67 的效果，请在「第二击 Logo」另放一张图。需要时可隐藏原片尾字样及封面副标题。
4. 点击「导出播放页」保存 `P67-Custom.html`。图片与音轨内嵌在文件里，素材在本机处理。刷新页面会清空未导出的更改。

要修改编辑器本身，可参考[构建与测试说明](P67-Editor/README.md)。

### 逐帧看两个镜头

对照台左侧 A 为参考录像，右侧 B 为网页复现。暂停后用左右方向键切换参考帧，用 `[` 和 `]` 逐帧查看网页输出。

- **预告片**　定位到 F1124，来回切换前后几帧，查看第二次落印与 Perhaps Six → SIX SEVEN 的切换。
- **音乐会**　复现原片 02:00.000 至 02:09.083。输入 B066 看落键，B222 看台下观众受光，B380 和 B392 比较灯光骤停前后的乐团显示屏与反射。手指键位依画面推算。

### 走进《异廊 67》

在程序生成的走廊中探索三层地牢，遇敌进入 Press Turn 回合战斗。连续施放两次斯库卡加可将闪避率提升至 100%。用 W / S 前后移动，A / D 转向，Q / E 平移，M 打开地图，1 攻击，2 施放斯库卡加。

选择「新迷宫」并输入种子 `000067`，即可按包内 CSV 复走录像路线。这局共移动 58 格、击破 8 只怪。开启新迷宫会替换当前存档。

## 免责声明

本项目为个人独立制作的非官方戏仿作品（Unofficial Fan-made Parody），仅供娱乐、艺术创作、技术研究及交流之用。与 ATLUS、SEGA、P-STUDIO、OpenAI、The Game Awards 及其他相关方不存在官方合作、隶属、委托、赞助或背书关系。

项目包含或参考了原作品的音乐、原始音轨、人声、音效、影像、商标、Logo、字体、角色形象、视觉设计、镜头语言及演出形式。相关权利归各自权利人所有。播放页及编辑器内含音轨，逐帧对照台内含参考媒体。下载、替换素材或导出播放页不代表获得第三方素材的再发布许可。

部分内容经 AI 辅助生成、程序化渲染、三维重建、图像合成及后期编辑。涉及现实人物的内容可能经过虚构、夸张或戏仿，不代表其真实行为、观点、身体状况或精神状态，也不暗示本人参与或认可。

「BITLUS」「P67」「SIX SEVEN」及相关视觉标识均为戏仿性创作，不构成真实游戏公告、官方预告片、内部泄露、商业宣传或产品承诺。
