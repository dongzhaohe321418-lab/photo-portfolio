# 看片台（原型）

需求见 [REQUIREMENTS.md](REQUIREMENTS.md)。没有构建步骤，直接用静态服务器打开这个目录：

```bash
python3 -m http.server 3333
```

| 文件 | 内容 |
| --- | --- |
| `index.html` `app.css` `app.js` | 页面、样式、交互 |
| `store.js` | 数据层。换后端只改这个文件 |
| `films.js` | 胶卷目录 |
| `seed.js` `p/` | 开馆自带的 42 张照片 |
| `vendor/` | 读取相机信息的 exifr（MIT） |

发布和布展需要 `window.claude` 提供的数据库与上传；没有时是只读的，收藏和关注存在浏览器里。
