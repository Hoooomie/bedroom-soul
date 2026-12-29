# 灯还亮着 · Bedroom Soul

一套写给 R&B 听众的中文音乐制作课。从 Daniel Caesar 的歌里听出节奏、和声和人声的层次，再用自己的声音做出第一段小样。

**[打开网站](https://hoooomie.github.io/bedroom-soul/)**　·　[全部课程](https://hoooomie.github.io/bedroom-soul/#courses)　·　[练习室](https://hoooomie.github.io/bedroom-soul/#studio)　·　[资料库](https://hoooomie.github.io/bedroom-soul/#library)　·　[我的学习](https://hoooomie.github.io/bedroom-soul/#me)

[![灯还亮着，雨夜里一位戴耳机的创作者正在台灯下弹琴](site/assets/share.jpg)](https://hoooomie.github.io/bedroom-soul/)

## 第一次来，先听 24 秒

戴上耳机，调低音量。在[首页](https://hoooomie.github.io/bedroom-soul/)播放《灯还亮着》，趁前两小节还没结束，把 **A 齐奏** 切到 **B 渐入**。电钢琴还在，鼓和贝斯却让出了位置。如果要唱第一句，你更愿意在哪一版开口？

接下来只需要浏览器和一段自己的录音。无需注册，也可以先不装音乐制作软件。

1. **[A1 · 敲一小节鼓](https://hoooomie.github.io/bedroom-soul/read.html#A1)**　把军鼓静音，用手指在第 2、4 拍轻敲桌面。两轮后打开军鼓，听听有没有对上。
2. **[P7 · 换一种出场顺序](https://hoooomie.github.io/bedroom-soul/read.html#P7)**　从第 4 小节播放，边听边切换 A、B，决定要不要让鼓晚一点进来。
3. **[A2 · 录一句自己的声音](https://hoooomie.github.io/bedroom-soul/read.html?play#A2)**　选好伴奏，用手机录一句清唱。导入录音，调整第一字的位置，导出 24 秒 WAV 小样。

## 按兴趣选课

全站有 **98 节图解课、30 项互动练习、175 条参考资料**。从任意一课开始都可以。

| 我想试试 | 从这里开始 |
| --- | --- |
| 听懂喜欢的歌 | [Get You 的厚度](https://hoooomie.github.io/bedroom-soul/read.html#L3) · [Best Part 的对唱](https://hoooomie.github.io/bedroom-soul/read.html#L4) · [Japanese Denim 的长音](https://hoooomie.github.io/bedroom-soul/read.html#L5) |
| 学乐理和编曲 | [找中央 C](https://hoooomie.github.io/bedroom-soul/read.html#M4) · [听和弦色彩](https://hoooomie.github.io/bedroom-soul/read.html#M6) · [编排八小节并导出 MIDI](https://hoooomie.github.io/bedroom-soul/read.html#P8) |
| 打开制作软件 | [BandLab 网页版](https://hoooomie.github.io/bedroom-soul/read.html#B1) · [BandLab 手机版](https://hoooomie.github.io/bedroom-soul/read.html#B8) · [Cakewalk Sonar for Windows](https://hoooomie.github.io/bedroom-soul/read.html#S1) |
| 给录音加细节 | [采集生活声](https://hoooomie.github.io/bedroom-soul/read.html#F1) · [反向混响](https://hoooomie.github.io/bedroom-soul/read.html#F4) · [把呼吸变成乐器](https://hoooomie.github.io/bedroom-soul/read.html#F9) |
| 练习混音 | [音量与声像](https://hoooomie.github.io/bedroom-soul/read.html#X1) · [均衡](https://hoooomie.github.io/bedroom-soul/read.html#X2) · [压缩](https://hoooomie.github.io/bedroom-soul/read.html#X3) · [底鼓与贝斯](https://hoooomie.github.io/bedroom-soul/read.html#X4) |

想把小样带进自己的工程，可以从 [P1 分轨台](https://hoooomie.github.io/bedroom-soul/read.html#P1) 下载鼓、电钢琴和贝斯的 WAV 或 MIDI。工程设为 **80 BPM、4/4 拍**，三条轨道的左端都对齐第 1 小节第 1 拍。

## 离线使用和保存

- **离线学习**　在首页点下载图标，选择「保存离线版」。等到提示就绪，再用同一浏览器断网重开。外部文章和视频仍需联网。
- **录音**　选入的个人音频只在浏览器本地处理。刷新或离开页面前请导出作品，学习备份不包含录音。
- **学习记录**　进度、收藏和笔记保存在当前浏览器，不会自动跨设备同步。换设备或清除浏览器数据前，请先[备份学习记录](https://hoooomie.github.io/bedroom-soul/read.html?notes)。

## 本地运行

网站使用原生 HTML、CSS、JavaScript 和 Web Audio API，无需安装前端依赖。在装有 Python 3 的环境中运行以下命令。

```sh
git clone https://github.com/Hoooomie/bedroom-soul.git
cd bedroom-soul
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

浏览器打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。请通过本地服务器访问，直接双击 HTML 可能无法加载分轨或启用离线功能。

### 维护与部署

- [首页](site/index.html)包含课程目录、练习室和资料库。[阅读页](site/read.html)包含课程正文与教学图解。样式、脚本、插画及练习音频放在 [site/assets/](site/assets/)。
- 修改网站内容后，请同步更新 [离线缓存版本](site/sw.js) 中的 `version`。增删离线资源时还要调整 `files` 清单。
- 推送到 `main` 后，[GitHub Actions](.github/workflows/pages.yml) 自动将 `site/` 发布到 GitHub Pages。仓库根目录的 README 不会打包进网站。

## 作品与来源

本站是独立教学项目，与所提及的音乐人及软件厂商无隶属关系。Daniel Caesar 的作品用于导听和分析，原曲请通过课程中的原平台链接收听。站内练习使用独立编写的《灯还亮着》，不含商业歌曲录音。

情境插画使用 ImageGen 生成，软件操作图按功能重绘。英文优先使用设备上的 Comic Sans MS，未安装时使用 [Comic Neue](site/assets/ComicNeue-OFL.txt)。题字使用[志莽行书](site/assets/ZhiMangXing-OFL.txt)，练习台的等宽数字使用 [DM Mono](site/assets/DMMono-OFL.txt)。更多信息见[关于与隐私](https://hoooomie.github.io/bedroom-soul/#about)。
