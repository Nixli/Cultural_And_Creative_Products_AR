# 山河入卷

本仓库是四个建筑主题的 H5 数字展览，使用 Vue、Vite、Three.js 和 MindAR。祈年殿已集成标准及高清 GLB、AR 手势、三维热点和自由观赏。

## 项目文档

- [运行、部署与 NFC 入口](README.md)
- [祈年殿建模、坐标约定与 GLB 复建](scripts/modeling/qiniandian/README.md)
- [WebAR 手势与浏览器回归](scripts/tests/README.md)
- [三维热点、自由观赏与验收](scripts/tests/ar-phase3.md)

## 构建与测试

在仓库根目录运行。项目已用 Node.js 20.15.0 验证。

```sh
npm ci
npm run dev
npm run build
node --test scripts/tests/ar-model-transform.test.mjs scripts/tests/ar-hotspots.test.mjs
python scripts/modeling/qiniandian/validate_model.py
```

`npm run dev` 启动本地开发，`npm run build` 生成 `dist/`。浏览器测试入口为 `scripts/tests/ar-browser.test.mjs`，传入本机 Chromium 路径，第三阶段测试加 `--phase3`。完整命令见上方测试文档。浏览器测试使用合成相机画面，实体冰箱贴与移动设备仍需真机验证。

## 改动边界

- 将改动限制在当前任务涉及的主题与模块。修改原有 SVG、NFC 路由、识别 PNG、MIND 或重建 GLB，以用户的明确要求为准。
- 新增三维热点时复用 `src/themes.js` 中的文化内容和 GLB 中实际存在的命名锚点。缺失锚点时跳过对应热点。
- 日常前端开发使用 `public/` 中的现成资源。重新生成识别素材前，查阅建模与素材说明。原始识别图及建筑参考图目录位于仓库上一级。
