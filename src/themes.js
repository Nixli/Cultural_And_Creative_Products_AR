const exhibits = {
  qiniandian: {
    title: '祈年殿',
    place: '北京 · 天坛',
    intro: '三重蓝檐之下，是祈愿五谷丰登的地方。',
    sceneLabel: '天光下的祈年殿，三重蓝色琉璃檐、朱红殿身和白石台基沿中轴展开',
    showTargetCard: false,
    overviewWidth: 632,
    hotspots: [
      {
        id: 'finial', label: '鎏金宝顶', icon: 'finial', anchor: [626, 111], side: 'right',
        focus: [600, 130], zoom: 2.45,
        description: '三层屋顶逐层收束，汇到殿顶的鎏金宝顶。顺着瓦垄向上看，可以看清圆形攒尖屋顶的轮廓。',
        source: 'https://gygl.beijing.gov.cn/whgy/whgy_wsgc/201912/t20191206_885633.html',
        sourceName: '北京市公园管理中心',
      },
      {
        id: 'eaves', label: '三重蓝檐', icon: 'eaves', anchor: [692, 267], side: 'right',
        focus: [625, 252], zoom: 2.25,
        description: '三重屋檐一层比一层收窄。它们原用青、黄、绿三色琉璃瓦，清乾隆年间统一改为蓝瓦，形成今天标志性的外观。',
        source: 'https://tiantanpark.cn/scenic_spot_list/detail/1254.html',
        sourceName: '天坛公园',
      },
      {
        id: 'terrace', label: '汉白玉台基', icon: 'terrace', anchor: [560, 493], side: 'left',
        focus: [590, 475], zoom: 2.32,
        description: '祈年殿立在三层汉白玉圆台上。正面中央是带浮雕的御路，两侧石阶逐层通向殿前。沿台基的弧线，可以看到一圈圈镂空栏板和望柱。',
        source: 'https://gygl.beijing.gov.cn/mlgy/mlgy_gyjg01/201912/t20191211_1048233.html',
        sourceName: '北京市公园管理中心',
      },
    ],
  },
  daguanlou: {
    title: '大观楼',
    place: '昆明 · 滇池',
    intro: '登楼望水，一副长联写尽滇池风光与往事。',
    sceneLabel: '滇池湖畔的大观楼，飞檐、朱柱与湖面倒影相映',
    hotspots: [
      {
        id: 'eaves', label: '层叠飞檐', icon: 'eaves', anchor: [661, 212], side: 'right',
        focus: [621, 204], zoom: 1.85,
        description: '从楼身向上看，几道屋檐逐层收窄，檐角向上挑起。上层朱柱与底层浅墙形成鲜明对比，楼身的层次在湖畔格外清楚。',
        source: 'https://zfcxjst.yn.gov.cn/ewebeditor/uploadfile/20260601170038496.pdf',
        sourceName: '云南省住房和城乡建设厅',
      },
      {
        id: 'couplet', label: '大观长联', icon: 'finial', anchor: [561, 379], side: 'left',
        focus: [600, 365], zoom: 2.2,
        description: '清代孙髯翁为大观楼撰写一百八十字长联。上联铺陈滇池的山水风物，下联回望云南的历史兴衰。看楼前楹柱，便能找到长联的位置。',
        source: 'https://www.ynxc.gov.cn/html/2026/shekedongtai_0228/3032550.html',
        sourceName: '云南宣传网',
      },
      {
        id: 'water', label: '滇池湖畔', icon: 'terrace', anchor: [663, 520], side: 'right',
        focus: [612, 483], zoom: 1.65,
        description: '大观楼所在的近华浦位于滇池湖畔。楼台与湖山是同一幅景致，从楼前望出去，能理解长联为何从眼前的滇池写起。',
        source: 'https://wcb.yn.gov.cn/html/2024/yewuzhuanlan_0229/58292.html',
        sourceName: '云南省水利厅',
      },
    ],
  },
  hongyadong: {
    title: '洪崖洞',
    place: '重庆 · 嘉陵江',
    intro: '沿着嘉陵江抬头，层叠吊脚楼的灯火从江畔亮到崖上。',
    sceneLabel: '嘉陵江夜色里的洪崖洞，吊脚楼群依崖而建，暖色灯火映在水中',
    hotspots: [
      {
        id: 'stilts', label: '吊脚楼群', icon: 'eaves', anchor: [539, 360], side: 'left',
        focus: [532, 348], zoom: 2.05,
        description: '洪崖洞的楼群采用巴渝吊脚楼的建筑风貌。细看临江一侧，可以看到伸出的廊道、承托楼面的柱脚，以及沿楼身横向展开的层层檐口。',
        source: 'https://www.cq.gov.cn/zwgk/zfxxgkml/zdlyxxgk/ggwh/ly/zxdt/202311/t20231117_12574108.html',
        sourceName: '重庆市人民政府',
      },
      {
        id: 'cliff', label: '依崖错层', icon: 'terrace', anchor: [677, 219], side: 'right',
        focus: [667, 243], zoom: 1.86,
        description: '洪崖门一带的崖壁和江岸有明显高差。沿着建筑群向上看，屋檐与露台随地势逐段抬升，也把上层街道和下方江岸接在一起。',
        source: 'https://www.cqyz.gov.cn/zjyz/lyyz/rmdkd/202305/t20230530_12012596.html',
        sourceName: '重庆市渝中区人民政府',
      },
      {
        id: 'lights', label: '檐下灯火', icon: 'finial', anchor: [650, 454], side: 'right',
        focus: [627, 421], zoom: 1.9,
        description: '入夜后，暖光沿外廊和屋檐展开，把深色崖壁前的楼群勾出轮廓。从嘉陵江一侧看，各层灯带和水面的倒影尤其醒目。',
        source: 'https://www.cq.gov.cn/zwgk/zfxxgkml/zdlyxxgk/ggwh/ly/zxdt/202311/t20231117_12574108.html',
        sourceName: '重庆市人民政府',
      },
    ],
  },
  huanghelou: {
    title: '黄鹤楼',
    place: '武汉 · 蛇山',
    intro: '五层金檐立在蛇山之上，越过楼台便是长江。',
    sceneLabel: '晚霞中的黄鹤楼，五层金色飞檐立于蛇山台基上',
    hotspots: [
      {
        id: 'eaves', label: '五层金檐', icon: 'eaves', anchor: [655, 191], side: 'right',
        focus: [613, 190], zoom: 1.83,
        description: '现今黄鹤楼于 1985 年落成。由下向上数，可见五层外檐逐级收束，黄色琉璃瓦和向外舒展的檐角构成主楼的轮廓。',
        source: 'https://www.wuhan.gov.cn/zjwh/whrw/202608/t20260826_2838750.shtml',
        sourceName: '武汉市人民政府',
      },
      {
        id: 'corners', label: '折角楼身', icon: 'finial', anchor: [552, 284], side: 'left',
        focus: [577, 295], zoom: 2.06,
        description: '主楼平面以方形为底，并在四角折转，四面立面保持相近的构图。沿屋檐转到侧面，能看到檐线怎样绕过折角，接向下一面。',
        source: 'https://zjt.hubei.gov.cn/bmdt/ztzl/hbcjda/gzdt_7471/201910/t20191028_79891.shtml',
        sourceName: '湖北省住房和城乡建设厅',
      },
      {
        id: 'hill', label: '蛇山台基', icon: 'terrace', anchor: [667, 462], side: 'right',
        focus: [615, 456], zoom: 1.75,
        description: '黄鹤楼坐落在长江南岸的武昌蛇山。楼前台阶和石栏强调了由山脚向楼台抬升的层次，登楼还能望见长江。',
        source: 'https://www.wuchang.gov.cn/zjwc/wcly/you/zmjd/202005/t20200507_1241541.html',
        sourceName: '武汉市武昌区人民政府',
      },
    ],
  },
}

export const themes = Object.fromEntries(Object.entries(exhibits).map(([id, exhibit]) => [id, {
  ...exhibit, id,
  target: `/${id}/${id}-target.png`,
  mind: `/${id}/${id}.mind`,
  model: `/${id}/${id}.glb`,
}]))
