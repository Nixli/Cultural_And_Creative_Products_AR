# WebAR 交互与验收

祈年殿默认加载 `/qiniandian/qiniandian-v2.glb`。获取或解析新版 GLB 失败时，自动尝试旧版 `/qiniandian/qiniandian.glb`。其余主题沿用各自的模型路径，可通过 `themes.js` 的 `arInteraction.enabled` 启用同一套手势。

## 变换与跟踪

```text
Scene
└─ AR Anchor
   └─ AR Presentation
      └─ AR User Interaction
         └─ GLTFLoader Scene
            └─ QiniandianRoot
```

`image-ar.js` 将 MindAR 的追踪矩阵写入锚点。展示组保留初始观赏角度并补偿锚点旋转，继续使用视频 `object-fit: cover` 对应的投影。模型只在首次加载时以包围盒中心居中。中轴为模型的 +Y，正面为 +Z，预埋的 8 个节点跟随模型子树。

`ar-model-transform.js` 用对象四元数存放用户姿态。先绕模型 Y 轴旋转，再施加固定方向的俯仰。横向拖过视口宽度为一圈，俯仰范围为相对初始视角 −20° 至 +55°。展示基础尺寸按初始姿态及目标投影自动适配，用户倍率另存为 0.6–2.5×。最终尺寸为基础尺寸乘以用户倍率，再受扩大后的视野范围和近裁剪面约束。放大允许局部裁切，回中阈值有迟滞。

`useArGestures.js` 使用 Pointer Events 和指针捕获。单指、双指和更多触点切换时重新建立位移或距离基准。桌面滚轮与触屏捏合共享倍率限制，模型投影范围内双击切换 1× 和 1.6×。按钮保留原生键盘操作。复位只修改用户组的姿态与倍率。

目标丢失、等待回中或页面隐藏时，停止手势与惯性并保留用户状态。重识别后重新计算基础适配，应用已保存的姿态。关闭并重开 AR 时，祈年殿首次识别以正面 2.5× 出现，保留 10° 的轻微俯视。复位回到正面 1×。渲染更新合并到一套按需的 `requestAnimationFrame`；低动态模式跳过惯性。

`ArDialog.vue` 管理相机权限、断开事件、媒体流和操作面板。关闭时取消请求、停止媒体轨道、清空视频和监听。跟踪控制器停止后释放其工作线程与实例张量。Three.js 释放渲染器、WebGL 上下文、几何体、材质、GLTF 纹理和 ImageBitmap。共用引用按对象去重。

## 执行验收

使用安装了本项目依赖的 Node 20 或更新版本。在项目根目录运行。

```powershell
node --test scripts/tests/ar-model-transform.test.mjs
node --experimental-websocket scripts/tests/ar-browser.test.mjs "C:\Program Files\Google\Chrome\Application\chrome.exe" .qa/ar-phase2
npm run build
```

Node 22 及以上可去掉 `--experimental-websocket`。浏览器脚本默认输出到 `.qa/ar-phase2`，包括正面、侧面、背面、缩放、横屏、桌面截图和 `results.json`。在末尾附加 `--smoke` 可只验证祈年殿识别、模型渲染与会话释放。

单元测试验证姿态数学、跟踪解耦、缩放适配、惯性和主题配置。浏览器测试使用 Chromium 虚拟摄像头完成权限调用，再把可控制的 640 × 480 画面交给实际 MindAR；手势由 Chromium 输入事件触发。自动化覆盖目标移动、丢失与重识别、屏幕方向、可见性、权限拒绝、旧版回退、媒体断开和三种其他主题。报告中的帧率与延迟来自桌面 SwiftShader 浏览器样本，实体冰箱贴与移动设备的性能留待真机验收。
