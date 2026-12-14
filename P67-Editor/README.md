# P67 编辑器

[下载 v1.1.0 离线编辑器](https://github.com/Halcyone-Hammond/BITLUS-P67Web/releases/download/v1.1.0/BITLUS-P67-Editor.html) · [导出模式与使用说明](../README.md#换一版自己的-p67)

## 本机构建

从 [预告片 v7 网页包](https://github.com/Halcyone-Hammond/BITLUS-P67Web/releases/download/v1.0.0/BITLUS-P67-v7-Web.zip) 解压 `BITLUS-P67-v7.html`，放在仓库根目录。在根目录用 Node.js 执行 `node P67-Editor/build.cjs`，也可将播放页路径作为第一个参数。生成的 `BITLUS-P67-Editor.html` 可以直接离线使用。

构建器先从 v7 模板分离音频数据和音频加载代码，检查通过后才生成编辑器。预览及「原版」导出会单独加入音频。默认的无声播放页使用 `clock.js` 按经过时间驱动 2,592 帧，片长 43.2 秒。预览静音开关不会改变导出内容。

## 素材包

`pack.js` 仅打包用户替换的图片和 `manifest.json`，不读取播放页。图片使用编辑器处理后的 PNG，最长边不超过 2,048 像素，保留透明度。位置和缩放单独记录，未烘焙进图片。

| 字段 | 含义 |
| --- | --- |
| `format`、`version` | `P67-Artwork`、`1` |
| `hide` | 是否隐藏片尾字样和封面副标题 |
| `slots` | `intro` 片头、`hero` 头像、`final` 第一击、`second` 第二击。未替换或已恢复默认的槽位省略。 |
| `file`、`size`、`x`、`y` | 槽位内的 PNG 文件名、缩放百分比、相对槽位宽高的水平和垂直偏移百分比。正值向右、向下。 |

第二击沿用第一击时只导出 `final.png`。ZIP 可解压后在其他工具中使用，编辑器暂不支持整包导入。

## 回归测试

使用 Node.js 22.2+ 和 Playwright。构建后从仓库根目录运行以下命令。如需使用已安装的桌面浏览器，可将环境变量 `CHROME` 设为其可执行文件路径。

```sh
cd P67-Editor
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node test.cjs
```

测试在浏览器离线环境下验证四处替换、重置、截帧、预览静音与导出模式切换，检查 ZIP 的文件清单、CRC 和图像内容。两种播放页都会重新打开，与预览比对四帧画布采样，并验证播放、暂停、定位、片尾重播和跳至走廊。输出放在 `check/`。

## 发布

仅在完成离线回归测试后更新 `release.md` 和 `release.json` 中的版本与编辑器 SHA-256。向 `main` 推送包含 `release.json` 变动的提交，并将提交标题写为 `Release P67 editor v主版本.次版本.修订号`，才会触发发布构建。工作流校验 v7 输入压缩包和编辑器成品的 SHA-256，创建新版本，不覆盖已有附件。
