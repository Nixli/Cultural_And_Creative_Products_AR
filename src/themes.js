export const themes = {
  qiniandian: {
    id: 'qiniandian',
    title: '祈年殿',
    place: '北京 · 天坛',
    intro: '三重蓝檐之下，是祈愿五谷丰登的地方。',
    target: '/qiniandian/qiniandian-target.png',
    mind: '/qiniandian/qiniandian.mind',
    model: '/qiniandian/qiniandian.glb',
    hotspots: [
      {
        id: 'finial', label: '鎏金宝顶', icon: 'finial', anchor: [600, 91], side: 'right',
        focus: [600, 133], zoom: 2.32,
        description: '三层屋顶逐层收束，汇到殿顶的鎏金宝顶。顺着瓦垄向上看，可以看清圆形攒尖屋顶的轮廓。',
        source: 'https://gygl.beijing.gov.cn/whgy/whgy_wsgc/201912/t20191206_885633.html',
        sourceName: '北京市公园管理中心',
      },
      {
        id: 'eaves', label: '三重蓝檐', icon: 'eaves', anchor: [675, 293], side: 'right',
        focus: [626, 273], zoom: 1.76,
        description: '三重屋檐一层比一层收窄。它们原用青、黄、绿三色琉璃瓦，清乾隆年间统一改为蓝瓦，形成今天标志性的外观。',
        source: 'https://tiantanpark.cn/scenic_spot_list/detail/1254.html',
        sourceName: '天坛公园',
      },
      {
        id: 'terrace', label: '汉白玉台基', icon: 'terrace', anchor: [580, 487], side: 'left',
        focus: [591, 466], zoom: 2.08,
        description: '祈年殿立在三层汉白玉圆台上。中央石阶从下往上连接三层台面，沿两侧可以看见一圈圈白石栏杆。',
        source: 'https://gygl.beijing.gov.cn/mlgy/mlgy_gyjg01/201912/t20191211_1048233.html',
        sourceName: '北京市公园管理中心',
      },
    ],
  },
}
