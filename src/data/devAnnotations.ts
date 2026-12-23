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
          '新疆GIS地图，数据来源对接和管理后台的数据',
        points: [
          '当前缩放、平移和点位均为前端模拟，不依赖真实 GIS 服务。',
          '岸线功能区按临水边界线与管理范围线之间的带状区域描绘，当前以浅蓝绿色面统一展示。',
          '湖泊使用面矢量显示水域范围，并在外缘叠加河湖管理范围线。',
          '正式接入时应保留底图适配层，并统一 CGCS2000 或业务约定的坐标转换规则。',
        ],
      },
      {
        id: 'overview-right-tools',
        title: '右侧图层与专题面板',
        selector: '.overview-view .right-toolbar',
        source: '地图切换、图层控制和统计分析均为页面组件内部状态。',
        points: [
          '一、图层控制',
          '1、专题图层只控制前端显隐，不产生后台配置。',
          '2、进入后默认勾选河流图层，河流、湖泊按钮就控制外层的河流和内层的河段（片）数据，河流展示线、湖泊展示面、水库也是展示面',
          '3、勾选图层后，地图右下角同步展示当前已勾选要素的图例。',
          '4、河湖管理范围的三个图层数据，直接导出坐标数据，不做后台管理',
          '5、公示牌根据经纬度展示坐标点，点击之后可以查看公示牌的详情信息',
          '二、地图切换/统计分析',
          '1、地图切换，支持卫星地图和交通图的切换',
          '2、统计分析，根据行政区划统计河湖长的数量',
        ],
      },
      {
        id: 'overview-floating-panel',
        title: '河湖信息浮层',
        selector: '.overview-view .floating-panel',
        source: '河流、湖泊、河段、湖片数据集来源管理后台。',
        points: [
          '1、河湖名录，默认展示【河流、湖泊】的数据，支持更加行政区划和名称模糊搜索河流或者湖泊名称',
          '2、点击河流的数据后，进入河流具体信息页面，展示河流的基础信和关联的河段信息，支持查看河流的详情信息，下方河段的基础信息也可查看。如果点击的湖泊，则展示湖泊的基础信息和关联的湖片',
          '3、点击河流（湖泊）后地图中高亮显示河流/湖泊，进入详情页面，然后另一种颜色高亮区分统一河流下不同的河段（样式参考设计）',
          '4、点击进入后，展示河流河段湖泊湖片的公示牌数据',
          '5、湖泊详情基础信息展示湖泊名称、编码、名称来源、其他名称、跨界类型、所属行政区、一级流域、水系和名称备注。',
          '6、湖泊详情单独展示水文与河湖特征，包括水面面积、咸淡水属性、冰湖属性、容积、水深、经纬度及入出湖河流；湖泊详情与湖片详情分开维护。',
          '7、河流详情弹窗直接按“基础信息”和“河源河口与水文特征”两组展示，不再重复显示河流档案导航头部；基础信息包含名称、编码、行政区、流域和水系，水文特征包含河流规模、上下级关系、河源河口及补给类型。',
          '8、湖泊主详情只保留基础信息页面，不展示章节切换、湖长名录、巡河员、采砂管理人、四乱问题、遥感图斑和涉河建设项目；湖片详情仍保留原有独立页面。',
          '9、水库名录点击后进入独立水库档案二级页面，基础信息、工程调度和监测信息按水库详情展示。',
          '10、河（湖）长总览不展示“库长”统计行和汇总卡片。',
          '11、涉河建设项目状态统一为“待建设、建设中、已建设”。',
          '12、河段、湖片独立档案的基础信息仅展示名称、所属河流或湖泊、河段长度（km）或湖片面积（km²）、所在行政区划和备注。',
          '13、水库左侧详情卡展示行政区划、水库类型、所在流域、所在水系、所在河流、水库登记、水库规模、水库等别和水库功能，监测信息继续独立展示。',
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
        source: '树节点由新疆兵团的行政区划数据，复用一致',
        points: [
          '所有的行政区划树都一致',
        ],
      },
      {
        id: 'directory-statistics',
        title: '河湖库名录-统计概览',
        selector: '.directory-page .statistics-grid',
        source: '河流、湖泊与水库统计均由列表数据来',
        points: [
          '1、统计卡片与当前行政区划筛选联动。',
          '2、河流，统计河流的数据，河段就是统计具体河段的数据',
          '3、水库类型统计，分类型和性质区划，如行政区划的时候统计本级和下级的所有行政区划数据，如现在登录师级账号，则统计的是师级和下级各团的数据',
          '4、河流和湖泊名录都是需要展示两级，一级展示河流（湖泊）数据，二级展示河段（片）',
          '5、联调水库和水库监测数据从其他地方来？？？暂定',
          '6、河段和湖片的管理级别继承所属河流、湖泊，不单独维护。',
          '7、兵团级、师级、团级、连级使用四种浅色标签区分。',
          '8、名录中没有内容的单元格保持空白，不显示横线占位。',
        ],
      },
      {
        id: 'directory-table',
        title: '名录列表与导出',
        selector: '.directory-page .directory-list-card',
        source: '列表数据来自平台静态原型数据，导出功能在前端生成表格文件。',
        points: [
          '河流、湖泊和水库使用不同列结构，切换页签时不能复用固定列定义。',
          '河流主行展示该河流涉及的多个师级行政区划；展开河段展示各河段完整的师 / 团 / 连归属。',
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
        source: '行政区划节点根据河湖长的行政区划搜索',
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
          '1、按地图统计也是，展示本级及下一级的行政区划树，根据登录的账号级别',
        ],
      },
      {
        id: 'chief-table',
        title: '河湖长列表',
        selector: '.chief-page .chief-card',
        source: '数据来自管理后台',
        points: [
          '1、所管辖河段/湖片，点击可查看具体的关联的列表树',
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
        source: '待巡查、巡查中和已完成数量由工单数组计算。',
        points: [
          '统计卡点击后同时作为状态筛选项使用。',
          '状态变更需要服务端时间戳，不能依赖浏览器本地时间。',
        ],
      },
      {
        id: 'patrol-table',
        title: '工单列表与进度',
        selector: '.patrol-page .task-card',
        source: '工单记录来自 createInitialTasks() 的原型数据，并与巡河（湖）计划、Web 端和移动 App 端执行记录联动。',
        points: [
          '1、支持自主巡河（湖）和根据下发工单任务巡河两种执行方式。',
          '2、自主巡河（湖）仅允许兵团级、师级人员发起。',
          '3、下发巡河任务由兵团、师、团、连四级河湖长根据分配给自己的工单执行。',
          '4、工单数据支持 Web 端和移动 App 端执行，执行轨迹、照片、问题单和整改结果进入同一工单链路。',
          '5、工单列表中的待巡查工单，仅在当前时间达到或超过工单计划执行时间后展示。',
        ],
      },
      {
        id: 'patrol-report-dialog',
        title: '巡河工单执行弹窗',
        selector: '.self-patrol-dialog',
        source: '自主巡河和下发工单共用执行弹窗，但字段权限和业务来源分开处理。',
        points: [
          '1、弹窗不展示顶部巡河流程步骤条，也不展示巡河（湖）指标表。',
          '2、自主巡河类型固定为“自主巡河”，巡河人员和巡河对象允许选择。',
          '3、日常工单、临时工单沿用下发工单中的巡河人员和巡河对象，下拉框置灰且不可编辑。',
        ],
      },
      {
        id: 'patrol-field-issue-list',
        title: '现场问题上报与问题记录',
        selector: '.patrol-page .field-issue-section',
        source: '现场问题由 issueReportForm 写入当前巡河记录的 reportForm.issues，暂存和提交共用同一条问题数据。',
        points: [
          '1、位置信息中的经度和纬度分开录入，问题坐标由经度、纬度合并生成用于列表展示和巡河记录归档。',
          '2、问题列表展示状态，暂存问题状态为“暂存”，提交问题状态为“已提交”。',
          '3、问题列表提供“编辑、详情、删除”；编辑复用现场问题上报弹窗并保留原问题编号。',
          '4、详情弹窗集中展示问题编号、类型、状态、坐标、位置、描述及现场图片、音频、视频附件。',
        ],
      },
    ],
  },
  {
    routeNames: ['patrol-stats'],
    title: '巡河（湖）统计',
    items: [
      {
        id: 'patrol-stats-source',
        title: '统计范围与数据来源',
        selector: '.patrol-ops-page .stats-toolbar',
        source: '数据来源为巡河（湖）计划、计划工单和巡河执行工单。',
        points: [
          '1、统计周期提供本周、本月、本季度、半年、本年度五个快捷维度。',
          '2、顶部指标分为“计划执行”和“巡河成效”两个模块，均按当前统计周期计算。',
          '3、计划数按周期内存在排期任务的计划去重统计；待巡河任务统计周期内状态为“待执行”的计划工单。',
          '4、计划完成率 = 已巡河次数 / 周期内计划任务总数 × 100%。',
          '5、已巡河次数统计排期日期在周期内、状态为“已执行”的计划工单；已巡河人次统计周期内已开展的巡河工单执行人次。',
          '6、已巡河公里数汇总周期内状态为“已完成”的执行工单里程。',
        ],
      },
      {
        id: 'patrol-stats-region',
        title: '行政区巡河统计',
        selector: '.patrol-ops-page .region-analysis-panel',
        source: '巡河（湖）工单按开始巡河时间筛选后，按当前登录账号的下级行政区划汇总。',
        points: [
          '1、环形图按巡河次数展示当前账号下级行政区划数据。',
          '2、顶部时间维度调整后，环形图与柱状图同步刷新。',
          '3、点击环形图或左侧行政区划后，柱状图展示所选行政区划的更下一级数据。',
          '4、点击行政区划浮窗展示巡河次数（次）、巡河人数（人）、巡河时长（h）、巡河距离（km）。',
        ],
      },
      {
        id: 'patrol-stats-issues',
        title: '巡河问题统计',
        selector: '.patrol-ops-page .issue-stats-panel',
        source: '巡河（湖）问题列表中的全部问题。',
        points: [
          '1、问题总数按全部问题记录统计，不再使用固定示例数量。',
          '2、乱占、乱采、乱堆、乱建、其他按问题类型分别汇总总数、已处理和待处理数量。',
          '3、问题统计与行政区巡河统计同排展示，并用已处理、待处理堆叠进度条展示构成。',
          '4、已处理包含“已完成、非问题办结”；待处理包含“待确认、待河湖长复核、确认是问题、处置中”。',
        ],
      },
    ],
  },
  {
    routeNames: ['patrol-issue'],
    title: '巡河（湖）问题',
    items: [
      {
        id: 'patrol-issue-status-actions',
        title: '问题状态与操作权限',
        selector: '[data-dev-annotation="issue-status"]',
        source: '问题列表状态流转及操作权限由 PatrolOperationsView.vue 当前页面状态控制。',
        points: [
          '1、待提交问题不在列表中展示；默认列表可查看已完成问题详情，处理节点为“提交、确认是问题、问题处置、已完成”。',
          '2、待确认：列表提供“详情、处理”；点击“处理”进入问题详情，页面提供“确认是问题、确认不是问题”两个决策按钮。',
          '3、待河湖长复核：列表提供“详情、确认复核”；点击“确认复核”打开详情后仅展示一个“确认复核”按钮。',
          '4、确认是问题：仅提供“详情”。',
          '5、处置中：仅提供“详情”；后续四乱问题进入处置流程后使用该状态。',
          '6、已完成：仅提供“详情”。',
          '7、非问题办结：仅提供“详情”，由复核详情页点击“确认复核”后进入该状态。',
          '8、问题详情弹窗左侧展示问题记录与现场附件，右侧业务流程约占弹窗四分之一宽度，提交人、操作人及时间等节点信息纵向展示。',
        ],
      },
    ],
  },
  {
    routeNames: ['patrol-plan'],
    title: '巡河（湖）计划',
    items: [
      {
        id: 'patrol-plan-schedule',
        title: '任务类型、计划日期与工单生成',
        selector: '.patrol-ops-page .plan-date-range-field',
        source: '日常检查按河湖长级别自动查询责任河湖，临时检查沿用具体河湖长选择方式。',
        points: [
          '1、日常检查不选择具体河湖长，按兵团级、师级、团级、连级查询对应级别河湖长关联的责任河湖；工单数量 = 排期日期数 × 关联河湖数。',
          '2、临时检查保留具体河湖长选择方式；工单数量 = 排期日期数 × 所选河湖长数。',
          '3、点击“保存计划”后直接生成对应工单，不再需要二次下发。',
          '4、新建计划生成的工单初始状态统一为“待执行”。',
          '5、频率为每周时选择周一至周日中的一天，为每月时选择1至30号；首个排期日期按开始日期向后对齐到所选星期或日期。',
          '6、每月选择29号、30号时，遇到没有该日期的月份自动使用当月最后一天，后续月份恢复所选日期。',
        ],
      },
      {
        id: 'patrol-plan-ledger',
        title: '计划编辑、状态与工单查看',
        selector: '.patrol-ops-page .plan-list-toolbar',
        source: '巡查计划台账与计划工单共用同一个计划对象和工作单集合。',
        points: [
          '1、任务类型提供独立下拉筛选，可与计划状态和关键字组合查询。',
          '2、未生成工单的计划状态为“待执行”；“待执行”和“已完成”计划始终展示编辑、删除按钮，其余状态仅计划创建人可操作。',
          '3、编辑计划时任务类型和河湖长选择方式锁定，日常检查锁定河湖长级别，临时检查锁定具体河湖长。',
          '4、计划部分工单已执行时，编辑时间范围或频率只调整当前时间之后的工单，已执行工单及已发生工单不可改变。',
          '5、删除计划时，该计划下关联的全部工单同步删除。',
          '6、全部工单已执行时计划状态为“已完成”；生成后全部待执行时为“生效中”；部分已执行、部分待执行时为“执行中”。',
          '7、点击计划名称或工单数量可查看生成的工单列表及工单执行情况。',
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
          '河流、湖泊台账搜索仅按名称和编码匹配，湖泊搜索提示为“湖泊名称和编号”。',
          '河流管理不展示审核状态筛选，管理级别默认空白并显示浅色占位，未选择时查询全部数据。',
          '湖泊管理同样不展示审核状态筛选，管理级别继续保留全部级别选项。',
          '河流和水库管理在导出旁提供 Excel/CSV 导入入口，当前原型创建前端导入任务并提示所选文件。',
          '水库搜索仅按水库名称和登记号匹配；水库类型和审核状态默认不选，并以浅色文字显示筛选提示。',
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
          '河流流经行政区划只展示到师级，同一河流支持以顿号分隔的多个师。',
          '正式分页、排序和筛选应由接口完成，不应只处理当前页数组。',
        ],
      },
      {
        id: 'admin-water-actions',
        title: '行操作',
        selector: '.admin-page .data-list-row-actions',
        source: '编辑、删除审核、人员管理和公示牌设置均执行前端页面逻辑。',
        points: [
          '河流基础档案在编辑旁提供删除操作，删除前通过按钮下方的气泡确认框二次提醒。',
          '湖泊基础档案同样提供带二次确认的删除操作。',
          '删除只移除浏览器内存中的当前台账，并清理对应的标绘、人员绑定、公示牌及湖泊附件缓存。',
          '河段、湖片和水库的删除操作不直接移除数据，而是提交“删除申请”进入市级、省级审核流程。',
          '删除申请在省级审核通过后才移除业务数据并清理关联缓存；审核驳回时保留原数据。',
          '河段和湖片保留管理人员入口；水库管理不展示管理人员按钮。',
          '审核中的水库行不展示编辑和删除入口，避免出现不可操作的“审核中”按钮。',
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
          '河流、湖泊基础档案与河段、湖片统一采用“基本信息 > 位置标绘”两步式填报。',
          '河段编辑时锁定所属河流、河段名称和河段编码；新增河段时仍可选择所属河流并填写河段标识。',
          '河段基本信息只维护所属河流、河流编码、河段名称和编码、最高管理级别、行政区划、河段长度、备注和河段图片。',
          '湖片编辑时锁定湖片名称、湖片编号和最高管理级别；新增湖片时可填写名称和编号，最高管理级别继承所属湖泊。',
          '湖片基本信息只维护所属湖泊、湖泊编码、最高管理级别、湖片名称和编号、行政区划、湖片面积、备注和湖片图片。',
          '湖片编辑时，湖泊编码、湖片名称、湖片编号和行政区划不可填写，因此不显示必填星号；新增时仍按必填展示。',
          '水库基本信息维护名称、登记号、曾用名、行政区划、类型、所在河流流域水系、功能等级规模、经纬度、备注和图片；经纬度使用两个独立输入框，之后不再展示其他业务字段。',
          '正式保存前需增加乐观锁、字段校验和操作日志。',
          '河流、湖泊填报通过顶部步骤直接切换基本信息和位置标绘，底部不提供上一步和下一步。',
          '河流、湖泊、河段、湖片和水库编辑弹窗底部统一为“取消、暂存、保存”，不再使用上一步和下一步。',
          '点击保存直接校验并提交当前完整表单；点击暂存只保存当前填报进度。',
        ],
        images: [
          {
            src: riverManas,
            alt: '玛纳斯河河流档案示例图片',
            caption: '河湖档案中的图片资源示例',
          },
        ],
      },
      {
        id: 'admin-water-location-step',
        title: '河湖位置标绘',
        selector: '.admin-page .river-map-step',
        source: '位置点保存在 riverPlotStore / lakePlotStore，并随审核申请写入 plotPoints。',
        points: [
          '1、河流按走向依次录入至少 2 个坐标点，地图同步预览河流折线。',
          '2、湖泊通过点击地图或手动新增坐标点，至少 3 个点形成湖泊边界范围。',
          '3、坐标点支持手动修改经纬度、单点删除、撤销和清空；无效坐标不能提交。',
          '4、正式对接时应统一使用 CGCS2000 坐标，并在接口层完成坐标校验和版本控制。',
          '5、流经行政区多选只保留兵团和师两列，支持同一河流选择多个师。',
        ],
      },
    ],
  },
  {
    routeNames: ['admin-reviews'],
    title: '管理后台 · 数据审核',
    items: [
      {
        id: 'admin-review-list',
        title: '审核列表与详情弹窗',
        selector: '.review-list-card',
        source: '审核申请、状态和业务数据由 AdminManagementView.vue 的前端原型状态维护。',
        points: [
          '审核页面不展示顶部统计卡片，直接进入业务数据审核列表。',
          '列表中的“查看”使用独立详情弹窗，只展示基础信息和审核记录流程。',
          '“审核”继续使用审核处理弹窗，与查看详情弹窗分开。',
          '正式接入时，市级和省级审核节点应由后端流程引擎控制。',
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
      {
        id: 'admin-user-form-relation',
        title: '用户分类与关联角色',
        selector: '.admin-page .user-editor-form',
        source: '用户类型为单选，关联角色使用固定业务角色清单并支持多选。',
        points: [
          '用户类型仅保留河湖长用户和业务管理用户，并在首行使用无底框、横向紧凑排列的独立单选组切换。',
          '关联角色下拉选项为管理员、业务员、河湖长、巡河员、审核员、其他，支持多选。',
          '河湖长类型为必填，提供总河湖长、副总河湖长、河湖长、河长、湖长五类；职务为非必填，河湖长用户和业务管理用户均可填写。',
          '关联角色与系统角色分配分开维护，保存时仅更新 associatedRoles。',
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
        id: 'mobile-home-materials',
        title: '资料附件',
        selector: '.mobile-home-page .material-attachment-section',
        source: '资料附件来自 src/data/mobile.ts 中的 mobileMaterialAttachments 原型数据。',
        points: [
          '首页不再展示通知公告，改为展示巡查资料和业务指引附件。',
          '点击附件后通过移动端底部面板查看文件名称、类型、大小、更新时间和资料摘要。',
          '正式接入需对接文件服务，并补充预览、下载权限和访问日志。',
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
          '点击卡片打开详情面板；河段基础信息展示河段名称、所属河流、最高管理级别、行政区划、河段长度、图片和备注，湖泊与水库使用摘要字段。',
          '正式接口需保持三类实体的公共摘要字段一致。',
        ],
      },
    ],
  },
  {
    routeNames: ['mobile-patrol', 'mobile-self-patrol'],
    title: '移动端 · 河湖巡河',
    items: [
      {
        id: 'mobile-patrol-task',
        title: '巡河任务卡',
        selector: '.mobile-patrol-page .patrol-self-entry',
        source: '任务卡为移动端巡河能力的前端原型。',
        points: [
          '巡河任务页不再展示顶部宣传横幅，仅保留自主巡河入口和工单卡片。',
          '自主巡河入口使用整行主色按钮强化视觉层级，任务页标题区不展示说明小字。',
          '巡河过程中支持暂停和继续，暂停时保留已巡时长、轨迹、问题及现场附件。',
          '正式接入需处理定位授权、离线缓存、轨迹上传和重复提交。',
        ],
      },
      {
        id: 'mobile-patrol-capability',
        title: '现场附件',
        selector: '.mobile-patrol-page .patrol-live-media-card',
        source: '现场照片、语音和视频数量由当前巡河会话状态维护。',
        points: [
          '拍照、语音和视频保存后，在巡河地图下方按问题记录附件的同款卡片展示。',
          '暂停巡河后附件展示保持不变，继续巡河后可在当前会话中继续追加。',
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
        title: '全区巡河情况',
        selector: '.mobile-patrol-stats-page .stats-overview',
        source: '数据来源于巡河（湖）工单；当前页面使用五个周期的前端示例数据。',
        points: [
          '1、今日、近7天、近15天、近1个月、本年五个维度统一按工单开始巡河时间筛选，默认统计到当前时刻。',
          '2、日常工单、自主巡河（湖）按工单方式分别统计；环形图展示两类工单的数量占比。',
          '3、已开展巡河（湖）数量只统计状态为“执行中、已完成”的工单。',
          '4、参与巡河（湖）人员按工单执行人姓名去重统计，同名但不同账号需以人员编码区分。',
          '5、正式接口建议使用 GET /mobile/patrol-stats/overview，传入 period 和当前行政区划编码，并统一返回口径更新时间。',
          '6、接口无数据时四个数值显示0；请求失败时展示独立错误提示与重试入口。',
        ],
      },
      {
        id: 'mobile-stats-region',
        title: '巡河次数统计',
        selector: '.mobile-patrol-stats-page .stats-region-panel',
        source: '巡河次数按当前登录账号的行政区划范围，从本级及下级行政区划工单汇总。',
        points: [
          '1、横向条形图展示当前行政区划本级及各下级单位的巡河次数，切换顶部周期后同步刷新。',
          '2、统计范围严格受当前登录账号的数据权限控制，不能通过前端参数越权查询其他行政区划。',
          '3、点击行政区划行打开巡河记录面板，记录查询条件需同时携带行政区划编码和当前周期。',
          '4、正式接口建议拆分为 GET /mobile/patrol-stats/regions 与 GET /mobile/patrol-records，后者支持 regionCode、period、page、pageSize 参数。',
          '5、次数为0的下级单位保留展示但不可下钻；下级无数据时展示空态，接口失败时允许重新加载。',
        ],
      },
      {
        id: 'mobile-stats-problems',
        title: '问题统计',
        selector: '.mobile-patrol-stats-page .stats-problem-panel',
        source: '问题数据按当前周期内的巡河问题类型汇总，字典与移动端问题上报保持一致。',
        points: [
          '1、乱占、乱采、乱堆、乱建、其他五类分别统计问题数量，并按总问题数计算占比。',
          '2、问题类型为空或尚未确认的问题不归入五类，正式接口应单独返回未分类数量。',
          '3、问题总量等于五类数量之和，并受同一时间周期和行政区划权限约束。',
          '4、各分类颜色需与图例、文字同时表达，避免只依靠颜色区分统计类型。',
          '5、正式接口建议复用巡河统计问题聚合服务，返回总数、分类数量、占比及数据更新时间。',
        ],
      },
    ],
  },
]
