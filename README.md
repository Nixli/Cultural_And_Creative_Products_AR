# 祈年殿 H5 · 山河入卷

祈年殿的 Vue 展览和 Web AR 共用一个主题入口 `/themes/qiniandian/`。三处热点用 SVG 镜头推近展示。进入 AR 时，网页只请求后置相机，MindAR 在浏览器中识别图案，Three.js 按识别位置渲染模型。退出 AR 会释放相机。项目是静态前端。

## 运行与部署

```sh
npm ci
npm run dev
npm run build
```

部署 `dist/` 到支持 HTTPS 的静态站点。`dist/themes/qiniandian/index.html` 支持带尾斜杠的主题地址直达和刷新。本地 `localhost` 可用于调试。手机实测使用可在手机访问的 HTTPS 地址。

## 写入一枚 NTAG213

1. 用 NFC Tools 添加一条 **URL/URI** 记录，填写站点的完整 HTTPS 主题地址，以 `/themes/qiniandian/` 结尾。
2. 选择「写入」，将手机贴近 NTAG213。写入后读回一次，确认记录类型和地址。
3. 将标签装到样品上，用支持 NFC 的手机碰一碰。打开页面后，点「打开 AR」，授权相机并对准冰箱贴正面。也可用另一块屏幕展示识别图 PNG。

## 素材

- `public/qiniandian/qiniandian-target.png` 是从提供的冰箱贴照片裁切得到的识别参考图。
- `public/qiniandian/qiniandian.mind` 是该图编译出的 MindAR v2 目标。
- `public/qiniandian/qiniandian.glb` 是外观展示模型，按照片和公开资料重建。
- `src/HallArt.vue` 是分层 SVG 原画，`src/themes.js` 中记录了主题与热点。

重新生成 AR 素材时，保留上级目录的原图，并安装 Python 的 Pillow 库后运行 `npm run assets:ar`。

资料来源见各热点说明。
