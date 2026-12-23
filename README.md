# 光与影

摄影作品网站。首屏一张照片，接着是铺在看片台上的胶片条，再往下是放大的照片。

线上地址：https://dongzhaohe321418-lab.github.io/photo-portfolio/

## 本地预览

```bash
npm install
npm run dev
```

打开 http://localhost:3000 。

## 加照片、改标题

1. 把 JPG 放进 `content/photos/`。
2. 在 `content/photos.json` 的 `photos` 里加一行：

```json
{ "file": "DSC_0001.jpg", "roll": "japan", "title": "标题", "place": "东京", "print": true }
```

- `roll`：属于哪一卷，对应同一文件里的 `rolls`。
- `place`：可以不写。
- `print`：写上就会用红笔圈出，并在下面放大；不写则只出现在胶片条里。
- `cover`：首屏那张，只能有一张。
- 删掉一行，照片就不再出现在网站上。

相机、光圈、快门、ISO 和年月从照片的 EXIF 里读。网站上发布的是重新生成的 WebP，不带任何 EXIF。
但 `content/photos/` 里的原图会随公开仓库一起公开，放进去之前请先去掉 GPS。

邮箱和 Instagram 填在 `content/site.json`，留空就不显示。

## 上线

```bash
npm run deploy
```

它会构建网站并推送到 `gh-pages` 分支，由 GitHub Pages 发布。
