# Trending Remixes

参照抖音小程序布局制作的移动端 Web 原型，设计尺寸为 iPhone 17 Pro 的 402 × 874 CSS 像素。左滑切到下一条，右滑或点 Remix 打开当前视频的 TikTok 原帖。

## 运行

解压后用浏览器打开 `index.html`。也可以在解压目录中启动本地服务。

```sh
python3 -m http.server 8080
```

启动后访问 [本地预览](http://localhost:8080)。

## 手机端打开 TikTok

右滑或点击 Remix 后，Android Chrome 会尝试用 Intent 打开 TikTok App 中的当前视频。如果唤起失败，Chrome 使用该视频的网页作为回退。iPhone 和 iPad 右滑松手时直接触发视频原帖链接，由系统决定是否交给 TikTok App。桌面及其他浏览器打开视频原帖。 [Android Intent 文档](https://developer.chrome.com/docs/android/intents) · [Apple 通用链接文档](https://developer.apple.com/documentation/Xcode/allowing-apps-and-websites-to-link-to-your-content)

## 视频配置

`trends.js` 中的 `videos` 保存视频 ID 和可选的作者用户名，顺序就是卡片出现顺序。当前名单取自两组 Workbench 24 小时榜，共 100 条公开可访问且不重复的视频。

每次更新榜单后，用公开的 TikTok 播放器或原帖页验证视频。遇到私密、删除或其他明确的不可用提示就跳过。只拿到视频 ID 或只看到 HTTP 200 时，还需要确认视频实际可访问。替换首条视频时，同步更新 `index.html` 中 iframe 的初始视频 ID。

## 文件说明

- `index.html` 定义页面结构。
- `styles.css` 定义布局、配色和滑动状态。
- `trends.js` 保存卡片使用的视频 ID。
- `app.js` 处理切卡、TikTok 播放器和原帖跳转。

## 视频播放

视频使用官方 `player/v1` iframe，容器为 9:16，最大宽度 325px。链接使用 `autoplay=1&loop=1&music_info=1&description=1&controls=1&volume_control=1&play_button=0&progress_bar=0&timestamp=0&fullscreen_button=0&closed_caption=0`。播放器配置为显示音乐信息和帖子说明。可点击播放器原生音量按钮切换静音，也可在卡片其余区域左右滑动或点击下方按钮。横滑时，对应的按钮会向上浮起。[TikTok Embed Player 文档](https://developers.tiktok.com/docs/zh-Hans/embed-player)
