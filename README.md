# Trending Remixes

参照抖音小程序布局制作的移动端 Web 原型，设计尺寸为 iPhone 17 Pro 的 402 × 874 CSS 像素。左滑跳过，右滑打开从底部滑入的演示相册。相册只展示内置示例图片，可点选和筛选。

## 运行

解压后用浏览器打开 `index.html`。也可以在解压目录中启动本地服务。

```sh
python3 -m http.server 8080
```

启动后访问 [本地预览](http://localhost:8080)。

## 视频配置

`trends.js` 中的 `videoIds` 数组保存 TikTok 视频 ID，顺序就是卡片出现顺序。这批数据来自 Workbench 24 小时榜，Idea ID 聚合和跟拍视频聚合各取 50 个视频 ID 后打乱。替换首条视频时，同步更新 `index.html` 中 iframe 的初始视频 ID。

## 文件说明

- `index.html` 定义页面结构。
- `styles.css` 定义布局、配色和滑动状态。
- `trends.js` 保存卡片使用的视频 ID。
- `app.js` 处理切卡、TikTok 播放器和演示相册。
- `assets/album-samples.jpg` 是演示相册使用的 AI 生成缩略图。

## 视频播放

视频使用官方 `player/v1` iframe，容器为 9:16，最大宽度 325px。链接使用 `autoplay=1&loop=1&music_info=1&description=1&controls=1&volume_control=1&play_button=0&progress_bar=0&timestamp=0&fullscreen_button=0&closed_caption=0`。播放器配置为显示音乐信息和帖子说明。可点击播放器原生音量按钮切换静音，也可在卡片其余区域左右滑动或点击下方按钮。横滑时，对应的按钮会向上浮起。[TikTok Embed Player 文档](https://developers.tiktok.com/docs/zh-Hans/embed-player)
