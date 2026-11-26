# 山河入卷 · Vue H5 展览

四个主题各有独立的 SVG 场景、三个热点和 Web AR 资源。点击热点可推近画面并查看讲解。进入 AR 时，网页请求相机权限并优先选用后摄，MindAR 在浏览器中识别当前主题的冰箱贴，Three.js 将模型叠加到图案位置。退出 AR 会释放相机。相机不可用时，SVG 和热点仍可浏览。

| 主题 | NFC 网页路径 | 冰箱贴识别图 |
| --- | --- | --- |
| 祈年殿 | `/themes/qiniandian/` | `/qiniandian/qiniandian-target.png` |
| 大观楼 | `/themes/daguanlou/` | `/daguanlou/daguanlou-target.png` |
| 洪崖洞 | `/themes/hongyadong/` | `/hongyadong/hongyadong-target.png` |
| 黄鹤楼 | `/themes/huanghelou/` | `/huanghelou/huanghelou-target.png` |

## 运行与部署

```sh
npm ci
npm run dev
npm run build
```

部署 `dist/` 到支持 HTTPS 的静态站点。构建会为每个主题生成独立的静态入口，支持从带尾斜杠的主题地址直接打开和刷新。展览由 NFC 标签中的主题地址决定，站点首页会提示读取标签。本地 `localhost` 可用于调试。手机实测使用可在手机访问的 HTTPS 地址。

## 写入一枚 NTAG213

1. 用 NFC Tools 添加一条 **URL/URI** 记录，填写站点的完整 HTTPS 地址并加上表中的对应主题路径。
2. 选择「写入」，将手机贴近 NTAG213。写入后读回一次，确认记录类型和地址。
3. 将标签装到样品上，用支持 NFC 的手机碰一碰。打开页面后，点「打开 AR」，授权相机并对准冰箱贴正面。也可用另一块屏幕展示识别图 PNG。

## 素材

- `public/<主题 ID>/` 存放冰箱贴识别参考图、由该图编译的 MindAR v2 目标，以及参考照片制作的简化建筑模型。
- `src/themes.js` 集中配置各主题的热点坐标、讲解和资料链接。

重新生成 AR 素材时，保留上级目录的原图并安装 Python 的 Pillow 库。祈年殿使用 `npm run assets:ar`，其余三个主题使用 `npm run assets:landmarks`。

资料来源见各热点说明。
