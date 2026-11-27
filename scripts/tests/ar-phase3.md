# 第三阶段 WebAR 与自由3D观赏

祈年殿识别成功后显示三维标记，并可进入自由观赏。两种模式使用同一组热点资料、定位参数、标记和详情组件。原有 SVG 的三条详情仍从 `themes.js` 读取，另外五条仅在三维模式展示。

## 热点数据与节点

`theme.arSpots` 由已有热点和 `arOnlyHotspots` 组成。每个热点使用 `ar.nodeName` 找到 GLB 内的锚点，使用 `highlightNodes` 查找构件。定位参数包括 `azimuthDegrees`、`elevationDegrees` 和 `scale`，`priority` 用于压叠布局。方位角基于模型 +Z 方向，原有 SVG 的 `anchor`、`focus` 和 `zoom` 仍供 SVG 使用。

| 文化热点 ID | GLB 锚点 | 高亮构件 |
| --- | --- | --- |
| `finial` | `hotspot_finial` | `GoldenFinial` |
| `eaves` | `hotspot_blue_roof` | `RoofLower` |
| `terrace` | `hotspot_marble_platform` | `PlatformMiddle` |
| `dougong` | `hotspot_dougong` | `DougongLower` |
| `painted-beams` | `hotspot_painted_beams` | `PaintedBeams` |
| `plaque` | `hotspot_plaque` | `MainPlaque` |
| `columns` | `hotspot_columns` | `MainColumns` |
| `imperial-ramp` | `hotspot_imperial_ramp` | `ImperialRamp` |

普通版和高清版均读取 GLB 自身的无网格锚点。中层台壁是汉白玉台基锚点所在的构件，因此只高亮 `PlatformMiddle`。缺失锚点的条目记录节点名并跳过。新增内容参考天坛与文物部门的资料，牌匾的视觉描述可在模型上核对。[天坛公园](https://www.tiantanpark.cn/scenic_spot_list/detail/1254.html) · [祈年殿构造](https://gygl.beijing.gov.cn/mlgy/mlgy_gyjg01/201912/t20191211_1048233.html) · [和玺彩画](https://www.beijing.gov.cn/fwcj/calendar/yyhd/67bfe06cac70d5104ccc58f2.html) · [斗拱科普](https://gygl.beijing.gov.cn/xxgk/xxgk_gyxx/202512/t20251231_4382399.html) · [《北京史地》祈谷坛节](https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/10861809/2020090816561436486.pdf)

## 覆盖层与手势

每次 WebGL 渲染后取锚点的世界位置，用当前相机投影到 NDC，再按 canvas 的 CSS 布局矩形、viewport 和 scissor 换算坐标。标签由 DOM transform 更新，Vue 主要负责详情、显隐开关、配置与选中状态。标记区以 44 CSS 像素为点击目标，布局按优先级留出间距，全景最多三条文字标签，其余有空间时显示点。绘制区域外、近远裁剪面外、按钮条遮盖区及失去追踪的标记会隐藏并退出焦点顺序。

对进入有效画面范围的标记，从摄像机向锚点发射遮挡射线。容差为模型世界比例乘以 0.0045。射线只考虑参与遮挡的网格和材质，复杂几何使用间接索引 BVH。移动期间按约 115 ms 间隔复查，目标重新露出需连续两次无遮挡。当前选中构件使用临时材质克隆增加少量发光，取消选中时恢复原材质并释放克隆。[Three.js BVH 射线接口](https://gkjohnson.github.io/tools/docs/three-mesh-bvh/)

在标记上单点打开详情，从标记拖动超过阈值时转为旋转。第二个触点取消候选点击，并建立捏合基准。详情和控制条在手势层之外，可滚动或用键盘操作。点击资料来源会打开新标签页，当前会话保留业务状态。按 Esc 优先关闭详情。AR 初次识别只显示鎏金宝顶、三重蓝檐和中央御路的可见标记。点热点按钮按「精选、全部、隐藏」循环切换。自由观赏沿用全部可见标记和文化列表的显隐开关。

定位观察从当前姿态沿最短方位角插值，约 0.52 秒完成。AR 保留追踪锚点和原相机投影，只调整用户旋转、俯仰与倍率。自由观赏同时移动自己的取景中心。新手势、复位、切换热点或追踪暂停会中止当前定位。低动态模式直接应用目标姿态。

## 模式与资源

由 AR 进入自由观赏时，旧会话停止 MindAR、释放流、渲染器及其资源。自由观赏用独立 Three.js 场景、透视相机和程序化环境光。可用同一套旋转及缩放，也可双指平移，或在桌面按住 Shift 拖动、用右键拖动。横屏留出更多底部控件空间。

两种模式传递 yaw、pitch、用户倍率、选中热点和显隐开关。返回 AR 时重新申请媒体流并扫描，获取识别矩阵后显示模型。自由观赏的平移留在独立相机。移动端默认标准模型，用户可选择高清。网络与设备条件合适的桌面可默认高清。高清加载失败会回退到标准版。再次进入自由观赏时沿用本次弹窗上次成功加载的画质。

弹窗内按 URL 缓存已成功解码的 GLB 原始 ArrayBuffer，关闭即清空。每个模式重新解析各自的 Scene，几何、纹理、WebGL 上下文与临时材质由该模式释放。标准版及已经加载过的高清版可用缓存，切换时不会重新发起相同 GLB 请求。

## 实现文件与复测

| 文件 | 变更 |
| --- | --- |
| [themes.js](../../src/themes.js) | 共享文化内容、节点、优先级与定位参数 |
| [ar-hotspots.js](../../src/ar-hotspots.js)、[ArHotspots.vue](../../src/ArHotspots.vue)、[ArDetailPanel.vue](../../src/ArDetailPanel.vue) | 节点解析、投影遮挡、标签、详情和高亮 |
| [model-pose.js](../../src/model-pose.js)、[ar-model-transform.js](../../src/ar-model-transform.js)、[useArGestures.js](../../src/useArGestures.js) | 复用观赏姿态、定位动画和手势 |
| [ArDialog.vue](../../src/ArDialog.vue)、[image-ar.js](../../src/image-ar.js)、[model-viewer.js](../../src/model-viewer.js) | AR、独立查看器与模式切换 |
| [model-resource.js](../../src/model-resource.js)、[style.css](../../src/style.css)、[依赖](../../package.json) | 模型缓存释放、AR 样式及 BVH 依赖 |

```powershell
node --test scripts/tests/ar-model-transform.test.mjs scripts/tests/ar-hotspots.test.mjs
node --experimental-websocket scripts/tests/ar-browser.test.mjs "C:\Program Files\Google\Chrome\Application\chrome.exe" .qa/ar-phase3 --phase3
npm run build
python scripts/modeling/qiniandian/validate_model.py
```

浏览器脚本记录 `.qa/ar-phase3/results.json`，并保存表现各状态的 PNG。AR 使用桌面 Chrome 接收合成相机流，由实际 MindAR 完成匹配和追踪。渲染性能来自 SwiftShader 与合成输入，手机 Safari、Android、实体冰箱贴识别及真机帧率仍待实地验证。

其他主题接入时先在 GLB 制作命名锚点并核对语义节点，再在现有热点加 `ar` 配置，或增加 `arOnlyHotspots`，最后开启该主题的 `arInteraction.enabled`。如只有基础版模型，可以直接在自由观赏复用该文件。
