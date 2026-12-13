# P67 编辑器构建

普通使用请下载 [Releases](https://github.com/Halcyone-Hammond/BITLUS-P67Web/releases/latest) 中的 BITLUS-P67-Editor.html。

重新构建时，从预告片 v7 网页包解压 BITLUS-P67-v7.html，放到仓库根目录，使用 Node.js 在根目录执行 `node P67-Editor/build.cjs`。也可以在命令后传入 v7 播放页路径。构建脚本会检查 v7 渲染器的插入位置，生成一个无需外部资源的 BITLUS-P67-Editor.html。

进入 P67-Editor 目录后，安装 Playwright 并将环境变量 CHROME 指向本机 Chrome 可执行文件，运行 `node test.cjs`。测试将检查四处图像替换、重置、播放、截帧和导出，并比较导出前后四个时间点的画布采样值。
