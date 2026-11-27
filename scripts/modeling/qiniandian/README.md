# 祈年殿 GLB 重建 · 第一阶段

模型包含祈年殿外观和祈谷坛的三层圆台。交付包括适用于图像识别 AR 的基础版、精细观赏版和 Blender 母版。建模用 Blender Python 生成几何，按本地与公开照片校准轮廓和外观，用脚本生成 PBR 贴图。AI 图生三维推理使用次数为零。

## 文件

| 位置 | 内容 |
| --- | --- |
| [qiniandian-v2.glb](../../../public/qiniandian/qiniandian-v2.glb) | AR 基础版，内嵌 PNG |
| [qiniandian-v2-hd.glb](../../../public/qiniandian/qiniandian-v2-hd.glb) | 精细观赏版，内嵌 PNG |
| [qiniandian-v2-hotspots.json](../../../public/qiniandian/qiniandian-v2-hotspots.json) | 两版共用的三维热点位置和建议视角 |
| [qiniandian-v2.blend](../../../modeling-assets/qiniandian/qiniandian-v2.blend) | 精细版的可编辑母版，已打包贴图 |
| [textures/](../../../modeling-assets/qiniandian/textures/) | 可独立查看及替换的 PNG 源贴图 |
| [model-stats.json](../../../modeling-assets/qiniandian/model-stats.json) | GLB 实际统计、包围盒、逐图尺寸与资源指纹 |
| [renders/](../../../modeling-assets/qiniandian/renders/) | 精细版 18 张、基础版 8 张 Blender 图，另有两张 Three.js 渲染和转台视频 |
| [config.py](config.py) | 统一比例、屋面截面、台基、踏步和热点位置 |
| `geometry.py`、`roof.py`、`timber.py`、`platform_builder.py` | 网格批处理和各建筑部件 |
| `materials.py`、`build_qiniandian.py` | 贴图生成、PBR 装配、Blender 存档与 GLB 导出 |
| `validate_model.py`、`verify_three.mjs`、`render_glb.py`、`preview_sheets.ps1` | GLB 结构和资源校验、浏览器加载、离屏渲染和总览拼图 |

## 复建

在前端工程根目录运行。令 PowerShell 变量 `$blender` 指向 Blender 4.5 LTS 的可执行文件。构建使用 Blender 自带的 Python 3.11.11、NumPy 1.26.4 和 glTF 导出器。系统 Python 3.14.0 用于读取和校验 GLB。牌匾脚本读取 `src/HallArt.vue` 中项目已有的三个独立矢量字形。

```powershell
& $blender -b -noaudio --python-exit-code 1 --python scripts/modeling/qiniandian/build_qiniandian.py
python scripts/modeling/qiniandian/validate_model.py --report modeling-assets/qiniandian/model-stats.json
```

构建参数置于 Blender 命令的 `--` 后。`--output-dir` 指定 GLB 和热点 JSON 的位置，`--source-dir` 指定母版与贴图的位置，`--levels ar` 或 `--levels hd` 构建单一版本。

```powershell
& $blender -b -noaudio --python-exit-code 1 --python scripts/modeling/qiniandian/render_glb.py -- public/qiniandian/qiniandian-v2-hd.glb modeling-assets/qiniandian/renders/hd --width 1360 --samples 64
pwsh -File scripts/modeling/qiniandian/preview_sheets.ps1
node scripts/modeling/qiniandian/verify_three.mjs "C:\Program Files\Google\Chrome\Application\chrome.exe" modeling-assets/qiniandian/renders/three
```

浏览器验证需要安装项目的 npm 依赖，本次使用 Node 20.15.0。Windows 拼图脚本使用 PowerShell 7 和 System.Drawing。渲染脚本的 `--views` 可单独选择机位，`--orbit-frames 96` 可输出一圈均匀分布的帧。视频使用 FFmpeg 将 96 帧编码为 16 fps、960 × 680 的 H.264 MP4。

## 旧模型检查

旧 `qiniandian.glb` 由 `scripts/create-assets.py` 生成。它使用单节点、单 Mesh 和按材质组装的 10 个 Primitive。坐标本身为 Y 向上，正面牌匾与单侧台阶朝 +Z，节点原点在 `(0, 0, 0)`。包围盒最小点为 `(-0.489, 0.0035, -0.489)`，最大点为 `(0.489, 0.769, 0.553)`，尺寸为 `0.978 × 0.7655 × 1.042` 模型单位。旧脚本采用展示比例，未定义米制换算。

重建沿用圆形中轴、径向屋面截面、重复构件合批和面向 +Z 的约定。三重屋面、瓦口、斗拱、门窗、台基和单侧简化台阶全部重建。参考原有 SVG 的彩绘分带，提取其中的牌匾字形。旧 GLB、`qiniandian-target.png`、`qiniandian.mind` 的 SHA-256 与初检一致。

## 参考与尺寸

本地建筑图目录 `../original_images_needed_for_building_AR/祈年殿` 共四张，全部用于比对。实体目标图来自 `../original_identify_image/祈年殿`，用于 MindAR 识别。

| 本地建筑图 | 观察重点 |
| --- | --- |
| `搜图神器_1795588656215.jpg`（1440 × 2560） | 低机位正面，观察南侧单匾、御路、踏步、檐下明暗 |
| `搜图神器_1795588659603.png`（1242 × 1227） | 上部抠图，观察三檐宽度、屋面曲率、瓦当、斗拱和梁枋色带 |
| `搜图神器_1795588663753.png`（924 × 925） | 含台基的正面近景，观察门格、立柱、御路与镂空栏板 |
| `搜图神器_1795588670179.jpg`（1080 × 1920） | 侧前照片，观察斜视下的出檐、阶梯与平台搭接 |

抠图中上、中、下檐的表观宽度约为 `0.63 : 0.85 : 1`，因此模型半径取 `10.53 : 14.10 : 16.36 m`。檐口高程取 `27.80、21.72、15.77 m`，对应出挑约 `3.35、4.29、3.93 m`。局部截面采用照片和曲线连续性校准。南面上檐下安装一块约 `2.67 × 3.08 m` 的竖匾。金属宝顶从约 35.55 m 升至 38.10 m，设束腰、连接环、蓝釉座和承托。以上局部数值是本模型的比例配置，照片包含透视差。

外檐柱直径取 24.2 m，模型外檐柱为 12 根。圆形殿身门窗按 12 开间布置。下、中、上台面直径分别为 91、80、68 m，台面高程为 1.86、3.73、5.60 m，全部阶梯纳入模型后总宽约 97.7 m。坛殿通高以天坛公园约 38 m 的口径为基准，符合更细的 38.10 m 外观标尺。公开资料所列约 32.7 m 的大殿直径用来约束下檐总体尺度。[天坛公园](https://www.tiantanpark.cn/scenic_spot_list/detail/1254.html) · [台基与殿身尺寸](https://www.visitbeijing.com.cn/article/48BMl7OxIpo) · [北京中轴线建筑资料](https://www.bjaxiscloud.com.cn/web/build/details/1560096408766554114.html)

台基每层配置南北各三组直梯、东西各一组直梯，南北中央梯之间为御路，三层依次参考云、凤、龙题材。环形栏板按每层 108 个分配。九级踏步来自公开描述，踏步宽度、望柱样式、排水嘴及出陛的角度由图片校准。[北京市文物局《北京史地》祈谷坛节](https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/10861809/2020090816561436486.pdf) · [祈谷坛结构图文](https://oss-cn-beijing.aliyuncs.com/ata-ers/usp/ueditor%2Fuploadfile%2F20191028%2F204753704379.pdf)

背面公开照片用于核对无南匾、蓝灰砖裙、朱色瓦口下缘及北侧栏阶。青绿彩画、金色框纹和云卷用程序局部绘制，背侧门窗开合状态、斗拱榫卯、单块瓦当纹样、栏板石雕与御路浮雕是艺术近似。模型外墙在入口后设深色遮挡，表现入口深度。历史内部空间、附属院落和景区装置在外观展示范围之外。建筑照片只用于校形、材质观察和比例判断。[Jeff & Jill 的北面实拍](https://blog.udn.com/jefnjil/6660504) · [Xiquinho Silva 的南侧斜视参考，CC BY 2.0](https://commons.wikimedia.org/wiki/File:Temple_of_Heaven_-_Hall_of_Prayer_for_Good_Harvests_01.jpg)

## 几何与材质

以中轴线生成三套径向屋面。基础瓦面和三维筒瓦共用纵向采样点，板瓦填补瓦垄之间的连续面，瓦当和滴水保留实体轮廓。低角度可见连续檐底、椽头与分层斗拱。彩绘梁枋贴图按每圈整数量重复，门窗用独立框、窗格平面与法线纹理表现。屋顶、斗拱、门窗以及台基分别保留命名节点，重复构件在相应节点内合批。

两版各含 22 张内嵌 PNG。规格包含 1 张 256 × 256、1 张 512 × 256、14 张 512 × 512、2 张 512 × 1024 和 4 张 1024 × 512。瓦面有颜色、法线与粗糙度图，鎏金宝顶用金属度、粗糙度和细微锤纹法线，彩画、门格、牌匾、汉白玉和御路采用针对各自构件的颜色与法线图。颜色图记录材质与纹样，照明由渲染器实时计算。两版均为原生 glTF 2.0 几何和贴图，当前 GLTFLoader 可直接解析。

基础版在檐下、瓦口、栏杆和石阶上使用较少几何，保留瓦垄和主体结构。精细版强化瓦垄密度、斗拱、椽头和石栏杆结构。基础版三角面略高于 60,000 的初始建议值，优先保留了完整栏板和三重檐口。

| GLB | 大小（字节） | 三角面 | 顶点 | Mesh | Node | Primitive | 材质 | Texture 对象 / 图片 | 纹理显存估算 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 旧版 | 840,052 | 15,416 | 30,832 | 1 | 1 | 10 | 10 | 0 / 0 | 0 MiB |
| 基础版 | 4,914,404 | 63,648 | 91,905 | 27 | 41 | 70 | 22 | 24 / 22 | 38.33 MiB |
| 精细版 | 10,903,884 | 197,332 | 255,569 | 27 | 41 | 80 | 22 | 24 / 22 | 38.33 MiB |

顶点数按 Primitive 的 POSITION accessor 计。纹理估算按每个 Texture 对象展开为 RGBA8、加完整 mipmap 得出，上述数值仅涵盖模型纹理。浏览器验证的一次全模型 WebGL 渲染分别记录 70 和 80 次绘制调用。手机浏览器、摄像头识别和实际帧率仍待第二阶段设备验证。

## 坐标、热点和 AR 接口

配置使用参考米制，网格按 0.01 模型单位每米生成。Blender 局部坐标为 Z 向上、−Y 朝南，导出映射为 glTF 的 `(X, Z, -Y)`，即 +Y 向上、+Z 朝南。根原点在台基底部中轴，所有 Mesh 节点无额外旋转、位移或缩放。基础版包围盒为 `[-0.48865, 0, -0.48865] … [0.48865, 0.381, 0.48865]`，精细版 X/Z 边界为 ±0.48881，台基底部与总高相同。正面由单块蓝底金字竖匾确定。

| GLB 锚点 | 对应节点 | 现有 H5 ID |
| --- | --- | --- |
| `hotspot_finial` | `GoldenFinial` | `finial` |
| `hotspot_blue_roof` | `RoofLower` | `eaves` |
| `hotspot_dougong` | `DougongLower` | 待分配 |
| `hotspot_painted_beams` | `PaintedBeams` | 待分配 |
| `hotspot_plaque` | `MainPlaque` | 待分配 |
| `hotspot_columns` | `MainColumns` | 待分配 |
| `hotspot_marble_platform` | `MarblePlatform` | `terrace` |
| `hotspot_imperial_ramp` | `ImperialRamp` | 待分配 |

两版锚点均为 `QiniandianRoot/Hotspots` 的无网格子节点。热点 JSON 记录根局部坐标与方位角、俯仰角、建议观察倍率。方位角 0° 从 +Z 看南正面，正值朝 +X 绕行。未来可用 `getObjectByName(node)` 读取锚点，随模型自动应用展示变换。

第一阶段验收时，H5 引用 `/qiniandian/qiniandian.glb`。加载器用 `Box3` 计算中心后将模型居中，展示组上限为 `0.92 / max(dimensions)`，再由目标投影与视口调节。基础版和精细版的上限分别约为 0.94137 和 0.94106。当前集成与验证见 [第二阶段 WebAR 说明](../../tests/README.md)。

## 渲染验收

离屏图从导出的 GLB 重新导入 Blender Eevee 生成。第一轮修正了导出后瓦色偏白、朱柱偏淡和铺地缺少接缝。第二轮统一了瓦垄和板瓦的纵向采样，修正上屋面接缝遮挡，调整粗糙度与宝顶轮廓，添加入口深度、窄红檐带、蓝灰砖裙和分层御路纹样。

- [八方位与俯视](../../../modeling-assets/qiniandian/renders/views-overview.jpg) · [构件近景与仰视](../../../modeling-assets/qiniandian/renders/views-details.jpg) · [360° 转台视频](../../../modeling-assets/qiniandian/renders/qiniandian-v2-turntable.mp4)
- [基础版 Blender 渲染](../../../modeling-assets/qiniandian/renders/ar/) · [基础版 Three.js 渲染](../../../modeling-assets/qiniandian/renders/three/qiniandian-v2-three.png) · [精细版 Three.js 渲染](../../../modeling-assets/qiniandian/renders/three/qiniandian-v2-hd-three.png)
- Chrome 无头 WebGL 使用项目的 Three.js 0.160.1 和 GLTFLoader。两版贴图均成功解码，每版 8 个锚点坐标与 JSON 一致，距对应网格最远 0.00282 模型单位。每版三层板瓦顶面合计通过 144 个由上而下的正面射线采样。[WebGL 验证数据](../../../modeling-assets/qiniandian/renders/three/three-verification.json)
- 生产构建成功。使用独立输出目录复建后，两版 GLB 和热点 JSON 的 SHA-256 与交付件一致。Blender 母版重新打开后，确认 41 个对象和 22 张打包贴图。旧 GLB、识别图和 MIND 的文件指纹已复核。

## 环境

本机为 Windows，Intel Core i5-9400（6 核），约 31.8 GiB 内存，RTX 2060（6 GiB 显存），驱动 581.42。检查时 C 盘剩余约 760 GB、D 盘约 304 GB。NVIDIA 驱动报告 CUDA 13.0 能力，未发现可调用的 `nvcc` 或已安装的 CUDA Toolkit。执行时使用官方 Blender 4.5.9 LTS 便携版，Eevee 离屏渲染成功。AI 图生三维依赖和模型权重未安装。
