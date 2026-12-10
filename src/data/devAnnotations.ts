import overviewBasemap from '@/assets/xinjiang-satellite.png'
import riverManas from '@/assets/rivers/river-manas.jpg'

export interface DevAnnotationImage {
  src: string
  alt: string
  caption?: string
}

export interface DevAnnotationItem {
  id: string
  title: string
  selector: string
  source: string
  points: string[]
  images?: DevAnnotationImage[]
}

export interface DevAnnotationPage {
  routeNames: string[]
  title: string
  items: DevAnnotationItem[]
}

const adminListRoutes = [
  'admin-users',
  'admin-roles',
  'admin-organizations',
  'admin-dictionaries',
  'admin-login-logs',
  'admin-operation-logs',
  'admin-menus',
]

export const devAnnotationPages: DevAnnotationPage[] = [
  {
    routeNames: ['overview'],
    title: '一张图',
    items: [
      {
        id: 'overview-map',
        title: '地图底图与河湖要素',
        selector: '.overview-view .map-viewport',
        source:
          '卫星底图来自 src/assets/xinjiang-satellite.png；河流、湖泊、水库和专题要素来自 src/data/platform.ts 的原型数据，岸线功能区为 OverviewView.vue 中的面矢量原型。',
        points: [
          '当前缩放、平移和点位均为前端模拟，不依赖真实 GIS 服务。',
          '岸线功能区按临水边界线与管理范围线之间的带状区域描绘，当前以浅蓝绿色面统一展示。',
          '湖泊使用面矢量显示水域范围，并在外缘叠加河湖管理范围线。',
          '正式接入时应保留底图适配层，并统一 CGCS2000 或业务约定的坐标转换规则。',
        ],
        images: [
          {
            src: overviewBasemap,
            alt: '新疆生产建设兵团三维地形卫星底图',
            caption: '当前一张图使用的卫星底图',
          },
        ],
      },
      {
        id: 'overview-right-tools',
        title: '右侧工具与专题面板',
        selector: '.overview-view .right-toolbar',
        source: '地图切换、图层控制和统计分析均为页面组件内部状态。',
        points: [
          '专题图层只控制前端显隐，不产生后台配置。',
          '正式版本如需保存用户偏好，应增加用户级图层配置接口。',
        ],
      },
      {
        id: 'overview-floating-panel',
        title: '河湖信息浮层',
        selector: '.overview-view .floating-panel',
        source: '河段、责任人和统计数据来自平台原型数据集。',
        points: [
          '点击河流会同步更新选中河段、地图高亮和信息面板。',
          '河流综合档案包含基础、责任、巡查和项目等跨模块聚合信息。',
        ],
      },
    ],
  },
  {
    routeNames: ['river-lake-directory'],
    title: '河湖库名录',
    items: [
      {
        id: 'directory-division',
        title: '行政区划树',
        selector: '.directory-page .directory-division-tree',
        source: '树节点由当前名录数据中的行政区划字段反向聚合生成。',
        points: [
          '兵团、师、团、连四级通过 src/utils/administrativeDivision.ts 解析。',
          '正式接入时应由机构或行政区划接口提供唯一编码，不依赖名称字符串。',
        ],
      },
      {
        id: 'directory-statistics',
        title: '统计概览',
        selector: '.directory-page .statistics-grid',
        source: '河流、湖泊与水库统计均由 src/data/platform.ts 的静态名录实时计算。',
        points: [
          '统计卡片与当前行政区划筛选联动。',
          '正式数据量较大时，应改为后端聚合接口并明确统计口径更新时间。',
        ],
      },
      {
        id: 'directory-table',
        title: '名录列表与导出',
        selector: '.directory-page .directory-list-card',
        source: '列表数据来自平台静态原型数据，导出功能在前端生成表格文件。',
        points: [
          '河流、湖泊和水库使用不同列结构，切换页签时不能复用固定列定义。',
          '正式导出应记录操作日志，并遵循当前用户的数据权限范围。',
        ],
      },
    ],
  },
  {
    routeNames: ['chief-directory'],
    title: '河湖长名录',
    items: [
      {
        id: 'chief-division',
        title: '责任区域筛选',
        selector: '.chief-page .chief-division-tree',
        source: '行政区划节点根据河湖长责任河湖所属区域聚合。',
        points: [
          '筛选结果同时影响图表、表格和详情可访问范围。',
          '河湖长与责任河湖的绑定关系正式化后应使用独立关联表。',
        ],
      },
      {
        id: 'chief-metrics',
        title: '河湖长统计图表',
        selector: '.chief-page .chief-metrics',
        source: '按级别、类型和地区的数据由河湖长原型数据计算。',
        points: [
          '图表与表格共用同一筛选结果，避免统计和列表口径不一致。',
          '正式版本需要说明兼职河湖长、离任人员和时间有效期的统计规则。',
        ],
      },
      {
        id: 'chief-table',
        title: '河湖长列表与档案',
        selector: '.chief-page .chief-card',
        source: '列表和详情弹窗均来自 src/data/platform.ts。',
        points: [
          '点击姓名打开档案，其中展示所管理河湖和联系方式。',
          '个人信息展示需按角色控制，避免在名录中暴露不必要的敏感字段。',
        ],
      },
    ],
  },
  {
    routeNames: ['river-project'],
    title: '涉河项目',
    items: [
      {
        id: 'project-division',
        title: '项目行政区划树',
        selector: '.river-project-page .project-division-tree',
        source: '项目区域来自 RiverProjectView.vue 内的静态项目台账。',
        points: [
          '行政区划筛选与项目名称、日期、批复结论筛选共同生效。',
          '正式数据需要关联许可申请、批复和建设状态三类业务主键。',
        ],
      },
      {
        id: 'project-directory',
        title: '项目台账与查询',
        selector: '.river-project-page .project-directory-card',
        source: '当前项目列表是组件内项目数组，不调用后端接口。',
        points: [
          '新增项目只写入当前页面状态，刷新后不会保留。',
          '正式接入应补充许可编号唯一性、附件归档和跨部门审批状态。',
        ],
      },
      {
        id: 'project-dialog',
        title: '项目登记与详情弹窗',
        selector: '.project-dialog.app-dialog',
        source: '弹窗字段与项目台账共用同一数据对象。',
        points: [
          '查看、登记和删除确认共用弹窗样式，标题应按模式区分。',
          '正式删除必须使用逻辑删除并记录操作人、原因和时间。',
        ],
      },
    ],
  },
  {
    routeNames: ['patrol-task'],
    title: '巡河（湖）工单',
    items: [
      {
        id: 'patrol-header',
        title: '工单调度入口',
        selector: '.patrol-page .page-head',
        source: '工单完成率和下发入口由 PatrolTaskView.vue 本地工单状态计算。',
        points: [
          '下发工单当前只更新前端状态，未与移动端进行真实同步。',
          '正式接入应明确工单编号生成规则、签收超时和撤回机制。',
        ],
      },
      {
        id: 'patrol-metrics',
        title: '状态统计卡',
        selector: '.patrol-page .status-metrics',
        source: '待执行、执行中、已完成和已逾期数量由工单数组计算。',
        points: [
          '统计卡点击后同时作为状态筛选项使用。',
          '状态变更需要服务端时间戳，不能依赖浏览器本地时间。',
        ],
      },
      {
        id: 'patrol-table',
        title: '工单列表与进度',
        selector: '.patrol-page .task-card',
        source: '工单记录来自 createInitialTasks() 的原型数据。',
        points: [
          '详情、历史和上报弹窗均围绕当前工单对象展开。',
          '正式版本需要将轨迹、照片、问题单和整改结果纳入同一工单链路。',
        ],
      },
    ],
  },
  {
    routeNames: [
      'admin-rivers',
      'admin-lakes',
      'admin-river-sections',
      'admin-lake-sections',
      'admin-reservoirs',
    ],
    title: '管理后台 · 河湖库台账',
    items: [
      {
        id: 'admin-water-toolbar',
        title: '台账查询与新增',
        selector: '.admin-page .data-list-toolbar',
        source: '查询条件和新增入口由 AdminManagementView.vue 的模块配置生成。',
        points: [
          '河流、湖泊基础档案与河段、湖片业务档案共用列表框架，但编辑弹窗使用不同字段模型。',
          '河流、湖泊基础档案参考全国河湖基本信息调查表组织字段，并保留新增、编辑入口。',
          '正式接入需为查询条件定义接口参数和行政区划数据权限。',
        ],
      },
      {
        id: 'admin-water-table',
        title: '河湖库列表',
        selector: '.admin-page .data-list-scroll',
        source: '当前 rows 是组件内 reactive 原型数据，刷新后恢复到初始样本。',
        points: [
          '列表列、筛选器和编辑类型由 moduleConfigs 决定。',
          '正式分页、排序和筛选应由接口完成，不应只处理当前页数组。',
        ],
      },
      {
        id: 'admin-water-actions',
        title: '行操作',
        selector: '.admin-page .data-list-row-actions',
        source: '编辑、管理人员和公示牌设置均执行前端页面逻辑。',
        points: [
          '管理人员弹窗展示已绑定人员，并支持添加、解除和保存。',
          '公示牌设置包含四级行政区划联动和地图点位选择。',
        ],
      },
      {
        id: 'admin-water-editor',
        title: '河湖档案编辑',
        selector: '.admin-page .admin-dialog.app-dialog',
        source: '编辑表单由当前行数据回填，保存后只更新页面内 rows。',
        points: [
          '弹窗统一样式通过 app-dialog 和 dialog-typography.css 控制。',
          '正式保存前需增加乐观锁、字段校验和操作日志。',
        ],
        images: [
          {
            src: riverManas,
            alt: '玛纳斯河河流档案示例图片',
            caption: '河湖档案中的图片资源示例',
          },
        ],
      },
    ],
  },
  {
    routeNames: adminListRoutes,
    title: '管理后台 · 系统配置',
    items: [
      {
        id: 'admin-system-list',
        title: '系统配置列表',
        selector: '.admin-page .data-list-card',
        source: '用户、角色、机构、字典、日志和菜单均使用同一套原型列表数据。',
        points: [
          '不同路由通过 route.meta.module 切换同一个 AdminManagementView。',
          '新增模块时应同步更新 moduleConfigs、rows 和路由元数据。',
        ],
      },
      {
        id: 'admin-system-toolbar',
        title: '查询与新增操作',
        selector: '.admin-page .data-list-toolbar',
        source: '筛选选项和按钮文案来自模块配置。',
        points: [
          '不可新增的模块通过 config.creatable 或 config.editable 控制。',
          '正式接入需按角色控制查看、新增、编辑和导出权限。',
        ],
      },
      {
        id: 'admin-system-dialog',
        title: '系统数据编辑弹窗',
        selector: '.admin-page .admin-dialog.app-dialog',
        source: '弹窗回填当前行的名称、编码、状态和备注字段。',
        points: [
          '保存只更新浏览器内存，不会持久化到后端。',
          '审计类日志页面应只读，不应复用可编辑模块的保存入口。',
        ],
      },
    ],
  },
  {
    routeNames: ['admin-sand-mining'],
    title: '管理后台 · 采砂管理',
    items: [
      {
        id: 'sand-mining-head',
        title: '采砂模块入口',
        selector: '.placeholder-page .placeholder-head',
        source: '当前页面为 AdminPlaceholderView.vue 的占位实现。',
        points: [
          '菜单已接入，但许可、采区和现场监管尚未建设。',
          '后续扩展应保持一级导航不变，独立补充模块页面和接口。',
        ],
      },
      {
        id: 'sand-mining-plan',
        title: '后续建设范围',
        selector: '.placeholder-page .planned-grid',
        source: 'plannedModules 数组描述三个预留业务方向。',
        points: [
          '正式需求需明确采砂许可有效期、可采区边界和年度开采量。',
          '现场监管应支持问题取证、处置闭环和跨部门协同。',
        ],
      },
    ],
  },
  {
    routeNames: ['mobile-home'],
    title: '移动端 · 首页',
    items: [
      {
        id: 'mobile-home-brief',
        title: '履职概览',
        selector: '.mobile-home-page .home-brief',
        source: '身份、责任河湖和巡河统计为移动端原型常量。',
        points: [
          '正式接入需从登录会话获取河湖长身份和权限范围。',
          '履职指标应明确统计周期和移动端、管理端的数据同步机制。',
        ],
      },
      {
        id: 'mobile-home-workspace',
        title: '移动工作区',
        selector: '.mobile-home-page .work-entry-grid',
        source: '工作入口由 MobileHomeView.vue 的 workItems 配置。',
        points: [
          '未完成入口使用“待接入”标记，不应在生产配置中误开放。',
          '新增移动业务时应同步补充路由守卫和会话鉴权。',
        ],
      },
      {
        id: 'mobile-home-duty',
        title: '履职提醒',
        selector: '.mobile-home-page .home-duty-tip',
        source: '提醒文案当前为静态示例。',
        points: [
          '正式版本应接入待办、消息和任务签收数据。',
          '点击提醒后应携带业务对象标识跳转到对应任务详情。',
        ],
      },
    ],
  },
  {
    routeNames: ['mobile-messages'],
    title: '移动端 · 消息',
    items: [
      {
        id: 'mobile-message-list',
        title: '消息列表',
        selector: '.mobile-messages-page .message-list',
        source: '消息来自 src/data/mobile.ts 中的公告和提醒原型数据。',
        points: [
          '未读状态目前保存在页面状态中。',
          '正式接入需区分系统通知、任务提醒和问题处置消息，并维护已读回执。',
        ],
      },
    ],
  },
  {
    routeNames: ['mobile-profile'],
    title: '移动端 · 我的',
    items: [
      {
        id: 'mobile-profile-user',
        title: '用户身份卡',
        selector: '.mobile-profile-page .profile-user-card',
        source: '用户信息为移动端原型静态数据。',
        points: [
          '正式版本应关联统一用户中心，并按河湖长级别展示责任范围。',
          '退出登录需清理 mobileSession 使用的 localStorage 会话键。',
        ],
      },
    ],
  },
  {
    routeNames: ['mobile-directory'],
    title: '移动端 · 河湖库名录',
    items: [
      {
        id: 'mobile-directory-toolbar',
        title: '名录搜索与类型切换',
        selector: '.mobile-directory-page .directory-toolbar',
        source: '类型数量由 src/data/platform.ts 的河湖库数据计算。',
        points: [
          '搜索同时匹配名称、编码和责任单位。',
          '正式数据量大时应改为服务端搜索和分页。',
        ],
      },
      {
        id: 'mobile-directory-list',
        title: '移动名录卡片',
        selector: '.mobile-directory-page .directory-list',
        source: '卡片内容来自移动端名录计算数据。',
        points: [
          '点击卡片打开详情面板，河流、湖泊和水库使用不同字段。',
          '正式接口需保持三类实体的公共摘要字段一致。',
        ],
      },
    ],
  },
  {
    routeNames: ['mobile-patrol'],
    title: '移动端 · 河湖巡河',
    items: [
      {
        id: 'mobile-patrol-task',
        title: '巡河任务卡',
        selector: '.mobile-patrol-page .patrol-task-card',
        source: '任务卡为移动端巡河能力的前端原型。',
        points: [
          '开始巡河按钮当前禁用，签到、拍照和上报流程尚未接入。',
          '正式接入需处理定位授权、离线缓存、轨迹上传和重复提交。',
        ],
      },
      {
        id: 'mobile-patrol-capability',
        title: '巡河流程预留',
        selector: '.mobile-patrol-page .patrol-capability-list',
        source: '能力清单对应后续移动巡查建设范围。',
        points: [
          '任务、轨迹和问题单应围绕同一巡河记录编号关联。',
          '涉及照片和位置时需明确个人信息和地理数据保护要求。',
        ],
      },
    ],
  },
  {
    routeNames: ['mobile-patrol-stats'],
    title: '移动端 · 巡河统计',
    items: [
      {
        id: 'mobile-stats-overview',
        title: '周期与总览',
        selector: '.mobile-patrol-stats-page .stats-overview',
        source: '统计周期和汇总卡片为移动端原型数据。',
        points: [
          '周期切换目前只影响前端示例状态。',
          '正式统计应明确自然日、任务周期和完成口径。',
        ],
      },
      {
        id: 'mobile-stats-chart',
        title: '巡河趋势图',
        selector: '.mobile-patrol-stats-page .stats-chart-panel',
        source: '趋势柱状图由本地统计数据绘制。',
        points: [
          '图表数据应与管理端巡河任务完成情况保持一致。',
          '数据为空和接口失败时需要独立空态与重试入口。',
        ],
      },
      {
        id: 'mobile-stats-records',
        title: '巡河记录',
        selector: '.mobile-patrol-stats-page .stats-record-panel',
        source: '记录列表为移动端巡河示例数据。',
        points: [
          '记录详情应可追溯任务、轨迹、照片和问题处置结果。',
          '正式接口需支持按时间、河湖和责任区域筛选。',
        ],
      },
    ],
  },
]
