<script setup lang="ts">
import { computed, reactive, ref, watch, type Component } from 'vue'
import { useRoute } from 'vue-router'
import {
  AddIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DataBaseIcon,
  DeleteIcon,
  EarthIcon,
  ExportIcon,
  FlagIcon,
  ImageIcon,
  InstitutionIcon,
  LocationIcon,
  LoginIcon,
  MapIcon,
  MenuIcon,
  RefreshIcon,
  RollbackIcon,
  SaveIcon,
  SearchIcon,
  SystemLogIcon,
  UploadIcon,
  UserIcon,
  UsergroupIcon,
} from 'tdesign-icons-vue-next'
import { Popconfirm } from 'tdesign-vue-next'
import riverImageFallback from '@/assets/rivers/river-manas.jpg'
import satelliteImage from '@/assets/xinjiang-satellite.png'
import AdministrativeDivisionTree from '@/components/AdministrativeDivisionTree.vue'
import AdministrativeDivisionMultiSelect from '@/components/AdministrativeDivisionMultiSelect.vue'
import AdministrativeDivisionTreeSelect from '@/components/AdministrativeDivisionTreeSelect.vue'
import {
  BINGTUAN_CORPS,
  emptyAdministrativeDivisionFilter,
  formatAdministrativeDivision,
  matchesAdministrativeDivision,
  parseAdministrativeDivision,
  type AdministrativeDivision,
  type AdministrativeDivisionFilter,
} from '@/utils/administrativeDivision'

type AdminModule =
  | 'users'
  | 'roles'
  | 'organizations'
  | 'dictionaries'
  | 'login-logs'
  | 'operation-logs'
  | 'menus'
  | 'water-rivers'
  | 'water-lakes'
  | 'rivers'
  | 'lakes'
  | 'reservoirs'
  | 'reviews'

type CellKind = 'name' | 'mono' | 'status' | 'time' | 'plain'
type RowValue = string | number
type ReviewModuleKey =
  | 'water-rivers'
  | 'water-lakes'
  | 'rivers'
  | 'lakes'
  | 'reservoirs'
type ReviewAction = 'create' | 'edit' | 'delete'
type ReviewStatus =
  | '待市级审核'
  | '待省级审核'
  | '审核驳回'
  | '已完成'

interface AdminTableRow {
  id: string
  [key: string]: RowValue
}

interface AdminColumn {
  key: string
  label: string
  kind?: CellKind
  minWidth?: number
}

interface AdminFilter {
  key: string
  label: string
  options: string[]
  placeholder?: string
}

interface AdminStat {
  label: string
  value: string
  note: string
  tone: 'teal' | 'blue' | 'green' | 'amber'
}

interface AdminModuleConfig {
  title: string
  singular: string
  eyebrow: string
  description: string
  listSummary?: string
  hideListHeader?: boolean
  hideStats?: boolean
  icon: Component
  nameKey: string
  codeKey: string
  searchPlaceholder: string
  filters?: AdminFilter[]
  columns: AdminColumn[]
  stats: AdminStat[]
  rows: AdminTableRow[]
  creatable?: boolean
  editable?: boolean
}

interface RolePermissionNode {
  id: string
  label: string
  weight: number
}

interface RolePermissionGroup {
  id: string
  label: string
  children: RolePermissionNode[]
}

interface ReviewHistoryEntry {
  action: '新增申请' | '编辑申请' | '删除申请' | '审核通过' | '审核驳回'
  operator: string
  operatedAt: string
  comment: string
}

interface ReviewRequest {
  id: string
  moduleKey: ReviewModuleKey
  moduleLabel: string
  action: ReviewAction
  status: ReviewStatus
  rowId: string
  name: string
  code: string
  submitter: string
  appliedAt: string
  submittedAt: string
  reviewedAt: string
  reviewer: string
  comment: string
  history: ReviewHistoryEntry[]
  previousData: Record<string, RowValue> | null
  proposedData: Record<string, RowValue>
  plotPoints?: RiverPlotPoint[]
  images?: string[]
  lakeRiverEntries?: LakeRiverEntry[]
}

interface RiverPlotPoint {
  id: string
  x: number
  y: number
  longitude: number | string
  latitude: number | string
}

interface RiverFormState {
  name: string
  code: string
  sectionName: string
  sectionCode: string
  classification: string
  highestLevel: string
  region: string
  type: string
  waterSystem: string
  length: string
  start: string
  end: string
  crossCounty: string
  crossType: string
  department: string
  contact: string
  phone: string
  grade: string
  positionRelation: string
  gaugeCount: string
  annualRunoff: string
  drySeasonRunoff: string
  leftTributaries: string
  rightTributaries: string
  treatmentTarget: string
  currentStatus: string
  basinArea: string
  nameSource: string
  nameSourceOther: string
  intervalRiverName: string
  alias: string
  nameNote: string
  sourceAttachmentName: string
  crossBoundaryType: string
  primaryBasin: string
  plainRiverNetwork: string
  riverBank: string
  upperRiver: string
  upperRiverCode: string
  terminationType: string
  terminationTypeOther: string
  sourceType: string
  sourceTypeOther: string
  sourceLongitude: string
  sourceLatitude: string
  sourceLocation: string
  mouthLongitude: string
  mouthLatitude: string
  mouthLocation: string
  fillingUnit: string
  reviewer: string
  reviewerPhone: string
  reviewerOrg: string
  reviewDate: string
  reporter: string
  reporterPhone: string
  reporterOrg: string
  reportDate: string
  submitLeader: string
  submitDate: string
  note: string
  image: string
}

interface RiverPickerOption {
  name: string
  code: string
  waterSystem: string
  level?: string
}

interface LakeFormState {
  name: string
  code: string
  sectionName: string
  sectionCode: string
  classification: string
  region: string
  grade: string
  centerLongitude: string
  centerLatitude: string
  primaryBasin: string
  waterSystem: string
  normalLevel: string
  minimumLevel: string
  catchmentArea: string
  waterArea: string
  averageDepth: string
  maximumDepth: string
  volume: string
  treatmentTarget: string
  currentStatus: string
  crossBoundary: string
  crossBoundaryType: string
  alias: string
  nameNote: string
  nameSource: string
  nameSourceOther: string
  waterTaste: string
  iceLake: string
  iceType: string
  inflowRiverName: string
  inflowRiverCode: string
  outflowRiverName: string
  outflowRiverCode: string
  fillingUnit: string
  reviewer: string
  reviewerPhone: string
  reviewerOrg: string
  reviewDate: string
  reporter: string
  reporterPhone: string
  reporterOrg: string
  reportDate: string
  submitLeader: string
  submitDate: string
  longitudeText: string
  latitudeText: string
  note: string
  attachmentName: string
  images: string[]
}

interface LakeRiverEntry {
  id: string
  name: string
  type: string
  code: string
  longitude: string
  latitude: string
  volume: string
}

interface ReservoirFormState {
  name: string
  registrationNo: string
  region: string
  relatedRiver: string
  address: string
  builtAt: string
  scale: string
  classification: string
  crossBoundary: string
  reservoirType: string
  floodControl: string
  designFloodLevel: string
  checkFloodLevel: string
  totalCapacity: string
  floodCapacity: string
  normalLevel: string
  benefitCapacity: string
  deadLevel: string
  deadCapacity: string
  regulationMode: string
  minimumDischarge: string
  catchmentArea: string
  managementUnit: string
  supplyRange: string
  operationStatus: string
  treatmentTarget: string
  currentStatus: string
  note: string
  image: string
}

interface PersonnelBinding {
  chiefs: string[]
  patrols: string[]
}

interface PublicSignFormState {
  code: string
  name: string
  region: string
  longitude: string
  latitude: string
  managementUnit: string
  contact: string
  phone: string
  image: string
}

interface UserFormState {
  name: string
  account: string
  password: string
  userCategory: string
  associatedRoles: string[]
  level: string
  position: string
  userTypes: string[]
  phone: string
  status: string
  division: string
}

const USER_CATEGORY_OPTIONS = ['河湖长用户', '业务管理用户']
const USER_ASSOCIATED_ROLE_OPTIONS = [
  '管理员',
  '业务员',
  '河湖长',
  '巡河员',
  '审核员',
  '其他',
]
const USER_LEVEL_OPTIONS = ['兵团级', '师级', '团级', '连级']
const USER_TYPE_OPTIONS = ['总河湖长', '副总河湖长', '河长', '湖长']
const RIVER_NAME_SOURCE_OPTIONS = [
  '国家地名信息库',
  '标准地名出版物',
  '第一次全国水利普查',
  '地方志',
  '参照离河口最近乡镇或村庄名称命名',
  '参照上一级河流名称命名',
  '省级行政区简称加河流编码命名',
  '其他',
]
const RIVER_CROSS_BOUNDARY_OPTIONS = [
  '跨国并跨省',
  '跨国',
  '跨省',
  '跨地市',
  '跨县',
  '县界内',
]
const RIVER_BANK_OPTIONS = ['左岸', '右岸', '无法确定']
const RIVER_TERMINATION_OPTIONS = [
  '入海',
  '汇入湖泊',
  '消亡于沙漠',
  '汇入上一级河流',
  '流入地下',
  '流出国境',
]
const RIVER_SOURCE_TYPE_OPTIONS = [
  '冰川融水',
  '季节性积雪融水',
  '地下水',
  '湖泊沼泽汇流',
  '山区地表水',
  '冻土冻融',
  '工程汇流',
  '流入国境',
]
const LAKE_NAME_SOURCE_OPTIONS = [
  '国家地名信息库',
  '标准地名出版物',
  '第一次全国水利普查',
  '地方志',
  '参照最近乡镇或村庄命名',
  '省级简称加湖泊编码命名',
  '其他',
]
const LAKE_CROSS_BOUNDARY_OPTIONS = ['跨国', '跨省', '跨地市', '跨县', '县界内']
const LAKE_WATER_TASTE_OPTIONS = ['淡水湖', '咸水湖', '盐湖', '未知']
const LAKE_GLACIAL_OPTIONS = ['是', '否']
const LAKE_GLACIAL_TYPE_OPTIONS = ['冰碛阻塞湖', '冰川阻塞湖', '其他']
const REVIEW_STATUS_OPTIONS: ReviewStatus[] = [
  '待市级审核',
  '待省级审核',
  '审核驳回',
  '已完成',
]
const REVIEW_STATUS_FILTER_OPTIONS = ['全部状态', ...REVIEW_STATUS_OPTIONS]

const route = useRoute()

const moduleConfigs: Record<AdminModule, AdminModuleConfig> = {
  users: {
    title: '用户管理',
    singular: '用户',
    eyebrow: '系统管理 / 用户管理',
    description: '维护河湖长用户、职务级别、行政区划与账号状态。',
    icon: UserIcon,
    nameKey: 'name',
    codeKey: 'account',
    searchPlaceholder: '搜索姓名、账号、机构、职务、级别或类型...',
    filters: [
      { key: 'userCategory', label: '用户类型', options: ['全部类型', ...USER_CATEGORY_OPTIONS] },
      { key: 'status', label: '账号状态', options: ['全部状态', '启用', '锁定', '停用'] },
    ],
    columns: [
      { key: 'code', label: '用户编码', kind: 'mono', minWidth: 126 },
      { key: 'name', label: '用户姓名', kind: 'name', minWidth: 140 },
      { key: 'account', label: '登录账号', kind: 'mono', minWidth: 120 },
      { key: 'organization', label: '所属机构', minWidth: 150 },
      { key: 'userCategory', label: '用户类型', minWidth: 112 },
      { key: 'level', label: '级别', minWidth: 92 },
      { key: 'userType', label: '河湖长类型', minWidth: 132 },
      { key: 'position', label: '职务', minWidth: 150 },
      { key: 'phone', label: '手机号', minWidth: 120 },
      { key: 'status', label: '状态', kind: 'status', minWidth: 88 },
      { key: 'lastLogin', label: '最近登录', kind: 'time', minWidth: 144 },
    ],
    stats: [
      { label: '用户总数', value: '28', note: '覆盖兵团、师、团、连四级', tone: 'teal' },
      { label: '启用账号', value: '25', note: '当前可正常登录', tone: 'green' },
      { label: '锁定账号', value: '2', note: '等待管理员解锁', tone: 'amber' },
      { label: '今日登录', value: '11', note: '较昨日增加 3 次', tone: 'blue' },
    ],
    rows: [
      { id: 'u-001', code: 'BT-U-0001', name: '陈志远', account: 'chenzhiyuan', organization: '兵团河长办', role: '总河湖长', level: '兵团级', position: '兵团河湖长制办公室主任', userType: '总河湖长', division: '兵团直属', phone: '138****0001', status: '启用', associatedRoles: '管理员', lastLogin: '2026-12-09 16:38', roleBindings: '超级管理员' },
      { id: 'u-002', code: 'BT-U-0002', name: '李建军', account: 'lijianjun', organization: '第一师河长办', role: '副总河湖长', level: '师级', position: '第一师河长制办公室主任', userType: '副总河湖长', division: '兵团 / 第一师', phone: '139****2618', status: '启用', associatedRoles: '业务员', lastLogin: '2026-12-09 15:22', roleBindings: '业务管理员' },
      { id: 'u-003', code: 'BT-U-0003', name: '王海涛', account: 'wanghaitao', organization: '第二师河长办', role: '河长', level: '师级', position: '第二师河长制办公室副主任', userType: '河长', division: '兵团 / 第二师', phone: '136****7805', status: '启用', associatedRoles: '河湖长', lastLogin: '2026-12-09 14:16', roleBindings: '数据维护员' },
      { id: 'u-004', code: 'BT-U-0004', name: '张晓明', account: 'zhangxiaoming', organization: '第六师河长办', role: '河长', level: '师级', position: '第六师河湖长制数据负责人', userType: '河长', division: '兵团 / 第六师', phone: '135****4921', status: '锁定', associatedRoles: '审核员', lastLogin: '2026-12-08 18:03', roleBindings: '数据维护员' },
      { id: 'u-005', code: 'BT-U-0005', name: '周立强', account: 'zhouliqiang', organization: '第八师河长办', role: '湖长', level: '师级', position: '第八师河湖长制业务负责人', userType: '湖长', division: '兵团 / 第八师', phone: '137****6537', status: '启用', associatedRoles: '河湖长', lastLogin: '2026-12-08 17:42', roleBindings: '业务管理员' },
      { id: 'u-006', code: 'BT-U-0006', name: '赵刚', account: 'zhaogang', organization: '第二师22团', role: '河长', level: '团级', position: '第二师22团河长制工作负责人', userType: '河长', division: '兵团 / 第二师 / 22团', phone: '158****3209', status: '停用', associatedRoles: '巡河员', lastLogin: '2026-11-26 09:31', roleBindings: '基层填报员' },
      { id: 'u-007', code: 'BT-U-0007', name: '马晓燕', account: 'maxiaoyan', organization: '第十师河长办', role: '湖长', level: '连级', position: '第十师河湖长制数据维护负责人', userType: '湖长', division: '兵团 / 第十师', phone: '186****1076', status: '启用', associatedRoles: '业务员', lastLogin: '2026-12-09 11:05', roleBindings: '数据维护员' },
    ],
  },
  roles: {
    title: '角色管理',
    singular: '角色',
    eyebrow: '系统管理 / 角色管理',
    description: '配置管理角色、数据范围及菜单功能权限。',
    hideStats: true,
    icon: UsergroupIcon,
    nameKey: 'roleName',
    codeKey: 'roleCode',
    searchPlaceholder: '搜索角色名称或编码...',
    filters: [
      { key: 'status', label: '角色状态', options: ['全部状态', '启用', '停用'] },
    ],
    columns: [
      { key: 'roleName', label: '角色名称', kind: 'name', minWidth: 150 },
      { key: 'roleCode', label: '角色编码', kind: 'mono', minWidth: 145 },
      { key: 'dataScope', label: '数据范围', minWidth: 160 },
      { key: 'userCount', label: '关联用户', minWidth: 100 },
      { key: 'permissionCount', label: '权限项', minWidth: 100 },
      { key: 'status', label: '状态', kind: 'status', minWidth: 88 },
      { key: 'updateTime', label: '更新时间', kind: 'time', minWidth: 144 },
    ],
    stats: [
      { label: '角色总数', value: '6', note: '覆盖平台全部业务角色', tone: 'teal' },
      { label: '启用角色', value: '5', note: '当前参与权限分配', tone: 'green' },
      { label: '权限项', value: '48', note: '菜单与按钮权限合计', tone: 'blue' },
      { label: '待复核角色', value: '1', note: '基层填报员权限调整', tone: 'amber' },
    ],
    rows: [
      { id: 'r-001', roleName: '超级管理员', roleCode: 'SUPER_ADMIN', dataScope: '全部数据', remark: '拥有系统全部功能及数据访问权限', userCount: 1, permissionCount: 48, status: '启用', updateTime: '2026-12-08 10:20' },
      { id: 'r-002', roleName: '业务管理员', roleCode: 'BUSINESS_ADMIN', dataScope: '本师及下属团连', remark: '负责本师及下属团连业务管理', userCount: 6, permissionCount: 36, status: '启用', updateTime: '2026-12-06 16:45' },
      { id: 'r-003', roleName: '数据维护员', roleCode: 'DATA_EDITOR', dataScope: '授权行政区划', remark: '维护授权行政区划内业务数据', userCount: 12, permissionCount: 24, status: '启用', updateTime: '2026-12-05 09:12' },
      { id: 'r-004', roleName: '基层填报员', roleCode: 'BASE_REPORTER', dataScope: '本人所属团连', remark: '填报本人所属团连业务数据', userCount: 8, permissionCount: 13, status: '启用', updateTime: '2026-12-03 15:36' },
      { id: 'r-005', roleName: '只读审计员', roleCode: 'READONLY_AUDITOR', dataScope: '全部数据', remark: '只读查询，用于审计和监督检查', userCount: 2, permissionCount: 9, status: '启用', updateTime: '2026-11-29 11:08' },
      { id: 'r-006', roleName: '临时协作员', roleCode: 'TEMP_COOPERATOR', dataScope: '指定河湖', remark: '临时协作用户，仅访问指定河湖', userCount: 0, permissionCount: 5, status: '停用', updateTime: '2026-11-21 14:50' },
    ],
  },
  organizations: {
    title: '机构管理',
    singular: '机构',
    eyebrow: '系统管理 / 机构管理',
    description: '维护兵团、师、团、连四级组织架构和机构负责人。',
    icon: InstitutionIcon,
    nameKey: 'name',
    codeKey: 'code',
    searchPlaceholder: '搜索机构名称、编码或负责人...',
    filters: [
      { key: 'type', label: '机构层级', options: ['全部层级', '兵团级', '师级', '团级', '连级'] },
    ],
    columns: [
      { key: 'name', label: '机构名称', kind: 'name', minWidth: 180 },
      { key: 'code', label: '机构编码', kind: 'mono', minWidth: 138 },
      { key: 'type', label: '机构层级', minWidth: 100 },
      { key: 'parent', label: '上级机构', minWidth: 150 },
      { key: 'leader', label: '负责人', minWidth: 100 },
      { key: 'userCount', label: '用户数', minWidth: 86 },
      { key: 'status', label: '状态', kind: 'status', minWidth: 88 },
    ],
    stats: [
      { label: '机构总数', value: '36', note: '四级组织架构完整', tone: 'teal' },
      { label: '师级机构', value: '14', note: '覆盖新疆生产建设兵团', tone: 'blue' },
      { label: '团级机构', value: '18', note: '当前启用管理范围', tone: 'green' },
      { label: '待完善机构', value: '3', note: '负责人信息待补充', tone: 'amber' },
    ],
    rows: [
      { id: 'o-001', name: '兵团河湖长制办公室', code: 'BT-HZB', type: '兵团级', parent: '—', leader: '陈志远', userCount: 6, status: '启用' },
      { id: 'o-002', name: '第一师河长制办公室', code: 'BT-01-HZB', type: '师级', parent: '兵团河湖长制办公室', leader: '李建军', userCount: 4, status: '启用' },
      { id: 'o-003', name: '第二师河长制办公室', code: 'BT-02-HZB', type: '师级', parent: '兵团河湖长制办公室', leader: '王海涛', userCount: 5, status: '启用' },
      { id: 'o-004', name: '第六师河长制办公室', code: 'BT-06-HZB', type: '师级', parent: '兵团河湖长制办公室', leader: '张晓明', userCount: 3, status: '启用' },
      { id: 'o-005', name: '第八师河长制办公室', code: 'BT-08-HZB', type: '师级', parent: '兵团河湖长制办公室', leader: '周立强', userCount: 4, status: '启用' },
      { id: 'o-006', name: '第一师12团河长办', code: 'BT-01-12T-HZB', type: '团级', parent: '第一师河长制办公室', leader: '赵刚', userCount: 2, status: '启用' },
    ],
  },
  dictionaries: {
    title: '字典管理',
    singular: '字典',
    eyebrow: '系统管理 / 字典管理',
    description: '统一维护行政区划、河湖类型、管理级别等基础字典。',
    icon: BookOpenIcon,
    nameKey: 'dictName',
    codeKey: 'dictCode',
    searchPlaceholder: '搜索字典名称或编码...',
    filters: [
      { key: 'status', label: '字典状态', options: ['全部状态', '正常', '停用'] },
    ],
    columns: [
      { key: 'dictName', label: '字典名称', kind: 'name', minWidth: 170 },
      { key: 'dictCode', label: '字典编码', kind: 'mono', minWidth: 170 },
      { key: 'itemCount', label: '字典项', minWidth: 90 },
      { key: 'description', label: '说明', minWidth: 230 },
      { key: 'status', label: '状态', kind: 'status', minWidth: 88 },
      { key: 'updateTime', label: '更新时间', kind: 'time', minWidth: 144 },
    ],
    stats: [
      { label: '字典类型', value: '12', note: '业务基础字典分类', tone: 'teal' },
      { label: '字典项', value: '168', note: '当前有效数据项', tone: 'blue' },
      { label: '正常字典', value: '11', note: '可直接用于业务表单', tone: 'green' },
      { label: '维护提醒', value: '1', note: '行政区划待年度更新', tone: 'amber' },
    ],
    rows: [
      { id: 'd-001', dictName: '行政区划层级', dictCode: 'division_level', itemCount: 4, description: '兵团、师、团、连四级行政区划', status: '正常', updateTime: '2026-12-08 09:30' },
      { id: 'd-002', dictName: '河湖库类型', dictCode: 'water_type', itemCount: 3, description: '河流、湖泊、水库业务分类', status: '正常', updateTime: '2026-12-07 14:20' },
      { id: 'd-003', dictName: '管理级别', dictCode: 'management_level', itemCount: 4, description: '兵团级、师级、团级、连级', status: '正常', updateTime: '2026-12-05 11:46' },
      { id: 'd-004', dictName: '水库类型', dictCode: 'reservoir_type', itemCount: 2, description: '山区水库、平原水库', status: '正常', updateTime: '2026-12-04 16:12' },
      { id: 'd-005', dictName: '任务状态', dictCode: 'task_status', itemCount: 5, description: '巡河巡湖任务流转状态', status: '正常', updateTime: '2026-12-02 10:05' },
      { id: 'd-006', dictName: '历史问题类型', dictCode: 'legacy_issue_type', itemCount: 8, description: '旧版业务问题分类，保留查询', status: '停用', updateTime: '2026-10-18 08:32' },
    ],
  },
  'login-logs': {
    title: '登录日志',
    singular: '登录记录',
    eyebrow: '系统管理 / 日志管理 / 登录日志',
    description: '记录平台账号登录时间、来源地址、终端和验证结果。',
    icon: LoginIcon,
    nameKey: 'userName',
    codeKey: 'ip',
    searchPlaceholder: '搜索账号、姓名、IP 或终端...',
    filters: [
      { key: 'result', label: '登录结果', options: ['全部结果', '成功', '失败'] },
    ],
    columns: [
      { key: 'loginTime', label: '登录时间', kind: 'time', minWidth: 154 },
      { key: 'account', label: '登录账号', kind: 'mono', minWidth: 130 },
      { key: 'userName', label: '用户姓名', kind: 'name', minWidth: 120 },
      { key: 'ip', label: 'IP 地址', kind: 'mono', minWidth: 132 },
      { key: 'terminal', label: '登录终端', minWidth: 130 },
      { key: 'location', label: '登录地点', minWidth: 120 },
      { key: 'result', label: '结果', kind: 'status', minWidth: 88 },
    ],
    stats: [
      { label: '今日登录', value: '11', note: '成功登录 10 次', tone: 'teal' },
      { label: '本周登录', value: '76', note: '日均 10.8 次', tone: 'blue' },
      { label: '登录成功率', value: '96.8%', note: '较上周提升 1.2%', tone: 'green' },
      { label: '异常尝试', value: '3', note: '均为密码校验失败', tone: 'amber' },
    ],
    rows: [
      { id: 'll-001', loginTime: '2026-12-09 16:38:12', account: 'chenzhiyuan', userName: '陈志远', ip: '10.12.8.16', terminal: 'Chrome / Windows', location: '乌鲁木齐市', result: '成功' },
      { id: 'll-002', loginTime: '2026-12-09 15:22:46', account: 'lijianjun', userName: '李建军', ip: '10.22.4.31', terminal: 'Edge / Windows', location: '阿拉尔市', result: '成功' },
      { id: 'll-003', loginTime: '2026-12-09 14:16:08', account: 'wanghaitao', userName: '王海涛', ip: '10.31.9.27', terminal: 'Chrome / Windows', location: '铁门关市', result: '成功' },
      { id: 'll-004', loginTime: '2026-12-09 13:58:51', account: 'zhaogang', userName: '赵刚', ip: '10.31.9.84', terminal: 'Chrome / Windows', location: '铁门关市', result: '失败' },
      { id: 'll-005', loginTime: '2026-12-09 11:05:34', account: 'maxiaoyan', userName: '马晓燕', ip: '10.46.2.19', terminal: 'Edge / Windows', location: '北屯市', result: '成功' },
      { id: 'll-006', loginTime: '2026-12-09 09:12:20', account: 'zhangxiaoming', userName: '张晓明', ip: '10.28.7.62', terminal: '手机浏览器', location: '五家渠市', result: '失败' },
      { id: 'll-007', loginTime: '2026-12-09 08:48:03', account: 'chenzhiyuan', userName: '陈志远', ip: '10.12.8.16', terminal: 'Chrome / Windows', location: '乌鲁木齐市', result: '成功' },
    ],
    editable: false,
  },
  'operation-logs': {
    title: '操作日志',
    singular: '操作记录',
    eyebrow: '系统管理 / 日志管理 / 操作日志',
    description: '追踪数据维护、权限调整、任务下发等关键业务操作。',
    icon: SystemLogIcon,
    nameKey: 'operator',
    codeKey: 'ip',
    searchPlaceholder: '搜索操作人、模块、对象或内容...',
    filters: [
      { key: 'module', label: '业务模块', options: ['全部模块', '用户管理', '基础信息', '巡河巡湖', '系统设置'] },
    ],
    columns: [
      { key: 'operTime', label: '操作时间', kind: 'time', minWidth: 154 },
      { key: 'operator', label: '操作人', kind: 'name', minWidth: 116 },
      { key: 'module', label: '业务模块', minWidth: 104 },
      { key: 'action', label: '操作类型', minWidth: 100 },
      { key: 'target', label: '操作对象', minWidth: 190 },
      { key: 'ip', label: 'IP 地址', kind: 'mono', minWidth: 132 },
      { key: 'result', label: '结果', kind: 'status', minWidth: 88 },
    ],
    stats: [
      { label: '今日操作', value: '38', note: '覆盖 4 个业务模块', tone: 'teal' },
      { label: '数据维护', value: '21', note: '河湖库信息更新为主', tone: 'blue' },
      { label: '执行成功', value: '37', note: '成功率 97.4%', tone: 'green' },
      { label: '失败操作', value: '1', note: '权限校验未通过', tone: 'amber' },
    ],
    rows: [
      { id: 'ol-001', operTime: '2026-12-09 16:40:08', operator: '陈志远', module: '用户管理', action: '编辑', target: '用户：马晓燕', ip: '10.12.8.16', result: '成功' },
      { id: 'ol-002', operTime: '2026-12-09 16:31:44', operator: '李建军', module: '巡河巡湖', action: '下发', target: '任务：塔里木河阿拉尔段日常巡河', ip: '10.22.4.31', result: '成功' },
      { id: 'ol-003', operTime: '2026-12-09 15:56:20', operator: '王海涛', module: '基础信息', action: '更新', target: '湖泊：博斯腾湖监测信息', ip: '10.31.9.27', result: '成功' },
      { id: 'ol-004', operTime: '2026-12-09 15:18:32', operator: '周立强', module: '基础信息', action: '更新', target: '河流：玛纳斯河河段信息', ip: '10.34.6.11', result: '成功' },
      { id: 'ol-005', operTime: '2026-12-09 14:42:17', operator: '张晓明', module: '系统设置', action: '授权', target: '角色：数据维护员', ip: '10.28.7.62', result: '失败' },
      { id: 'ol-006', operTime: '2026-12-09 13:36:50', operator: '陈志远', module: '系统设置', action: '新增', target: '用户：马晓燕', ip: '10.12.8.16', result: '成功' },
      { id: 'ol-007', operTime: '2026-12-09 11:12:09', operator: '李建军', module: '巡河巡湖', action: '编辑', target: '任务：恰拉水库冬季巡查', ip: '10.22.4.31', result: '成功' },
    ],
    editable: false,
  },
  menus: {
    title: '菜单管理',
    singular: '菜单',
    eyebrow: '系统管理 / 菜单管理',
    description: '维护后台菜单层级、路由地址、权限标识与显示顺序。',
    icon: MenuIcon,
    nameKey: 'menuName',
    codeKey: 'path',
    searchPlaceholder: '搜索菜单名称、路由或权限标识...',
    filters: [
      { key: 'type', label: '菜单类型', options: ['全部类型', '目录', '菜单', '按钮'] },
    ],
    columns: [
      { key: 'menuName', label: '菜单名称', kind: 'name', minWidth: 170 },
      { key: 'type', label: '类型', minWidth: 90 },
      { key: 'path', label: '路由地址', kind: 'mono', minWidth: 190 },
      { key: 'permission', label: '权限标识', kind: 'mono', minWidth: 170 },
      { key: 'sort', label: '排序', minWidth: 76 },
      { key: 'status', label: '状态', kind: 'status', minWidth: 88 },
      { key: 'updateTime', label: '更新时间', kind: 'time', minWidth: 144 },
    ],
    stats: [
      { label: '菜单节点', value: '34', note: '目录、菜单、按钮合计', tone: 'teal' },
      { label: '一级目录', value: '4', note: '系统、基础、采砂、数据监控', tone: 'blue' },
      { label: '页面菜单', value: '14', note: '当前可访问业务页面', tone: 'green' },
      { label: '禁用节点', value: '2', note: '预留功能暂不展示', tone: 'amber' },
    ],
    rows: [
      { id: 'm-001', menuName: '系统管理', type: '目录', path: '/admin/system', permission: 'system', sort: 1, status: '启用', updateTime: '2026-12-08 10:20' },
      { id: 'm-002', menuName: '用户管理', type: '菜单', path: '/admin/system/users', permission: 'system:user:list', sort: 1, status: '启用', updateTime: '2026-12-08 10:22' },
      { id: 'm-003', menuName: '角色管理', type: '菜单', path: '/admin/system/roles', permission: 'system:role:list', sort: 2, status: '启用', updateTime: '2026-12-08 10:24' },
      { id: 'm-004', menuName: '日志管理', type: '目录', path: '/admin/system/logs', permission: 'system:log', sort: 5, status: '启用', updateTime: '2026-12-08 10:30' },
      { id: 'm-005', menuName: '登录日志', type: '菜单', path: '/admin/system/login-logs', permission: 'system:login-log:list', sort: 5, status: '启用', updateTime: '2026-12-08 10:32' },
      { id: 'm-006', menuName: '采砂管理', type: '菜单', path: '/admin/sand-mining', permission: 'sand:mining', sort: 3, status: '启用', updateTime: '2026-12-09 09:18' },
      { id: 'm-007', menuName: '数据监控', type: '目录', path: '/admin/data-monitor', permission: 'monitor', sort: 4, status: '启用', updateTime: '2026-12-15 16:40' },
      { id: 'm-008', menuName: '监控数据', type: '菜单', path: '/admin/data-monitor/data', permission: 'monitor:data:list', sort: 1, status: '启用', updateTime: '2026-12-15 16:40' },
      { id: 'm-009', menuName: '站点数据', type: '菜单', path: '/admin/data-monitor/stations', permission: 'monitor:station:list', sort: 2, status: '启用', updateTime: '2026-12-15 16:40' },
    ],
  },
  'water-rivers': {
    title: '河流管理',
    singular: '河流',
    eyebrow: '基础信息 / 河流管理',
    description: '参考河流基本信息调查表，维护河流名称编码、水系、长度、流域面积和管理属性。',
    icon: MapIcon,
    nameKey: 'name',
    codeKey: 'code',
    searchPlaceholder: '搜索河流名称或编码',
    listSummary: '河流 35 条 · 已建立基础档案 6 条',
    hideListHeader: true,
    filters: [
      {
        key: 'level',
        label: '管理级别',
        placeholder: '管理级别',
        options: ['兵团级', '师级', '团级', '连级'],
      },
    ],
    columns: [
      { key: 'name', label: '河流名称', kind: 'name', minWidth: 150 },
      { key: 'code', label: '河流编码', kind: 'mono', minWidth: 150 },
      { key: 'relatedCount', label: '关联河段', minWidth: 92 },
      { key: 'waterSystem', label: '所在水系', minWidth: 145 },
      { key: 'length', label: '河流长度', minWidth: 105 },
      { key: 'basinArea', label: '流域面积', minWidth: 115 },
      { key: 'division', label: '流经行政区划', minWidth: 180 },
      { key: 'level', label: '管理级别', kind: 'status', minWidth: 100 },
    ],
    stats: [
      { label: '河流总数', value: '35', note: '已建立 6 条基础档案', tone: 'teal' },
      { label: '已确认编码', value: '35', note: '河流编码完成率 100%', tone: 'blue' },
      { label: '重点河流', value: '9', note: '纳入兵团重点管理', tone: 'green' },
      { label: '待补充档案', value: '4', note: '河源、河口坐标待复核', tone: 'amber' },
    ],
    rows: [
      { id: 'wr-001', name: '玛纳斯河', code: 'BT-RV-659001', sectionName: '', sectionCode: '', waterSystem: '玛纳斯河水系', length: '504.0 km', basinArea: '5,156 km²', division: '第八师、第六师', level: '兵团级', grade: '干流', chief: '陈志远', start: '天山北麓依连哈比尔尕山', end: '玛纳斯湖', sourceLongitude: '86.0180', sourceLatitude: '43.6540', mouthLongitude: '86.1210', mouthLatitude: '45.8290', crossCounty: '跨县', crossType: '上下游', department: '第八师河长办', contact: '陈志远', phone: '138****0001', gaugeCount: '4', annualRunoff: '13.2 亿 m³', drySeasonRunoff: '18.5 m³/s', leftTributaries: '7', rightTributaries: '5', treatmentTarget: '河畅、水清、岸绿、景美', currentStatus: '河流承担灌区输水、生态补水和岸线保护功能。', note: '' },
      { id: 'wr-002', name: '塔里木河干流', code: 'BT-RV-659002', sectionName: '', sectionCode: '', waterSystem: '塔里木河水系', length: '1,321.0 km', basinArea: '1,020,000 km²', division: '第一师、第二师、第三师', level: '兵团级', grade: '干流', chief: '李建军', start: '肖夹克', end: '台特玛湖', sourceLongitude: '80.5948', sourceLatitude: '40.4357', mouthLongitude: '88.3864', mouthLatitude: '39.2895', crossCounty: '跨县', crossType: '上下游', department: '第一师河长办', contact: '李建军', phone: '139****2618', gaugeCount: '7', annualRunoff: '398.0 亿 m³', drySeasonRunoff: '42.0 m³/s', leftTributaries: '12', rightTributaries: '18', treatmentTarget: '保障生态输水，稳定下游河道', currentStatus: '河流承担塔里木河流域生态输水和灌区输配水功能。', note: '' },
      { id: 'wr-003', name: '孔雀河', code: 'BT-RV-659003', sectionName: '', sectionCode: '', waterSystem: '孔雀河水系', length: '785.0 km', basinArea: '42,800 km²', division: '第二师、第一师', level: '师级', grade: '一级河流', chief: '王海涛', start: '博斯腾湖', end: '罗布泊', sourceLongitude: '87.0340', sourceLatitude: '41.9540', mouthLongitude: '90.0790', mouthLatitude: '40.1720', crossCounty: '跨县', crossType: '上下游', department: '第二师河长办', contact: '王海涛', phone: '136****7805', gaugeCount: '5', annualRunoff: '11.6 亿 m³', drySeasonRunoff: '15.8 m³/s', leftTributaries: '3', rightTributaries: '4', treatmentTarget: '河湖连通、生态稳定', currentStatus: '河流是博斯腾湖出流通道和区域生态输水通道。', note: '' },
      { id: 'wr-004', name: '乌伦古河', code: 'BT-RV-659004', sectionName: '', sectionCode: '', waterSystem: '乌伦古河水系', length: '573.0 km', basinArea: '33,800 km²', division: '第十师、第六师', level: '师级', grade: '一级河流', chief: '赵刚', start: '阿尔泰山南坡', end: '乌伦古湖', sourceLongitude: '89.2210', sourceLatitude: '46.9930', mouthLongitude: '87.2418', mouthLatitude: '47.3156', crossCounty: '跨县', crossType: '左右岸', department: '第十师河长办', contact: '赵刚', phone: '158****3209', gaugeCount: '3', annualRunoff: '7.8 亿 m³', drySeasonRunoff: '9.6 m³/s', leftTributaries: '9', rightTributaries: '6', treatmentTarget: '稳定入湖水量，维护湖滨生态', currentStatus: '河流承担阿勒泰地区农业供水及乌伦古湖生态补水功能。', note: '' },
      { id: 'wr-005', name: '金沟河', code: 'BT-RV-659005', sectionName: '', sectionCode: '', waterSystem: '玛纳斯河水系', length: '155.0 km', basinArea: '2,780 km²', division: '第八师、第六师', level: '团级', grade: '二级河流', chief: '周立强', start: '依连哈比尔尕山', end: '玛纳斯河', sourceLongitude: '85.6080', sourceLatitude: '43.9270', mouthLongitude: '85.9640', mouthLatitude: '44.5120', crossCounty: '跨县', crossType: '上下游', department: '第八师河长办', contact: '周立强', phone: '137****6537', gaugeCount: '2', annualRunoff: '3.6 亿 m³', drySeasonRunoff: '5.1 m³/s', leftTributaries: '4', rightTributaries: '2', treatmentTarget: '完善灌区退水治理', currentStatus: '河流以灌区输水和季节性补水为主。', note: '' },
      { id: 'wr-006', name: '团结排碱沟', code: 'BT-RV-659021', sectionName: '', sectionCode: '', waterSystem: '塔里木河水系', length: '48.0 km', basinArea: '620 km²', division: '第二师、第一师', level: '连级', grade: '平原区、区间河流', chief: '赵刚', start: '22团灌区', end: '塔里木河', sourceLongitude: '86.3720', sourceLatitude: '41.7020', mouthLongitude: '86.6130', mouthLatitude: '41.4550', crossCounty: '不跨界', crossType: '上下游', department: '第二师22团', contact: '赵刚', phone: '158****3209', gaugeCount: '1', annualRunoff: '0.8 亿 m³', drySeasonRunoff: '1.0 m³/s', leftTributaries: '0', rightTributaries: '0', treatmentTarget: '排水畅通、水质稳定', currentStatus: '沟道主要承担灌区排水和排碱功能。', note: '' },
    ],
  },
  'water-lakes': {
    title: '湖泊管理',
    singular: '湖泊',
    eyebrow: '基础信息 / 湖泊管理',
    description: '参考湖泊基本信息调查表，维护湖泊名称编码、水面面积、水文特征和出入湖河流。',
    icon: EarthIcon,
    nameKey: 'name',
    codeKey: 'code',
    searchPlaceholder: '搜索湖泊名称和编号',
    listSummary: '湖泊 5 个 · 已建立基础档案 5 条',
    hideListHeader: true,
    filters: [
      { key: 'level', label: '管理级别', options: ['全部级别', '兵团级', '师级', '团级', '连级'] },
    ],
    columns: [
      { key: 'name', label: '湖泊名称', kind: 'name', minWidth: 150 },
      { key: 'code', label: '湖泊编码', kind: 'mono', minWidth: 145 },
      { key: 'relatedCount', label: '关联湖片', minWidth: 92 },
      { key: 'waterSystem', label: '所在水系', minWidth: 145 },
      { key: 'area', label: '常年水面面积', minWidth: 125 },
      { key: 'division', label: '行政区划', minWidth: 180 },
      { key: 'level', label: '管理级别', kind: 'status', minWidth: 100 },
    ],
    stats: [
      { label: '湖泊总数', value: '5', note: '全部建立基础档案', tone: 'teal' },
      { label: '湖泊面积', value: '2,821 km²', note: '常年水面面积合计', tone: 'blue' },
      { label: '淡水湖', value: '4', note: '博斯腾湖为主要淡水湖', tone: 'green' },
      { label: '待补充档案', value: '1', note: '冰情与湖容积待复核', tone: 'amber' },
    ],
    rows: [
      { id: 'wl-001', name: '博斯腾湖', code: 'BT-LK-659101', sectionName: '博斯腾湖主湖片', area: '988 km²', chief: '陈志远', division: '第二师 / 27团 / 1连', level: '兵团级', grade: '大型', waterSystem: '开都河水系', normalLevel: '1047.5', minimumLevel: '1045', catchmentArea: '2020', waterArea: '988', averageDepth: '9', maximumDepth: '17', volume: '1000000', treatmentTarget: '湖面无漂浮物、岸线无违建、水质稳定达标', currentStatus: '湖泊水面开阔，承担开都河尾闾调蓄和区域生态补水功能。', crossBoundary: '否', crossBoundaryType: '县界内', alias: '巴格拉什湖', nameSource: '标准地名出版物', waterTaste: '淡水湖', iceLake: '是', iceType: '季节性结冰', fillingUnit: '第二师河长办', reviewer: '李建军', reviewerPhone: '139****2618' },
      { id: 'wl-002', name: '乌伦古湖', code: 'BT-LK-659102', sectionName: '乌伦古湖主湖片', area: '827 km²', chief: '李建军', division: '第十师 / 188团 / 1连', level: '师级', grade: '大型', waterSystem: '乌伦古河水系', normalLevel: '482.8', minimumLevel: '479.6', catchmentArea: '2200', waterArea: '827', averageDepth: '8', maximumDepth: '14', volume: '760000', treatmentTarget: '稳定入湖水量，维护湖滨湿地和岸线生态功能', currentStatus: '湖泊与乌伦古河连通，是阿勒泰地区重要生态湖泊。', crossBoundary: '否', crossBoundaryType: '县界内', alias: '福海', nameSource: '标准地名出版物', waterTaste: '淡水湖', iceLake: '是', iceType: '季节性结冰', fillingUnit: '第十师河长办', reviewer: '赵刚', reviewerPhone: '158****3209' },
      { id: 'wl-003', name: '台特玛湖', code: 'BT-LK-659103', sectionName: '台特玛湖主湖片', area: '320 km²', chief: '王海涛', division: '第二师 / 36团 / 2连', level: '师级', grade: '中型', waterSystem: '塔里木河水系', normalLevel: '809', minimumLevel: '806', catchmentArea: '720', waterArea: '320', averageDepth: '4', maximumDepth: '8', volume: '128000', treatmentTarget: '保障生态输水，遏制湖区萎缩和岸线退化', currentStatus: '湖泊来水主要依赖塔里木河下游生态输水。', crossBoundary: '否', crossBoundaryType: '县界内', alias: '台特马湖', nameSource: '水利普查成果', waterTaste: '咸水湖', iceLake: '否', iceType: '不结冰', fillingUnit: '第二师河长办', reviewer: '王海涛', reviewerPhone: '136****7805' },
      { id: 'wl-004', name: '艾比湖', code: 'BT-LK-659104', sectionName: '艾比湖主湖片', area: '650 km²', chief: '张晓明', division: '第五师 / 90团 / 1连', level: '兵团级', grade: '大型', waterSystem: '艾比湖水系', normalLevel: '195', minimumLevel: '192', catchmentArea: '50600', waterArea: '650', averageDepth: '3', maximumDepth: '7', volume: '195000', treatmentTarget: '控制入湖盐分，恢复湖滨植被和湿地生态', currentStatus: '湖泊位于艾比湖流域尾闾，生态敏感性强。', crossBoundary: '是', crossBoundaryType: '师界跨', alias: '艾比淖尔', nameSource: '标准地名出版物', waterTaste: '咸水湖', iceLake: '是', iceType: '季节性结冰', fillingUnit: '第五师河长办', reviewer: '张晓明', reviewerPhone: '135****4921' },
      { id: 'wl-005', name: '青格达湖', code: 'BT-LK-659105', sectionName: '青格达湖主湖片', area: '36 km²', chief: '周立强', division: '第六师 / 101团 / 1连', level: '师级', grade: '中型', waterSystem: '乌鲁木齐河水系', normalLevel: '527', minimumLevel: '525', catchmentArea: '260', waterArea: '36', averageDepth: '5', maximumDepth: '9', volume: '18000', treatmentTarget: '保持湖面清洁，完善环湖岸线巡查和生态修复', currentStatus: '湖泊靠近城市近郊，承担景观、生态和调蓄功能。', crossBoundary: '否', crossBoundaryType: '县界内', alias: '猛进水库', nameSource: '地方志资料', waterTaste: '淡水湖', iceLake: '是', iceType: '季节性结冰', fillingUnit: '第六师河长办', reviewer: '周立强', reviewerPhone: '137****6537' },
    ],
  },
  rivers: {
    title: '河段管理',
    singular: '河段',
    eyebrow: '基础信息 / 河段管理',
    description: '维护河段划分、河段编码、管理级别、河湖长与公示牌设置信息。',
    icon: MapIcon,
    nameKey: 'sectionName',
    codeKey: 'sectionCode',
    searchPlaceholder: '搜索河段、所属河流、编码、河长或行政区划...',
    listSummary: '河段 996 段 · 河流 35 条',
    filters: [
      { key: 'level', label: '管理级别', options: ['全部级别', '兵团级', '师级', '团级', '连级'] },
      { key: 'reviewStatus', label: '审核状态', options: REVIEW_STATUS_FILTER_OPTIONS },
    ],
    columns: [
      { key: 'sectionName', label: '河段名称', kind: 'name', minWidth: 190 },
      { key: 'sectionCode', label: '河段编码', kind: 'mono', minWidth: 160 },
      { key: 'name', label: '所属河流', minWidth: 145 },
      { key: 'code', label: '河流编码', kind: 'mono', minWidth: 150 },
      { key: 'length', label: '河段长度', minWidth: 105 },
      { key: 'chief', label: '河湖长', minWidth: 110 },
      { key: 'division', label: '行政区划', minWidth: 170 },
      { key: 'level', label: '管理级别', kind: 'status', minWidth: 100 },
      { key: 'reviewStatus', label: '状态', kind: 'status', minWidth: 108 },
    ],
    stats: [
      { label: '河段总数', value: '996', note: '覆盖 35 条河流', tone: 'teal' },
      { label: '师级河段', value: '51', note: '覆盖 4 条重点河流', tone: 'blue' },
      { label: '已绑定责任体系', value: '992', note: '覆盖率 99.6%', tone: 'green' },
      { label: '待核实档案', value: '4', note: '河段编码或图片待补充', tone: 'amber' },
    ],
    rows: [
      { id: 'rv-001', name: '玛纳斯河', code: 'BT-RV-659001', sectionName: '玛纳斯河（红山嘴段）', sectionCode: 'BT-RS-659001-00', length: '54.2 km', chief: '陈志远', division: '第八师 / 143团 / 3连', level: '兵团级' },
      { id: 'rv-002', name: '塔里木河干流', code: 'BT-RV-659002', sectionName: '塔里木河干流（上游段）', sectionCode: 'BT-RS-659002-02', length: '63.8 km', chief: '李建军', division: '第一师 / 12团 / 8连', level: '师级' },
      { id: 'rv-003', name: '孔雀河', code: 'BT-RV-659003', sectionName: '孔雀河（铁门关段）', sectionCode: 'BT-RS-659003-00', length: '26.5 km', chief: '王海涛', division: '第二师 / 29团 / 5连', level: '师级' },
      { id: 'rv-004', name: '乌伦古河', code: 'BT-RV-659004', sectionName: '乌伦古河（福海段）', sectionCode: 'BT-RS-659004-00', length: '42.6 km', chief: '赵刚', division: '第十师 / 188团 / 2连', level: '团级' },
      { id: 'rv-005', name: '金沟河', code: 'BT-RV-659005', sectionName: '金沟河（渠首段）', sectionCode: 'BT-RS-659005-00', length: '31.4 km', chief: '周立强', division: '第八师 / 142团 / 6连', level: '团级' },
      { id: 'rv-006', name: '团结排碱沟', code: 'BT-RV-659021', sectionName: '团结排碱沟（上游段）', sectionCode: 'BT-RS-659021-00', length: '9.8 km', chief: '赵刚', division: '第二师 / 22团 / 3连', level: '连级' },
    ],
  },
  lakes: {
    title: '湖片管理',
    singular: '湖片',
    eyebrow: '基础信息 / 湖片管理',
    description: '维护湖泊划片、湖片编码、面积、最高管理级别和湖长责任信息。',
    icon: EarthIcon,
    nameKey: 'sectionName',
    codeKey: 'sectionCode',
    searchPlaceholder: '搜索湖片、所属湖泊、编码或湖长...',
    listSummary: '湖片 6 个 · 湖泊 5 个',
    filters: [
      { key: 'level', label: '管理级别', options: ['全部级别', '兵团级', '师级', '团级', '连级'] },
      { key: 'reviewStatus', label: '审核状态', options: REVIEW_STATUS_FILTER_OPTIONS },
    ],
    columns: [
      { key: 'sectionName', label: '湖片名称', kind: 'name', minWidth: 190 },
      { key: 'sectionCode', label: '湖片编码', kind: 'mono', minWidth: 145 },
      { key: 'name', label: '所属湖泊', minWidth: 150 },
      { key: 'area', label: '湖片面积', minWidth: 110 },
      { key: 'chief', label: '湖长', minWidth: 100 },
      { key: 'division', label: '行政区划', minWidth: 170 },
      { key: 'level', label: '最高管理级别', kind: 'status', minWidth: 110 },
      { key: 'reviewStatus', label: '状态', kind: 'status', minWidth: 108 },
    ],
    stats: [
      { label: '湖片总数', value: '6', note: '覆盖 5 个湖泊', tone: 'teal' },
      { label: '湖片面积', value: '2,821 km²', note: '当前名录面积合计', tone: 'blue' },
      { label: '已落实湖长', value: '5', note: '责任体系覆盖率 100%', tone: 'green' },
      { label: '待补充湖片', value: '1', note: '湖片边界信息待复核', tone: 'amber' },
    ],
    rows: [
      { id: 'lk-001', name: '博斯腾湖', code: 'BT-LK-659101', sectionName: '博斯腾湖主湖片', sectionCode: 'BT-LS-659101-00', area: '988 km²', chief: '陈志远', division: '第二师 / 27团 / 1连', level: '兵团级' },
      { id: 'lk-002', name: '乌伦古湖', code: 'BT-LK-659102', sectionName: '乌伦古湖主湖片', sectionCode: 'BT-LS-659102-00', area: '827 km²', chief: '李建军', division: '第十师 / 188团 / 1连', level: '师级' },
      { id: 'lk-003', name: '台特玛湖', code: 'BT-LK-659103', sectionName: '台特玛湖主湖片', sectionCode: 'BT-LS-659103-00', area: '320 km²', chief: '王海涛', division: '第二师 / 36团 / 2连', level: '师级' },
      { id: 'lk-004', name: '艾比湖', code: 'BT-LK-659104', sectionName: '艾比湖主湖片', sectionCode: 'BT-LS-659104-00', area: '650 km²', chief: '张晓明', division: '第五师 / 90团 / 1连', level: '兵团级' },
      { id: 'lk-005', name: '青格达湖', code: 'BT-LK-659105', sectionName: '青格达湖主湖片', sectionCode: 'BT-LS-659105-00', area: '36 km²', chief: '周立强', division: '第六师 / 101团 / 1连', level: '师级' },
    ],
  },
  reservoirs: {
    title: '水库管理',
    singular: '水库',
    eyebrow: '基础信息 / 水库管理',
    description: '维护水库注册登记、工程规模、库容与监测基础信息。',
    icon: DataBaseIcon,
    nameKey: 'name',
    codeKey: 'registrationNo',
    searchPlaceholder: '搜索水库名称、登记号...',
    listSummary: '水库 160 座',
    filters: [
      {
        key: 'topography',
        label: '水库类型',
        placeholder: '山区/平原',
        options: ['山区', '平原'],
      },
      {
        key: 'reviewStatus',
        label: '审核状态',
        placeholder: '审核状态',
        options: REVIEW_STATUS_OPTIONS,
      },
    ],
    columns: [
      { key: 'name', label: '水库名称', kind: 'name', minWidth: 160 },
      { key: 'registrationNo', label: '注册登记号', kind: 'mono', minWidth: 170 },
      { key: 'topography', label: '水库类型', minWidth: 90 },
      { key: 'capacity', label: '水库库容', minWidth: 120 },
      { key: 'division', label: '行政区划', minWidth: 170 },
      { key: 'floodControl', label: '防洪任务', minWidth: 90 },
      { key: 'level', label: '管理级别', kind: 'status', minWidth: 100 },
      { key: 'reviewStatus', label: '状态', kind: 'status', minWidth: 108 },
    ],
    stats: [
      { label: '水库总数', value: '160', note: '按师、团、连分级管理', tone: 'teal' },
      { label: '山区水库', value: '53', note: '重点监测工程', tone: 'blue' },
      { label: '平原水库', value: '107', note: '已接入监测信息', tone: 'green' },
      { label: '信息待完善', value: '7', note: '注册登记信息待复核', tone: 'amber' },
    ],
    rows: [
      { id: 'rs-001', name: '恰拉水库', registrationNo: 'BT-SK-2026-001', topography: '山区', scale: '大型水库', capacity: '1.86 亿 m³', division: '第二师 / 31团 / 2连', floodControl: '是', level: '师级' },
      { id: 'rs-002', name: '大西海子水库', registrationNo: 'BT-SK-2026-002', topography: '平原', scale: '大型水库', capacity: '1.28 亿 m³', division: '第二师 / 34团 / 5连', floodControl: '是', level: '师级' },
      { id: 'rs-003', name: '猛进水库', registrationNo: 'BT-SK-2026-003', topography: '平原', scale: '中型水库', capacity: '5,600 万 m³', division: '第六师 / 101团 / 3连', floodControl: '是', level: '师级' },
      { id: 'rs-004', name: '八一水库', registrationNo: 'BT-SK-2026-004', topography: '山区', scale: '中型水库', capacity: '3,850 万 m³', division: '第八师 / 142团 / 1连', floodControl: '否', level: '团级' },
      { id: 'rs-005', name: '北塔山水库', registrationNo: 'BT-SK-2026-005', topography: '山区', scale: '小型水库', capacity: '860 万 m³', division: '第十师 / 188团 / 4连', floodControl: '否', level: '团级' },
      { id: 'rs-006', name: '托喀依水库', registrationNo: 'BT-SK-2026-006', topography: '平原', scale: '小型水库', capacity: '520 万 m³', division: '第一师 / 12团 / 8连', floodControl: '是', level: '连级' },
    ],
  },
  reviews: {
    title: '数据审核',
    singular: '审核申请',
    eyebrow: '基础信息 / 数据审核',
    description: '集中审核河段、湖片和水库的新增、编辑与删除申请。',
    icon: CheckCircleIcon,
    nameKey: 'name',
    codeKey: 'id',
    searchPlaceholder: '搜索业务名称、编码、申请人或审核状态...',
    listSummary: '数据审核',
    filters: [],
    columns: [
      { key: 'name', label: '业务数据', kind: 'name', minWidth: 180 },
      { key: 'status', label: '状态', kind: 'status', minWidth: 108 },
    ],
    stats: [
      { label: '待审核', value: '0', note: '等待审核员处理', tone: 'amber' },
      { label: '已通过', value: '0', note: '已写入业务数据页面', tone: 'green' },
      { label: '已驳回', value: '0', note: '退回填报人员修改', tone: 'blue' },
      { label: '今日完成', value: '0', note: '当日审核完成量', tone: 'teal' },
    ],
    rows: [],
    creatable: false,
    editable: false,
  },
}

const REVIEW_MODULE_KEYS: ReviewModuleKey[] = [
  'water-rivers',
  'water-lakes',
  'rivers',
  'lakes',
  'reservoirs',
]
const REVIEW_MODULE_LABELS: Record<ReviewModuleKey, string> = {
  'water-rivers': '河流',
  'water-lakes': '湖泊',
  rivers: '河段',
  lakes: '湖片',
  reservoirs: '水库',
}

const REVIEW_BUSINESS_TYPE_OPTIONS = [
  '全部业务',
  '河段新增',
  '河段删除',
  '湖泊新增',
  '湖泊删除',
  '水库新增',
  '水库删除',
]

const reviewBusinessBaseLabel = (request: ReviewRequest) => {
  if (request.moduleKey === 'reservoirs') return '水库'
  if (request.moduleKey === 'lakes' || request.moduleKey === 'water-lakes') return '湖泊'
  return '河段'
}

const reviewBusinessTypeLabel = (request: ReviewRequest) =>
  `${reviewBusinessBaseLabel(request)}${request.action === 'delete' ? '删除' : '新增'}`

const isReviewWorkflowModuleKey = (key: string): key is ReviewModuleKey =>
  REVIEW_MODULE_KEYS.includes(key as ReviewModuleKey)
const relatedDirectoryCounts: Partial<Record<AdminModule, Record<string, string>>> = {
  'water-rivers': {
    玛纳斯河: '3 段',
    塔里木河干流: '3 段',
    孔雀河: '3 段',
    乌伦古河: '2 段',
    金沟河: '2 段',
    团结排碱沟: '3 段',
  },
  'water-lakes': {
    博斯腾湖: '2 个',
    乌伦古湖: '2 个',
    台特玛湖: '2 个',
    艾比湖: '2 个',
    青格达湖: '2 个',
  },
}

const moduleKey = computed<AdminModule>(() => {
  const value = route.meta.module
  return typeof value === 'string' && value in moduleConfigs ? (value as AdminModule) : 'users'
})
const config = computed(() => moduleConfigs[moduleKey.value])
const isReviewModule = computed(() => moduleKey.value === 'reviews')
const rows = reactive<Record<AdminModule, AdminTableRow[]>>(
  Object.fromEntries(
    Object.entries(moduleConfigs).map(([key, value]) => [
      key,
      value.rows.map((row) => ({
        ...row,
        ...(relatedDirectoryCounts[key as AdminModule]?.[String(row.name)]
          ? { relatedCount: relatedDirectoryCounts[key as AdminModule]?.[String(row.name)] }
          : {}),
        ...(key === 'users' ? { userCategory: String(row.userCategory ?? '河湖长用户') } : {}),
        ...(isReviewWorkflowModuleKey(key) ? { reviewStatus: '已完成' } : {}),
      })),
    ]),
  ) as Record<AdminModule, AdminTableRow[]>,
)
const reviewRequests = ref<ReviewRequest[]>([])
const reviewActionStore = new Map<string, ReviewAction>()
const reviewSearchText = ref('')
const reviewModuleFilter = ref('全部业务')
const reviewStatusFilter = ref('全部状态')
const appliedReviewSearchText = ref('')
const appliedReviewModuleFilter = ref('全部业务')
const appliedReviewStatusFilter = ref('全部状态')
const reviewCurrentPage = ref(1)
const reviewPageSize = 8
const reviewDialogOpen = ref(false)
const activeReview = ref<ReviewRequest | null>(null)
const reviewDetailOpen = ref(false)
const reviewDetailRequest = ref<ReviewRequest | null>(null)
const reviewComment = ref('')
const reviewDecision = ref<'approve' | 'reject'>('approve')

const searchText = ref('')
const activeFilters = reactive<Record<string, string>>({})
const appliedSearchText = ref('')
const appliedFilters = reactive<Record<string, string>>({})
const administrativeFilter = ref<AdministrativeDivisionFilter>(
  emptyAdministrativeDivisionFilter(),
)
const appliedAdministrativeFilter = ref<AdministrativeDivisionFilter>(
  emptyAdministrativeDivisionFilter(),
)
const currentPage = ref(1)
const pageSize = 6
const modalOpen = ref(false)
const modalMode = ref<'create' | 'edit' | 'view'>('create')
const editingId = ref('')
const toastText = ref('')
const form = reactive({
  name: '',
  code: '',
  status: '启用',
  note: '',
})
const ROLE_DATA_SCOPE_OPTIONS = [
  '全部数据',
  '本师及下属团连',
  '授权行政区划',
  '本人所属团连',
  '指定河湖',
]
const ROLE_PERMISSION_GROUPS: RolePermissionGroup[] = [
  {
    id: 'base-info',
    label: '基础信息',
    children: [
      { id: 'water-rivers', label: '河流管理', weight: 6 },
      { id: 'water-lakes', label: '湖泊管理', weight: 6 },
      { id: 'river-sections', label: '河段管理', weight: 4 },
      { id: 'lake-sections', label: '湖片管理', weight: 4 },
      { id: 'reservoirs', label: '水库管理', weight: 4 },
      { id: 'reviews', label: '数据审核', weight: 3 },
    ],
  },
  {
    id: 'sand-mining',
    label: '采砂管理',
    children: [{ id: 'sand-mining', label: '采砂管理', weight: 2 }],
  },
  {
    id: 'data-monitor',
    label: '数据监控',
    children: [
      { id: 'monitoring-data', label: '监控数据', weight: 4 },
      { id: 'monitoring-stations', label: '站点数据', weight: 3 },
    ],
  },
  {
    id: 'system',
    label: '系统管理',
    children: [
      { id: 'users', label: '用户管理', weight: 3 },
      { id: 'roles', label: '角色管理', weight: 3 },
      { id: 'organizations', label: '机构管理', weight: 2 },
      { id: 'dictionaries', label: '字典管理', weight: 2 },
      { id: 'logs', label: '日志管理', weight: 1 },
      { id: 'menus', label: '菜单管理', weight: 1 },
    ],
  },
]
const ROLE_PERMISSION_SEEDS: Record<string, string[]> = {
  SUPER_ADMIN: ROLE_PERMISSION_GROUPS.flatMap((group) =>
    group.children.map((item) => item.id),
  ),
  BUSINESS_ADMIN: [
    'water-rivers',
    'water-lakes',
    'river-sections',
    'lake-sections',
    'reservoirs',
    'reviews',
    'sand-mining',
    'monitoring-data',
    'monitoring-stations',
  ],
  DATA_EDITOR: [
    'water-rivers',
    'water-lakes',
    'river-sections',
    'lake-sections',
    'reservoirs',
  ],
  BASE_REPORTER: ['water-rivers', 'river-sections', 'monitoring-stations'],
  READONLY_AUDITOR: ['reviews', 'sand-mining', 'monitoring-data'],
  TEMP_COOPERATOR: ['monitoring-stations', 'logs', 'menus'],
}
const roleForm = reactive({
  dataScope: '全部数据',
})
const rolePermissionSelection = ref<string[]>([])
const rolePermissionExpanded = ref<string[]>(
  ROLE_PERMISSION_GROUPS.map((group) => group.id),
)
const rolePermissionWeightById = new Map(
  ROLE_PERMISSION_GROUPS.flatMap((group) =>
    group.children.map((item) => [item.id, item.weight] as const),
  ),
)
const rolePermissionCount = computed(() =>
  rolePermissionSelection.value.reduce(
    (total, permissionId) => total + (rolePermissionWeightById.get(permissionId) ?? 0),
    0,
  ),
)
const nextUserCode = () => {
  const maxCode = rows.users.reduce((max, row) => {
    const matched = String(row.code ?? '').match(/(\d+)$/)
    return Math.max(max, matched ? Number(matched[1]) : 0)
  }, 0)
  return `BT-U-${String(maxCode + 1).padStart(4, '0')}`
}
const createDefaultUserForm = (): UserFormState => ({
  name: '',
  account: '',
  password: '',
  userCategory: '河湖长用户',
  associatedRoles: [],
  level: '',
  position: '',
  userTypes: ['河长'],
  phone: '',
  status: '启用',
  division: '',
})
const userForm = reactive<UserFormState>(createDefaultUserForm())
const userImportInput = ref<HTMLInputElement | null>(null)
const riverImportInput = ref<HTMLInputElement | null>(null)
const roleBindingOpen = ref(false)
const roleBindingUser = ref<AdminTableRow | null>(null)
const roleBindingSelection = ref<string[]>([])
const resetPasswordOpen = ref(false)
const resetPasswordUser = ref<AdminTableRow | null>(null)
const resetPasswordForm = reactive({
  password: '',
  confirmPassword: '',
})
const userDivision = reactive<AdministrativeDivision>({
  corps: BINGTUAN_CORPS,
  division: '',
  regiment: '',
  company: '',
})
const createDefaultRiverForm = (): RiverFormState => ({
  name: '',
  code: '',
  sectionName: '',
  sectionCode: '',
  classification: '兵团级',
  highestLevel: '兵团级',
  region: '第八师、第六师',
  type: '河段',
  waterSystem: '玛纳斯河水系',
  length: '',
  start: '',
  end: '',
  crossCounty: '不跨界',
  crossType: '两者都有',
  department: '兵团河湖长制办公室',
  contact: '',
  phone: '',
  grade: '干流',
  positionRelation: '穿境',
  gaugeCount: '',
  annualRunoff: '',
  drySeasonRunoff: '',
  leftTributaries: '',
  rightTributaries: '',
  treatmentTarget: '河畅、水清、岸绿、景美',
  currentStatus: '',
  basinArea: '',
  nameSource: '标准地名出版物',
  nameSourceOther: '',
  intervalRiverName: '',
  alias: '',
  nameNote: '',
  sourceAttachmentName: '',
  crossBoundaryType: '县界内',
  primaryBasin: '',
  plainRiverNetwork: '否',
  riverBank: '无法确定',
  upperRiver: '',
  upperRiverCode: '',
  terminationType: '汇入上一级河流',
  terminationTypeOther: '',
  sourceType: '冰川融水',
  sourceTypeOther: '',
  sourceLongitude: '',
  sourceLatitude: '',
  sourceLocation: '',
  mouthLongitude: '',
  mouthLatitude: '',
  mouthLocation: '',
  fillingUnit: '兵团河湖长制办公室',
  reviewer: '周立强',
  reviewerPhone: '13765370001',
  reviewerOrg: '第八师河湖长制办公室',
  reviewDate: '2026-12-16',
  reporter: '陈志远',
  reporterPhone: '13899120001',
  reporterOrg: '兵团河湖长制办公室',
  reportDate: '2026-12-16',
  submitLeader: '陈志远',
  submitDate: '2026-12-16',
  note: '',
  image: riverImageFallback,
})
const riverForm = reactive<RiverFormState>(createDefaultRiverForm())
const riverStep = ref<1 | 2>(1)
const riverPoints = ref<RiverPlotPoint[]>([])
const riverPlotStore = reactive<Record<string, RiverPlotPoint[]>>({})
const riverImageFileName = ref('')
const riverPickerOpen = ref(false)
const riverPickerSearch = ref('')
const riverDivision = reactive<AdministrativeDivision>({
  corps: BINGTUAN_CORPS,
  division: '',
  regiment: '',
  company: '',
})

const riverSectionRiverOptions = computed<RiverPickerOption[]>(() =>
  rows['water-rivers'].map((row) => ({
    name: String(row.name ?? ''),
    code: String(row.code ?? ''),
    waterSystem: String(row.waterSystem ?? ''),
    level: String(row.level ?? '兵团级'),
  })),
)

const reservoirRiverOptions = computed<string[]>(() =>
  Array.from(
    new Set(
      rows['water-rivers']
        .map((row) => String(row.name ?? '').trim())
        .filter(Boolean),
    ),
  ),
)

const filteredRiverSectionRiverOptions = computed(() => {
  const keyword = riverPickerSearch.value.trim().toLowerCase()
  if (!keyword) return riverSectionRiverOptions.value
  return riverSectionRiverOptions.value.filter((option) =>
    [option.name, option.code, option.waterSystem].some((value) =>
      value.toLowerCase().includes(keyword),
    ),
  )
})

const lakePickerOpen = ref(false)
const lakePickerSearch = ref('')

const formatDmsCoordinate = (value: string | number) => {
  const coordinate = Number(value)
  if (!Number.isFinite(coordinate)) return ''
  const absolute = Math.abs(coordinate)
  const degrees = Math.floor(absolute)
  const minutesValue = (absolute - degrees) * 60
  const minutes = Math.floor(minutesValue)
  const seconds = ((minutesValue - minutes) * 60).toFixed(2)
  return `${degrees}°${String(minutes).padStart(2, '0')}′${seconds.padStart(5, '0')}″`
}

const parseDmsCoordinate = (value: string) => {
  const matched = value
    .trim()
    .match(/^(\d{1,3})°\s*(\d{1,2})′\s*(\d{1,2}(?:\.\d+)?)″$/)
  if (!matched) return null
  const degrees = Number(matched[1])
  const minutes = Number(matched[2])
  const seconds = Number(matched[3])
  if (minutes >= 60 || seconds >= 60) return null
  return degrees + minutes / 60 + seconds / 3600
}

const normalizeDmsInput = (value: unknown) => {
  const text = String(value ?? '').trim()
  if (!text) return ''
  if (text.includes('°')) return text
  return formatDmsCoordinate(text) || text
}

const lakeSectionLakeOptions = computed<RiverPickerOption[]>(() =>
  rows['water-lakes'].map((row) => ({
    name: String(row.name ?? ''),
    code: String(row.code ?? ''),
    waterSystem: String(row.waterSystem ?? ''),
    level: String(row.level ?? ''),
  })),
)

const filteredLakeSectionLakeOptions = computed(() => {
  const keyword = lakePickerSearch.value.trim().toLowerCase()
  if (!keyword) return lakeSectionLakeOptions.value
  return lakeSectionLakeOptions.value.filter((option) =>
    [option.name, option.code, option.waterSystem].some((value) =>
      value.toLowerCase().includes(keyword),
    ),
  )
})

const createDefaultLakeForm = (): LakeFormState => ({
  name: '',
  code: '',
  sectionName: '',
  sectionCode: '',
  classification: '兵团级',
  region: '第二师 / 27团 / 1连',
  grade: '大型',
  centerLongitude: '84.1024',
  centerLatitude: '41.8635',
  primaryBasin: '开都河流域',
  waterSystem: '开都河水系',
  normalLevel: '',
  minimumLevel: '',
  catchmentArea: '',
  waterArea: '',
  averageDepth: '',
  maximumDepth: '',
  volume: '',
  treatmentTarget: '湖畅、水清、岸绿、景美',
  currentStatus: '',
  crossBoundary: '否',
  crossBoundaryType: '县界内',
  alias: '',
  nameNote: '',
  nameSource: '标准地名出版物',
  nameSourceOther: '',
  waterTaste: '淡水湖',
  iceLake: '否',
  iceType: '其他',
  inflowRiverName: '',
  inflowRiverCode: '',
  outflowRiverName: '',
  outflowRiverCode: '',
  fillingUnit: '兵团河湖长制办公室',
  reviewer: '周立强',
  reviewerPhone: '13765370001',
  reviewerOrg: '第八师河湖长制办公室',
  reviewDate: '2026-12-16',
  reporter: '陈志远',
  reporterPhone: '13899120001',
  reporterOrg: '兵团河湖长制办公室',
  reportDate: '2026-12-16',
  submitLeader: '陈志远',
  submitDate: '2026-12-16',
  longitudeText: formatDmsCoordinate('84.1024'),
  latitudeText: formatDmsCoordinate('41.8635'),
  note: '',
  attachmentName: '',
  images: [riverImageFallback],
})
const lakeForm = reactive<LakeFormState>(createDefaultLakeForm())
const lakeDivision = reactive<AdministrativeDivision>({
  corps: BINGTUAN_CORPS,
  division: '',
  regiment: '',
  company: '',
})

const syncLakeDivisionFromRegion = (value: string) => {
  const parsed = parseAdministrativeDivision(value)
  lakeDivision.corps = BINGTUAN_CORPS
  lakeDivision.division = parsed.division
  lakeDivision.regiment = parsed.regiment
  lakeDivision.company = parsed.company
}

const applyLakeDivisionSelection = (value: AdministrativeDivision) => {
  Object.assign(lakeDivision, value)
  lakeForm.region = [value.division, value.regiment, value.company]
    .filter(Boolean)
    .join(' / ')
}

const lakeStep = ref<1 | 2>(1)
const lakePoints = ref<RiverPlotPoint[]>([])
const lakePlotStore = reactive<Record<string, RiverPlotPoint[]>>({})
const lakeImageStore = reactive<Record<string, string[]>>({})
const lakeRiverEntries = ref<LakeRiverEntry[]>([])
const lakeRiverStore = reactive<Record<string, LakeRiverEntry[]>>({})

const createDefaultReservoirForm = (): ReservoirFormState => ({
  name: '',
  registrationNo: '',
  region: '第二师 / 31团 / 2连',
  relatedRiver: '',
  address: '',
  builtAt: '',
  scale: '中型',
  classification: '师级',
  crossBoundary: '否',
  reservoirType: '山区水库',
  floodControl: '否',
  designFloodLevel: '',
  checkFloodLevel: '',
  totalCapacity: '',
  floodCapacity: '',
  normalLevel: '',
  benefitCapacity: '',
  deadLevel: '',
  deadCapacity: '',
  regulationMode: '拦河式水库',
  minimumDischarge: '',
  catchmentArea: '',
  managementUnit: '兵团河湖长制办公室',
  supplyRange: '',
  operationStatus: '良好',
  treatmentTarget: '工程安全、库清水净、岸绿景美',
  currentStatus: '',
  note: '',
  image: riverImageFallback,
})
const reservoirForm = reactive<ReservoirFormState>(createDefaultReservoirForm())
const reservoirDivision = reactive<AdministrativeDivision>({
  corps: BINGTUAN_CORPS,
  division: '',
  regiment: '',
  company: '',
})

const syncReservoirDivisionFromRegion = (value: string) => {
  const parsed = parseAdministrativeDivision(value)
  reservoirDivision.corps = BINGTUAN_CORPS
  reservoirDivision.division = parsed.division
  reservoirDivision.regiment = parsed.regiment
  reservoirDivision.company = parsed.company
}

const applyReservoirDivisionSelection = (value: AdministrativeDivision) => {
  Object.assign(reservoirDivision, value)
  reservoirForm.region = [value.division, value.regiment, value.company]
    .filter(Boolean)
    .join(' / ')
}

const normalizeReservoirScale = (value: string) => {
  const legacyMap: Record<string, string> = {
    '大型水库': '大（一）型',
    '中型水库': '中型',
    '小型水库': '小（一）型',
  }
  return legacyMap[value] ?? (value || '中型')
}

const reservoirStep = ref<1 | 2>(1)
const reservoirPoints = ref<RiverPlotPoint[]>([])
const reservoirPlotStore = reactive<Record<string, RiverPlotPoint[]>>({})
const reservoirImageStore = reactive<Record<string, string>>({})
const reservoirImageFileName = ref('')
const structuredFormBaseline = ref<Record<string, RowValue>>({})

const captureStructuredFormBaseline = () => {
  const source = isRiverEditor.value
    ? riverForm
    : isLakeEditor.value
      ? lakeForm
      : reservoirForm
  structuredFormBaseline.value = Object.fromEntries(
    Object.entries(source)
      .filter(([, value]) => typeof value === 'string' || typeof value === 'number')
      .map(([key, value]) => [key, value as RowValue]),
  )
}

const personnelOpen = ref(false)
const personnelRiver = ref<AdminTableRow | null>(null)
const personnelChiefSearch = ref('')
const personnelChiefLevelFilter = ref('全部级别')
const personnelPatrolSearch = ref('')
const selectedChiefIds = ref<string[]>([])
const selectedPatrolIds = ref<string[]>([])
const personnelBindings = reactive<Record<string, PersonnelBinding>>({
  'rv-001': { chiefs: ['u-001', 'u-005'], patrols: ['u-003', 'u-006'] },
  'rv-002': { chiefs: ['u-002'], patrols: ['u-006'] },
  'rv-003': { chiefs: ['u-003'], patrols: ['u-007'] },
})

const publicSignOpen = ref(false)
const publicSignRiver = ref<AdminTableRow | null>(null)
const publicSignImageName = ref('')
const publicSignPoint = ref<RiverPlotPoint>({
  id: 'public-sign-point',
  x: 53,
  y: 48,
  longitude: 84.1024,
  latitude: 41.8635,
})
const publicSignStore = reactive<Record<string, PublicSignFormState>>({})
const publicSignDivision = reactive<AdministrativeDivision>({
  corps: BINGTUAN_CORPS,
  division: '',
  regiment: '',
  company: '',
})
const uniqueAdministrativeValues = (values: string[]) =>
  [...new Set(values.filter(Boolean))].sort((left, right) =>
    left.localeCompare(right, 'zh-CN', { numeric: true }),
  )
const administrativeRegionRecords = computed(() =>
  [
    ...rows.users.map((row) => String(row.division ?? '')),
    ...rows['water-rivers'].map((row) => String(row.division ?? '')),
    ...rows['water-lakes'].map((row) => String(row.division ?? '')),
    ...rows.rivers.map((row) => String(row.division ?? '')),
    ...rows.lakes.map((row) => String(row.division ?? '')),
    ...rows.reservoirs.map((row) => String(row.division ?? '')),
  ].map(parseAdministrativeDivision),
)
const administrativeRegionValues = computed(() =>
  uniqueAdministrativeValues(
    administrativeRegionRecords.value.map((item) =>
      [BINGTUAN_CORPS, item.division, item.regiment, item.company]
        .filter(Boolean)
        .join(' / '),
    ),
  ),
)
const createDefaultPublicSignForm = (): PublicSignFormState => ({
  code: '',
  name: '',
  region: '',
  longitude: '84.1024',
  latitude: '41.8635',
  managementUnit: '兵团河湖长制办公室',
  contact: '',
  phone: '',
  image: riverImageFallback,
})
const publicSignForm = reactive<PublicSignFormState>(createDefaultPublicSignForm())

const sectionPlotSeeds: Record<string, Array<[number, number]>> = {
  'rv-001': [
    [23, 42],
    [37, 49],
    [52, 47],
    [69, 54],
  ],
  'rv-002': [
    [48, 76],
    [61, 70],
    [73, 66],
  ],
  'rv-003': [
    [54, 73],
    [65, 67],
    [78, 60],
  ],
  'rv-004': [
    [63, 26],
    [73, 33],
    [82, 42],
  ],
  'rv-005': [
    [32, 51],
    [45, 55],
    [58, 59],
  ],
  'rv-006': [
    [55, 70],
    [66, 75],
    [79, 81],
  ],
}

const lakePlotSeeds: Record<string, Array<[number, number]>> = {
  'lk-001': [
    [49, 49],
    [54, 45],
    [61, 49],
    [57, 55],
  ],
  'lk-002': [
    [61, 27],
    [67, 23],
    [74, 29],
    [69, 35],
  ],
  'lk-003': [
    [55, 69],
    [62, 66],
    [68, 71],
    [61, 75],
  ],
  'lk-004': [
    [28, 36],
    [34, 32],
    [40, 38],
    [34, 44],
  ],
  'lk-005': [
    [43, 45],
    [49, 42],
    [54, 47],
    [48, 51],
  ],
}

const lakeMetricSeeds: Record<string, Partial<LakeFormState>> = {
  'lk-001': {
    grade: '大型',
    centerLongitude: '84.1024',
    centerLatitude: '41.8635',
    primaryBasin: '开都河流域',
    waterSystem: '开都河水系',
    normalLevel: '1047.5',
    minimumLevel: '1045',
    catchmentArea: '2020',
    waterArea: '988',
    averageDepth: '9',
    maximumDepth: '17',
    volume: '1000000',
    treatmentTarget: '湖面无漂浮物、岸线无违建、水质稳定达标',
    currentStatus: '湖泊水面开阔，承担开都河尾闾调蓄和区域生态补水功能。',
  },
  'lk-002': {
    grade: '大型',
    centerLongitude: '87.2418',
    centerLatitude: '47.3156',
    primaryBasin: '乌伦古河流域',
    waterSystem: '乌伦古河水系',
    normalLevel: '482.8',
    minimumLevel: '479.6',
    catchmentArea: '2200',
    waterArea: '827',
    averageDepth: '8',
    maximumDepth: '14',
    volume: '760000',
    treatmentTarget: '稳定入湖水量，维护湖滨湿地和岸线生态功能',
    currentStatus: '湖泊与乌伦古河连通，是阿勒泰地区重要生态湖泊。',
  },
  'lk-003': {
    grade: '中型',
    centerLongitude: '88.4023',
    centerLatitude: '39.0781',
    primaryBasin: '塔里木河流域',
    waterSystem: '塔里木河水系',
    normalLevel: '809',
    minimumLevel: '806',
    catchmentArea: '720',
    waterArea: '320',
    averageDepth: '4',
    maximumDepth: '8',
    volume: '128000',
    treatmentTarget: '保障生态输水，遏制湖区萎缩和岸线退化',
    currentStatus: '湖泊来水主要依赖塔里木河下游生态输水。',
  },
  'lk-004': {
    grade: '大型',
    centerLongitude: '82.9012',
    centerLatitude: '44.7458',
    primaryBasin: '艾比湖流域',
    waterSystem: '艾比湖水系',
    normalLevel: '195',
    minimumLevel: '192',
    catchmentArea: '50600',
    waterArea: '650',
    averageDepth: '3',
    maximumDepth: '7',
    volume: '195000',
    treatmentTarget: '控制入湖盐分，恢复湖滨植被和湿地生态',
    currentStatus: '湖泊位于艾比湖流域尾闾，生态敏感性强。',
  },
  'lk-005': {
    grade: '中型',
    centerLongitude: '87.5816',
    centerLatitude: '44.1293',
    primaryBasin: '乌鲁木齐河流域',
    waterSystem: '乌鲁木齐河水系',
    normalLevel: '527',
    minimumLevel: '525',
    catchmentArea: '260',
    waterArea: '36',
    averageDepth: '5',
    maximumDepth: '9',
    volume: '18000',
    treatmentTarget: '保持湖面清洁，完善环湖岸线巡查和生态修复',
    currentStatus: '湖泊靠近城市近郊，承担景观、生态和调蓄功能。',
  },
}

const createLakeRiverEntry = (): LakeRiverEntry => ({
  id: `lake-river-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
  name: '',
  type: '入湖',
  code: '',
  longitude: '',
  latitude: '',
  volume: '',
})

const createSeedLakeRiverEntries = (row: AdminTableRow): LakeRiverEntry[] => {
  if (!['lk-001', 'wl-001'].includes(row.id)) return [createLakeRiverEntry()]
  return [
    {
      id: 'lake-river-lk-001-in',
      name: '开都河',
      type: '入湖',
      code: 'BT-RV-659101',
      longitude: '86.7462',
      latitude: '42.0448',
      volume: '33.80',
    },
    {
      id: 'lake-river-lk-001-out',
      name: '孔雀河',
      type: '出湖',
      code: 'BT-RV-659003',
      longitude: '86.5128',
      latitude: '41.8612',
      volume: '12.60',
    },
  ]
}

const currentRows = computed(() => rows[moduleKey.value])
const showsAdministrativeDivisionTree = computed(() =>
  ['water-rivers', 'water-lakes', 'rivers', 'lakes'].includes(moduleKey.value),
)
const administrativeRegions = computed(() =>
  currentRows.value.map((row) => String(row.division ?? '')).filter(Boolean),
)
const filteredRows = computed(() => {
  const keyword = appliedSearchText.value.trim().toLowerCase()
  return currentRows.value.filter((row) => {
    const searchValues =
      ['water-rivers', 'water-lakes'].includes(moduleKey.value)
        ? [row[config.value.nameKey], row[config.value.codeKey]]
        : Object.values(row)
    const matchesKeyword =
      !keyword ||
      searchValues.some((value) => String(value).toLowerCase().includes(keyword))
    const matchesFilters = (config.value.filters ?? []).every((filter) => {
      const selected = appliedFilters[filter.key]
      if (!selected) return true
      if (!filter.placeholder && selected === filter.options[0]) return true
      const rowValue = String(row[filter.key] ?? '')
      return filter.key === 'userType'
        ? rowValue.split(/[、,，]/u).map((item) => item.trim()).includes(selected)
        : rowValue === selected
    })
    const matchesDivision =
      !showsAdministrativeDivisionTree.value ||
      matchesAdministrativeDivision(
        String(row.division ?? ''),
        appliedAdministrativeFilter.value,
      )
    return matchesKeyword && matchesFilters && matchesDivision
  })
})
const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredRows.value.length / pageSize)),
)
const paginatedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredRows.value.slice(start, start + pageSize)
})
const pageNumbers = computed(() => {
  const visibleCount = Math.min(5, totalPages.value)
  const centeredStart = currentPage.value - Math.floor(visibleCount / 2)
  const start = Math.max(1, Math.min(centeredStart, totalPages.value - visibleCount + 1))
  return Array.from({ length: visibleCount }, (_, index) => start + index)
})
const modalTitle = computed(() => {
  if (modalMode.value === 'view') return `查看${config.value.singular}`
  if (modalMode.value === 'edit') return `编辑${config.value.singular}`
  return `新增${config.value.singular}`
})
const isReadonly = computed(() => modalMode.value === 'view')
const isUserEditor = computed(() => moduleKey.value === 'users')
const isChiefUserForm = computed(() => userForm.userCategory === '河湖长用户')
const isBusinessUserForm = computed(() => userForm.userCategory === '业务管理用户')
const isRoleEditor = computed(() => moduleKey.value === 'roles')
const isRiverSectionEditor = computed(() => moduleKey.value === 'rivers')
const isRiverLedgerEditor = computed(() => moduleKey.value === 'water-rivers')
const isLakeSectionEditor = computed(() => moduleKey.value === 'lakes')
const isLakeLedgerEditor = computed(() => moduleKey.value === 'water-lakes')
const isReservoirEditor = computed(() => moduleKey.value === 'reservoirs')
const isReviewWorkflowModule = computed(() => isReviewWorkflowModuleKey(moduleKey.value))
const isRiverEditor = computed(() => isRiverSectionEditor.value || isRiverLedgerEditor.value)
const isLakeEditor = computed(() => isLakeSectionEditor.value || isLakeLedgerEditor.value)
const hasManagementRowActions = computed(
  () => isRiverSectionEditor.value || isLakeSectionEditor.value || isReservoirEditor.value,
)
const isStructuredEditor = computed(() =>
  isRiverEditor.value || isLakeEditor.value || isReservoirEditor.value,
)
const currentEditorStep = computed(() =>
  isRiverEditor.value
    ? riverStep.value
    : isLakeEditor.value
      ? lakeStep.value
      : reservoirStep.value,
)
const isValidPlotPoint = (point: RiverPlotPoint) => {
  const longitude = Number(point.longitude)
  const latitude = Number(point.latitude)
  return (
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= 73.5 &&
    longitude <= 96 &&
    latitude >= 34.7 &&
    latitude <= 48.4
  )
}
const riverPreviewPoints = computed(() =>
  riverPoints.value.filter((point) => isValidPlotPoint(point)),
)
const riverPolylinePoints = computed(() =>
  riverPreviewPoints.value.map((point) => `${point.x},${point.y}`).join(' '),
)
const lakePolylinePoints = computed(() =>
  lakePoints.value.map((point) => `${point.x},${point.y}`).join(' '),
)
const reservoirPolylinePoints = computed(() =>
  reservoirPoints.value.map((point) => `${point.x},${point.y}`).join(' '),
)
const personnelFilteredUsers = (keywordValue: string) => {
  const keyword = keywordValue.trim().toLowerCase()
  if (!keyword) return rows.users
  return rows.users.filter((user) =>
    ['name', 'account', 'organization', 'role', 'position', 'userType', 'level', 'division', 'phone'].some((key) =>
      String(user[key] ?? '').toLowerCase().includes(keyword),
    ),
  )
}
const selectedChiefUsers = computed(() =>
  rows.users.filter((user) => selectedChiefIds.value.includes(String(user.id))),
)
const selectedPatrolUsers = computed(() =>
  rows.users.filter((user) => selectedPatrolIds.value.includes(String(user.id))),
)
const personnelAvailableChiefUsers = computed(() =>
  personnelFilteredUsers(personnelChiefSearch.value)
    .filter(
      (user) =>
        personnelChiefLevelFilter.value === '全部级别' ||
        String(user.level) === personnelChiefLevelFilter.value,
    )
    .filter(
      (user) =>
        !selectedChiefIds.value.includes(String(user.id)) &&
        !selectedPatrolIds.value.includes(String(user.id)),
    ),
)
const personnelAvailablePatrolUsers = computed(() =>
  personnelFilteredUsers(personnelPatrolSearch.value).filter(
    (user) =>
      !selectedChiefIds.value.includes(String(user.id)) &&
      !selectedPatrolIds.value.includes(String(user.id)),
  ),
)

const applyFilters = () => {
  appliedSearchText.value = searchText.value.trim()
  appliedAdministrativeFilter.value = { ...administrativeFilter.value }
  Object.keys(appliedFilters).forEach((key) => delete appliedFilters[key])
  Object.assign(appliedFilters, activeFilters)
  currentPage.value = 1
}

const resetFilters = () => {
  searchText.value = ''
  administrativeFilter.value = emptyAdministrativeDivisionFilter()
  Object.keys(activeFilters).forEach((key) => delete activeFilters[key])
  for (const filter of config.value.filters ?? []) {
    activeFilters[filter.key] = filter.placeholder ? '' : filter.options[0]
  }
  applyFilters()
}

const showToast = (text: string) => {
  toastText.value = text
  window.setTimeout(() => {
    toastText.value = ''
  }, 2400)
}

const snapshotRow = (row: AdminTableRow): Record<string, RowValue> =>
  Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key,
      typeof value === 'number' ? value : String(value ?? ''),
    ]),
  )

const reviewTimestamp = () =>
  new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Shanghai',
  })
    .format(new Date())
    .replaceAll('/', '-')

const reviewActionKey = (moduleKey: ReviewModuleKey, rowId: string) =>
  `${moduleKey}:${rowId}`

const REVIEW_ACTION_LABELS: Record<ReviewAction, string> = {
  create: '新增申请',
  edit: '编辑申请',
  delete: '删除申请',
}

const reviewActionLabel = (action: ReviewAction) => REVIEW_ACTION_LABELS[action]

const resolveEditReviewAction = (
  moduleKey: ReviewModuleKey,
  rowId: string,
): ReviewAction =>
  reviewActionStore.get(reviewActionKey(moduleKey, rowId)) === 'create'
    ? 'create'
    : 'edit'

const queueReview = (options: {
  moduleKey: ReviewModuleKey
  action: ReviewAction
  target: AdminTableRow
  previousData?: Record<string, RowValue>
  proposedData: Record<string, RowValue>
  plotPoints?: RiverPlotPoint[]
  images?: string[]
  lakeRiverEntries?: LakeRiverEntry[]
}) => {
  const status: ReviewStatus = '待市级审核'
  options.target.reviewStatus = status
  reviewActionStore.set(reviewActionKey(options.moduleKey, options.target.id), options.action)
  const moduleConfig = moduleConfigs[options.moduleKey]
  const timestamp = reviewTimestamp()
  const actionLabel = reviewActionLabel(options.action)
  reviewRequests.value.unshift({
    id: `review-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
    moduleKey: options.moduleKey,
    moduleLabel: REVIEW_MODULE_LABELS[options.moduleKey],
    action: options.action,
    status,
    rowId: options.target.id,
    name: String(options.proposedData[moduleConfig.nameKey] ?? ''),
    code: String(options.proposedData[moduleConfig.codeKey] ?? ''),
    submitter: '陈志远（兵团河湖长制办公室）',
    appliedAt: timestamp,
    submittedAt: timestamp,
    reviewedAt: '',
    reviewer: '',
    comment: '',
    history: [
      {
        action: actionLabel as ReviewHistoryEntry['action'],
        operator: '陈志远',
        operatedAt: timestamp,
        comment: `提交${actionLabel}`,
      },
    ],
    previousData: options.previousData ?? null,
    proposedData: options.proposedData,
    plotPoints: options.plotPoints?.map((point) => ({ ...point })),
    images: options.images ? [...options.images] : undefined,
    lakeRiverEntries: options.lakeRiverEntries?.map((entry) => ({ ...entry })),
  })
  showToast(`${moduleConfig.singular}${actionLabel}已提交审核`)
}

const isReviewPending = (status: RowValue | undefined) =>
  status === '待市级审核' || status === '待省级审核'

const reviewFilteredRequests = computed(() => {
  const keyword = appliedReviewSearchText.value.trim().toLowerCase()
  return reviewRequests.value.filter((request) => {
    const matchesKeyword =
      !keyword ||
      [
        request.name,
        request.code,
        reviewBusinessTypeLabel(request),
        request.submitter,
        request.moduleLabel,
        request.status,
        request.reviewer,
        request.comment,
      ].some((value) => String(value).toLowerCase().includes(keyword))
    const matchesModule =
      appliedReviewModuleFilter.value === '全部业务' ||
      reviewBusinessTypeLabel(request) === appliedReviewModuleFilter.value
    const matchesStatus =
      appliedReviewStatusFilter.value === '全部状态' ||
      request.status === appliedReviewStatusFilter.value
    return matchesKeyword && matchesModule && matchesStatus
  })
})
const reviewTotalPages = computed(() =>
  Math.max(1, Math.ceil(reviewFilteredRequests.value.length / reviewPageSize)),
)
const reviewPaginatedRequests = computed(() => {
  const start = (reviewCurrentPage.value - 1) * reviewPageSize
  return reviewFilteredRequests.value.slice(start, start + reviewPageSize)
})
const reviewPageNumbers = computed(() => {
  const visibleCount = Math.min(5, reviewTotalPages.value)
  const centeredStart = reviewCurrentPage.value - Math.floor(visibleCount / 2)
  const start = Math.max(1, Math.min(centeredStart, reviewTotalPages.value - visibleCount + 1))
  return Array.from({ length: visibleCount }, (_, index) => start + index)
})
const reviewDataLabels: Record<string, string> = {
  id: '数据标识',
  name: '名称',
  code: '编码',
  registrationNo: '注册登记号',
  sectionName: '河段名称',
  sectionCode: '河段编码',
  area: '面积',
  capacity: '库容',
  division: '行政区划',
  relatedRiver: '关联河流',
  level: '管理级别',
  waterSystem: '所在水系',
  primaryBasin: '所属流域',
  plainRiverNetwork: '平原河网区河流',
  nameSource: '河流名称来源',
  intervalRiverName: '区间河流名称',
  alias: '河流其他名称',
  nameNote: '河流名称备注',
  sourceAttachmentName: '源头补给附件',
  inflowRiverName: '入湖河流名称',
  inflowRiverCode: '入湖河流编码',
  outflowRiverName: '出湖河流名称',
  outflowRiverCode: '出湖河流编码',
  attachmentName: '湖泊附件',
  length: '长度',
  basinArea: '流域面积',
  chief: '河湖长',
  scale: '工程规模',
  topography: '水库类型',
  floodControl: '防洪任务',
  grade: '级别',
  start: '起点',
  end: '终点',
  crossCounty: '是否跨县',
  crossType: '跨界类型',
  crossBoundary: '是否跨界',
  department: '主管部门',
  contact: '联系人',
  phone: '联系电话',
  treatmentTarget: '治理目标',
  currentStatus: '现状说明',
  note: '备注',
  normalLevel: '正常蓄水位',
  minimumLevel: '最低水位',
  catchmentArea: '集水面积',
  waterArea: '水面面积',
  averageDepth: '平均水深',
  maximumDepth: '最大水深',
  volume: '容积',
  reviewer: '审核人',
  reviewerPhone: '审核人电话',
  fillingUnit: '填报单位',
  operationStatus: '运行状态',
  managementUnit: '管理单位',
  address: '工程地址',
  builtAt: '建成年份',
  supplyRange: '供水范围',
  designFloodLevel: '设计洪水位（m）',
  checkFloodLevel: '校核洪水位（m）',
  totalCapacity: '总库容（万 m³）',
  floodCapacity: '调洪库容（万 m³）',
  benefitCapacity: '兴利库容（万 m³）',
  deadLevel: '死水位（m）',
  deadCapacity: '死库容（万 m³）',
  regulationMode: '调节方式',
  minimumDischarge: '最小下泄流量（m³/s）',
}
const reviewHiddenKeys = new Set(['id', 'reviewStatus', 'password'])
const reviewBaseInfoWideKeys = new Set([
  'note',
  'currentStatus',
  'treatmentTarget',
  'supplyRange',
  'address',
  'description',
])
const reviewBaseInfoExcludedKeys = new Set(['image', 'images', 'plotPoints'])
const buildReviewBaseInfoEntries = (request: ReviewRequest | null) => {
  if (!request) return []
  const proposed = request.proposedData
  return Object.keys(proposed)
    .filter((key) => !reviewHiddenKeys.has(key) && !reviewBaseInfoExcludedKeys.has(key))
    .map((key) => ({
      key,
      label: reviewDataLabels[key] ?? key,
      value: String(proposed[key] ?? '').trim(),
      wide: reviewBaseInfoWideKeys.has(key),
    }))
    .filter((entry) => entry.value)
}
const reviewBaseInfoEntries = computed(() => buildReviewBaseInfoEntries(activeReview.value))
const reviewDetailBaseInfoEntries = computed(() =>
  buildReviewBaseInfoEntries(reviewDetailRequest.value),
)

const buildReviewHistory = (request: ReviewRequest | null): ReviewHistoryEntry[] => {
  if (!request) return []
  if (request.history?.length) return request.history

  const history: ReviewHistoryEntry[] = [
    {
      action: reviewActionLabel(request.action) as ReviewHistoryEntry['action'],
      operator: request.submitter,
      operatedAt: request.submittedAt,
      comment: `提交${reviewActionLabel(request.action)}`,
    },
  ]
  if (request.reviewedAt) {
    history.push({
      action: request.status.includes('驳回') ? '审核驳回' : '审核通过',
      operator: request.reviewer || '陈志远',
      operatedAt: request.reviewedAt,
      comment: request.comment || (request.status.includes('驳回') ? '未填写驳回原因' : '审核通过'),
    })
  }
  return history
}
const reviewDetailHistory = computed(() => buildReviewHistory(reviewDetailRequest.value))

const openReviewAudit = (request: ReviewRequest) => {
  activeReview.value = request
  reviewDecision.value = request.status.includes('驳回') ? 'reject' : 'approve'
  reviewComment.value = isReviewPending(request.status) ? '' : request.comment
  reviewDialogOpen.value = true
}

const openReviewDetail = (request: ReviewRequest) => {
  reviewDetailRequest.value = request
  reviewDetailOpen.value = true
}

const appendReviewHistory = (
  request: ReviewRequest,
  action: ReviewHistoryEntry['action'],
) => {
  if (!request.history) request.history = []
  request.history.push({
    action,
    operator: '陈志远',
    operatedAt: request.reviewedAt,
    comment: request.comment,
  })
}

const cleanupBusinessRow = (moduleKey: ReviewModuleKey, rowId: string) => {
  delete personnelBindings[rowId]
  delete publicSignStore[rowId]
  if (moduleKey === 'water-rivers' || moduleKey === 'rivers') {
    delete riverPlotStore[rowId]
  }
  if (moduleKey === 'water-lakes' || moduleKey === 'lakes') {
    delete lakePlotStore[rowId]
    delete lakeImageStore[rowId]
    delete lakeRiverStore[rowId]
  }
  if (moduleKey === 'reservoirs') {
    delete reservoirPlotStore[rowId]
    delete reservoirImageStore[rowId]
  }
}

const applyReviewData = (request: ReviewRequest) => {
  const targetIndex = rows[request.moduleKey].findIndex(
    (row) => row.id === request.rowId,
  )
  if (request.action === 'delete') {
    if (targetIndex >= 0) rows[request.moduleKey].splice(targetIndex, 1)
    cleanupBusinessRow(request.moduleKey, request.rowId)
    return
  }
  const target = targetIndex >= 0 ? rows[request.moduleKey][targetIndex] : null
  if (!target) return
  Object.assign(target, request.proposedData)
  target.reviewStatus = '已完成'

  if (request.moduleKey === 'water-rivers' || request.moduleKey === 'rivers') {
    if (request.plotPoints) {
      riverPlotStore[target.id] = request.plotPoints.map((point) => ({ ...point }))
    }
  }
  if (request.moduleKey === 'water-lakes' || request.moduleKey === 'lakes') {
    if (request.plotPoints) {
      lakePlotStore[target.id] = request.plotPoints.map((point) => ({ ...point }))
    }
    if (request.images) lakeImageStore[target.id] = [...request.images]
    if (request.lakeRiverEntries) {
      lakeRiverStore[target.id] = request.lakeRiverEntries.map((entry) => ({ ...entry }))
    }
  }
  if (request.moduleKey === 'reservoirs') {
    if (request.plotPoints) {
      reservoirPlotStore[target.id] = request.plotPoints.map((point) => ({ ...point }))
    }
    if (request.images?.[0]) reservoirImageStore[target.id] = request.images[0]
  }
}

const approveReview = () => {
  const request = activeReview.value
  if (!request || !isReviewPending(request.status)) return
  const isCityReview = request.status === '待市级审核'
  const nextStatus: ReviewStatus = isCityReview ? '待省级审核' : '已完成'
  const target = rows[request.moduleKey].find((row) => row.id === request.rowId)

  if (target) target.reviewStatus = nextStatus
  request.status = nextStatus
  request.reviewedAt = reviewTimestamp()
  request.reviewer = '陈志远'
  request.comment = reviewComment.value.trim() ||
    (isCityReview ? '市级审核通过，提交省级审核' : '省级审核通过')

  if (isCityReview) {
    appendReviewHistory(request, '审核通过')
    reviewDialogOpen.value = false
    showToast(`${request.moduleLabel}市级审核通过，已提交省级审核`)
    return
  }

  applyReviewData(request)
  appendReviewHistory(request, '审核通过')
  reviewDialogOpen.value = false
  showToast(`${request.moduleLabel}省级审核通过，业务数据已更新`)
}

const rejectReview = () => {
  const request = activeReview.value
  if (!request || !isReviewPending(request.status)) return
  const comment = reviewComment.value.trim()
  if (!comment) {
    showToast('请填写驳回原因')
    return
  }
  const nextStatus: ReviewStatus = '审核驳回'
  const target = rows[request.moduleKey].find((row) => row.id === request.rowId)
  if (target) target.reviewStatus = nextStatus
  request.status = nextStatus
  request.reviewedAt = reviewTimestamp()
  request.reviewer = '陈志远'
  request.comment = comment
  appendReviewHistory(request, '审核驳回')
  reviewDialogOpen.value = false
  showToast(`${request.moduleLabel}申请已驳回`)
}

const submitReview = () => {
  if (reviewDecision.value === 'reject') {
    rejectReview()
    return
  }
  approveReview()
}

const applyReviewFilters = () => {
  appliedReviewSearchText.value = reviewSearchText.value.trim()
  appliedReviewModuleFilter.value = reviewModuleFilter.value
  appliedReviewStatusFilter.value = reviewStatusFilter.value
  reviewCurrentPage.value = 1
}

const resetReviewFilters = () => {
  reviewSearchText.value = ''
  reviewModuleFilter.value = '全部业务'
  reviewStatusFilter.value = '全部状态'
  applyReviewFilters()
}

watch([reviewSearchText, reviewModuleFilter, reviewStatusFilter], () => {
  reviewCurrentPage.value = 1
})
watch(reviewFilteredRequests, () => {
  if (reviewCurrentPage.value > reviewTotalPages.value) {
    reviewCurrentPage.value = reviewTotalPages.value
  }
})

const seedReservoirReview = rows.reservoirs.find((row) => row.id === 'rs-001')
if (seedReservoirReview) {
  const previousData = snapshotRow(seedReservoirReview)
  queueReview({
    moduleKey: 'reservoirs',
    action: 'edit',
    target: seedReservoirReview,
    previousData,
    proposedData: {
      ...previousData,
      capacity: '1.92 亿 m³',
      operationStatus: '良好',
      note: '补充 2026 年度注册登记复核信息',
    },
  })
  toastText.value = ''
}

const riverPointCoordinates = (x: number, y: number) => ({
  longitude: Number((73.5 + (x / 100) * 22.5).toFixed(4)),
  latitude: Number((48.4 - (y / 100) * 13.7).toFixed(4)),
})

const formatCoordinate = (value: number | string) => {
  const numericValue = Number(value)
  return Number.isFinite(numericValue) ? numericValue.toFixed(4) : '0.0000'
}

const syncRiverPointFromCoordinates = (point: RiverPlotPoint) => {
  const longitude = Number(point.longitude)
  const latitude = Number(point.latitude)
  if (
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude) ||
    longitude < 73.5 ||
    longitude > 96 ||
    latitude < 34.7 ||
    latitude > 48.4
  ) {
    return
  }
  point.x = Number(Math.max(1, Math.min(99, ((longitude - 73.5) / 22.5) * 100)).toFixed(2))
  point.y = Number(Math.max(1, Math.min(99, ((48.4 - latitude) / 13.7) * 100)).toFixed(2))
}

const createSeedRiverPoints = (rowId: string): RiverPlotPoint[] =>
  (sectionPlotSeeds[rowId] ?? sectionPlotSeeds['rv-001']).map(([x, y], index) => ({
    id: `${rowId}-point-${index + 1}`,
    x,
    y,
    ...riverPointCoordinates(x, y),
  }))

const createSeedLakePoints = (rowId: string): RiverPlotPoint[] =>
  (lakePlotSeeds[rowId] ?? lakePlotSeeds['lk-001']).map(([x, y], index) => ({
    id: `${rowId}-lake-point-${index + 1}`,
    x,
    y,
    ...riverPointCoordinates(x, y),
  }))

const syncRiverDivisionFromRegion = (value: string) => {
  const firstRegion = value.split(/[、；;,，]/u).map((item) => item.trim()).find(Boolean) ?? ''
  const parsed = parseAdministrativeDivision(firstRegion)
  riverDivision.corps = BINGTUAN_CORPS
  riverDivision.division = parsed.division
  riverDivision.regiment = ''
  riverDivision.company = ''
}

const splitRiverRegions = (value: string) =>
  [
    ...new Set(
      value
        .split(/[、；;,，]/u)
        .map((item) => parseAdministrativeDivision(item).division || item.trim())
        .filter(Boolean),
    ),
  ]

const riverRegionValues = computed(() => splitRiverRegions(riverForm.region))

const applyRiverRegionsSelection = (values: string[]) => {
  riverForm.region = splitRiverRegions(values.join('、')).join('、')
}

const resolveRiverHighestLevel = (
  name: string,
  code: string,
  fallback = '兵团级',
) =>
  String(
    rows['water-rivers'].find(
      (row) =>
        (code && String(row.code ?? '') === code) ||
        (name && String(row.name ?? '') === name),
    )?.level ?? fallback,
  )

const applyRiverDivisionSelection = (value: AdministrativeDivision) => {
  Object.assign(riverDivision, value)
  riverForm.region = value.division
}

const applyUserDivisionSelection = (value: AdministrativeDivision) => {
  Object.assign(userDivision, value)
  userForm.division = value.division
    ? formatAdministrativeDivision(
        [
          BINGTUAN_CORPS,
          value.division,
          value.regiment,
          value.company,
        ]
          .filter(Boolean)
          .join(' / '),
      )
    : ''
}

const toggleUserType = (userType: string) => {
  userForm.userTypes = userForm.userTypes.includes(userType)
    ? userForm.userTypes.filter((item) => item !== userType)
    : [...userForm.userTypes, userType]
}
const toggleAssociatedRole = (role: string) => {
  userForm.associatedRoles = userForm.associatedRoles.includes(role)
    ? userForm.associatedRoles.filter((item) => item !== role)
    : [...userForm.associatedRoles, role]
}

const resetRiverForm = (row?: AdminTableRow) => {
  Object.assign(riverForm, createDefaultRiverForm())
  syncRiverDivisionFromRegion(riverForm.region)
  riverImageFileName.value = ''
  riverPickerOpen.value = false
  riverPickerSearch.value = ''
  riverStep.value = 1

  if (!row) {
    riverForm.type = isRiverSectionEditor.value ? '河段' : '河流'
    riverPoints.value = []
    return
  }

  riverForm.name = String(row.name ?? '')
  riverForm.code = String(row.code ?? '')
  riverForm.sectionName = String(row.sectionName ?? '')
  riverForm.sectionCode = String(row.sectionCode ?? '')
  riverForm.classification = String(row.level ?? '兵团级')
  riverForm.highestLevel = isRiverSectionEditor.value
    ? resolveRiverHighestLevel(
        riverForm.name,
        riverForm.code,
        String(row.highestLevel ?? '兵团级'),
      )
    : riverForm.classification
  riverForm.region = splitRiverRegions(String(row.division ?? '')).join('、')
  syncRiverDivisionFromRegion(riverForm.region)
  riverForm.length = String(row.length ?? '').replace(/\s*km$/i, '')
  riverForm.contact = String(row.chief ?? '')
  riverForm.waterSystem = String(
    row.waterSystem ??
      (row.name === '塔里木河干流'
        ? '塔里木河水系'
        : row.name === '孔雀河'
          ? '孔雀河水系'
          : row.name === '乌伦古河'
            ? '乌伦古河水系'
            : '玛纳斯河水系'),
  )
  riverForm.start = String(
    row.start ??
      `${riverForm.sectionName.replace(/（.*?）/g, '') || riverForm.name}上游控制断面`,
  )
  riverForm.end = String(
    row.end ?? `${riverForm.sectionName.replace(/（.*?）/g, '') || riverForm.name}下游控制断面`,
  )
  riverForm.currentStatus = String(
    row.currentStatus ??
      `${riverForm.sectionName || riverForm.name}承担灌区输水、生态补水和岸线保护等功能。`,
  )
  riverForm.basinArea = String(row.basinArea ?? (row.id === 'rv-001' ? '5156' : ''))
    .replace(/\s*km²$/i, '')
    .replace(/,/g, '')
  riverForm.type = isRiverSectionEditor.value ? '河段' : '河流'
  riverForm.grade = String(row.grade ?? '干流')
  riverForm.crossCounty = String(row.crossCounty ?? '不跨界')
  riverForm.crossType = String(row.crossType ?? '两者都有')
  riverForm.crossBoundaryType = String(row.crossBoundaryType ?? '县界内')
  riverForm.department = String(row.department ?? '兵团河湖长制办公室')
  riverForm.phone = String(row.phone ?? '')
  riverForm.gaugeCount = String(row.gaugeCount ?? '')
  riverForm.annualRunoff = String(row.annualRunoff ?? '')
  riverForm.drySeasonRunoff = String(row.drySeasonRunoff ?? '')
  riverForm.leftTributaries = String(row.leftTributaries ?? '')
  riverForm.rightTributaries = String(row.rightTributaries ?? '')
  riverForm.treatmentTarget = String(
    row.treatmentTarget ?? '河畅、水清、岸绿、景美',
  )
  const nameSource = String(row.nameSource ?? '标准地名出版物')
  riverForm.nameSource = RIVER_NAME_SOURCE_OPTIONS.includes(nameSource)
    ? nameSource
    : '标准地名出版物'
  riverForm.nameSourceOther = String(row.nameSourceOther ?? '')
  riverForm.intervalRiverName = String(row.intervalRiverName ?? '')
  riverForm.alias = String(row.alias ?? '')
  riverForm.nameNote = String(row.nameNote ?? '')
  riverForm.sourceAttachmentName = String(row.sourceAttachmentName ?? '')
  riverForm.primaryBasin = String(
    row.primaryBasin ??
      riverForm.waterSystem.replace(/水系$/u, '流域'),
  )
  riverForm.plainRiverNetwork = String(row.plainRiverNetwork ?? '否')
  riverForm.riverBank = String(row.riverBank ?? '无法确定')
  riverForm.upperRiver = String(row.upperRiver ?? '')
  riverForm.upperRiverCode = String(row.upperRiverCode ?? '')
  const terminationType = String(row.terminationType ?? '汇入上一级河流')
  riverForm.terminationType =
    terminationType === '消失于沙漠'
      ? '消亡于沙漠'
      : RIVER_TERMINATION_OPTIONS.includes(terminationType)
        ? terminationType
        : '汇入上一级河流'
  riverForm.terminationTypeOther = String(row.terminationTypeOther ?? '')
  const sourceType = String(row.sourceType ?? '冰川融水')
  riverForm.sourceType = RIVER_SOURCE_TYPE_OPTIONS.includes(sourceType)
    ? sourceType
    : '冰川融水'
  riverForm.sourceTypeOther = String(row.sourceTypeOther ?? '')
  riverForm.sourceLongitude = isRiverLedgerEditor.value
    ? normalizeDmsInput(row.sourceLongitude)
    : String(row.sourceLongitude ?? '')
  riverForm.sourceLatitude = isRiverLedgerEditor.value
    ? normalizeDmsInput(row.sourceLatitude)
    : String(row.sourceLatitude ?? '')
  riverForm.sourceLocation = String(row.sourceLocation ?? row.start ?? '')
  riverForm.mouthLongitude = isRiverLedgerEditor.value
    ? normalizeDmsInput(row.mouthLongitude)
    : String(row.mouthLongitude ?? '')
  riverForm.mouthLatitude = isRiverLedgerEditor.value
    ? normalizeDmsInput(row.mouthLatitude)
    : String(row.mouthLatitude ?? '')
  riverForm.mouthLocation = String(row.mouthLocation ?? row.end ?? '')
  riverForm.fillingUnit = String(row.fillingUnit || '兵团河湖长制办公室')
  riverForm.reviewer = String(row.reviewer || riverForm.reviewer)
  riverForm.reviewerPhone = String(row.reviewerPhone || riverForm.reviewerPhone)
  riverForm.reviewerOrg = String(row.reviewerOrg || riverForm.reviewerOrg)
  riverForm.reviewDate = String(row.reviewDate || riverForm.reviewDate)
  riverForm.reporter = String(row.reporter || riverForm.reporter)
  riverForm.reporterPhone = String(row.reporterPhone || riverForm.reporterPhone)
  riverForm.reporterOrg = String(
    row.reporterOrg || row.fillingUnit || riverForm.reporterOrg,
  )
  riverForm.reportDate = String(row.reportDate || riverForm.reportDate)
  riverForm.submitLeader = String(row.submitLeader || riverForm.submitLeader)
  riverForm.submitDate = String(row.submitDate || riverForm.submitDate)
  riverForm.note = String(row.note ?? '')

  const storedPoints = riverPlotStore[row.id]
  riverPoints.value = storedPoints
    ? storedPoints.map((point) => ({ ...point }))
    : createSeedRiverPoints(row.id)
}

const openRiverPicker = () => {
  if (isReadonly.value || modalMode.value === 'edit') return
  riverPickerOpen.value = !riverPickerOpen.value
  if (riverPickerOpen.value) riverPickerSearch.value = ''
}

const closeRiverPickerOnFocusOut = (event: FocusEvent) => {
  const container = event.currentTarget as HTMLElement
  const nextTarget = event.relatedTarget as Node | null
  if (nextTarget && container.contains(nextTarget)) return
  riverPickerOpen.value = false
}

const selectRiverSectionRiver = (option: RiverPickerOption) => {
  riverForm.name = option.name
  riverForm.code = option.code
  riverForm.waterSystem = option.waterSystem
  riverForm.highestLevel =
    option.level ?? resolveRiverHighestLevel(option.name, option.code)
  riverPickerOpen.value = false
  riverPickerSearch.value = ''
}

const openLakePicker = () => {
  if (isReadonly.value) return
  lakePickerOpen.value = !lakePickerOpen.value
  if (lakePickerOpen.value) lakePickerSearch.value = ''
}

const closeLakePickerOnFocusOut = (event: FocusEvent) => {
  const container = event.currentTarget as HTMLElement
  const nextTarget = event.relatedTarget as Node | null
  if (nextTarget && container.contains(nextTarget)) return
  lakePickerOpen.value = false
}

const selectLakeSectionLake = (option: RiverPickerOption) => {
  lakeForm.name = option.name
  lakeForm.code = option.code
  lakeForm.classification = option.level || lakeForm.classification
  lakePickerOpen.value = false
  lakePickerSearch.value = ''
}

const resetLakeForm = (row?: AdminTableRow) => {
  Object.assign(lakeForm, createDefaultLakeForm())
  syncLakeDivisionFromRegion(lakeForm.region)
  lakeStep.value = 1

  if (!row) {
    lakePoints.value = []
    lakeRiverEntries.value = [createLakeRiverEntry()]
    return
  }

  Object.assign(lakeForm, lakeMetricSeeds[row.id] ?? {})
  lakeForm.name = String(row.name ?? '')
  lakeForm.code = String(row.code ?? '')
  lakeForm.sectionName = String(row.sectionName ?? '')
  lakeForm.sectionCode = String(row.sectionCode ?? '')
  lakeForm.classification = String(row.level ?? '兵团级')
  lakeForm.region = String(row.division ?? '')
  syncLakeDivisionFromRegion(lakeForm.region)
  lakeForm.primaryBasin = String(row.primaryBasin ?? lakeForm.primaryBasin)
  lakeForm.waterArea = String(row.area ?? '').replace(/\s*km²$/i, '')
  lakeForm.waterSystem = String(row.waterSystem ?? lakeForm.waterSystem)
  lakeForm.grade = String(row.grade ?? lakeForm.grade)
  lakeForm.normalLevel = String(row.normalLevel ?? lakeForm.normalLevel)
  lakeForm.minimumLevel = String(row.minimumLevel ?? lakeForm.minimumLevel)
  lakeForm.catchmentArea = String(row.catchmentArea ?? lakeForm.catchmentArea)
  lakeForm.averageDepth = String(row.averageDepth ?? lakeForm.averageDepth)
  lakeForm.maximumDepth = String(row.maximumDepth ?? lakeForm.maximumDepth)
  lakeForm.volume = String(row.volume ?? lakeForm.volume)
  lakeForm.treatmentTarget = String(row.treatmentTarget ?? lakeForm.treatmentTarget)
  lakeForm.currentStatus = String(row.currentStatus ?? lakeForm.currentStatus)
  lakeForm.crossBoundary = String(row.crossBoundary ?? lakeForm.crossBoundary)
  lakeForm.crossBoundaryType = String(row.crossBoundaryType ?? lakeForm.crossBoundaryType)
  lakeForm.alias = String(row.alias ?? '')
  lakeForm.nameNote = String(row.nameNote ?? '')
  lakeForm.inflowRiverName = String(row.inflowRiverName ?? '')
  lakeForm.inflowRiverCode = String(row.inflowRiverCode ?? '')
  lakeForm.outflowRiverName = String(row.outflowRiverName ?? '')
  lakeForm.outflowRiverCode = String(row.outflowRiverCode ?? '')
  const nameSource = String(row.nameSource ?? '标准地名出版物')
  const normalizedNameSource =
    nameSource === '地方志资料'
      ? '地方志'
      : nameSource === '水利普查成果'
        ? '第一次全国水利普查'
        : nameSource === '参照离湖泊最近的乡镇或村庄名称命名'
          ? '参照最近乡镇或村庄命名'
          : nameSource === '省级行政区简称加湖泊编码命名'
            ? '省级简称加湖泊编码命名'
        : nameSource
  lakeForm.nameSource = LAKE_NAME_SOURCE_OPTIONS.includes(normalizedNameSource)
    ? normalizedNameSource
    : '标准地名出版物'
  lakeForm.nameSourceOther = String(row.nameSourceOther ?? '')
  lakeForm.waterTaste = String(row.waterTaste ?? '淡水湖')
  lakeForm.iceLake = String(row.iceLake ?? '否')
  const iceType = String(row.iceType ?? '其他')
  lakeForm.iceType = ['冰碛阻塞湖', '冰川阻塞湖', '其他'].includes(iceType)
    ? iceType
    : '其他'
  lakeForm.fillingUnit = String(row.fillingUnit || '兵团河湖长制办公室')
  lakeForm.reviewer = String(row.reviewer || lakeForm.reviewer)
  lakeForm.reviewerPhone = String(row.reviewerPhone || lakeForm.reviewerPhone)
  lakeForm.reviewerOrg = String(row.reviewerOrg || lakeForm.reviewerOrg)
  lakeForm.reviewDate = String(row.reviewDate || lakeForm.reviewDate)
  lakeForm.reporter = String(row.reporter || lakeForm.reporter)
  lakeForm.reporterPhone = String(row.reporterPhone || lakeForm.reporterPhone)
  lakeForm.reporterOrg = String(
    row.reporterOrg || row.fillingUnit || lakeForm.reporterOrg,
  )
  lakeForm.reportDate = String(row.reportDate || lakeForm.reportDate)
  lakeForm.submitLeader = String(row.submitLeader || lakeForm.submitLeader)
  lakeForm.submitDate = String(row.submitDate || lakeForm.submitDate)
  lakeForm.note = String(row.note ?? '')
  lakeForm.attachmentName = String(row.attachmentName ?? '')
  lakeForm.currentStatus =
    lakeForm.currentStatus || `${row.name}承担区域调蓄、生态补水和水生境维护功能。`
  lakeForm.images = lakeImageStore[row.id]
    ? [...lakeImageStore[row.id]]
    : [riverImageFallback]

  const storedPoints = lakePlotStore[row.id]
  lakePoints.value = storedPoints
    ? storedPoints.map((point) => ({ ...point }))
    : createSeedLakePoints(row.id)
  if (!lakeForm.centerLongitude || !lakeForm.centerLatitude) {
    lakeForm.centerLongitude = formatCoordinate(lakePoints.value[0]?.longitude ?? 84.1024)
    lakeForm.centerLatitude = formatCoordinate(lakePoints.value[0]?.latitude ?? 41.8635)
  }
  lakeForm.longitudeText = formatDmsCoordinate(lakeForm.centerLongitude)
  lakeForm.latitudeText = formatDmsCoordinate(lakeForm.centerLatitude)

  const storedEntries = lakeRiverStore[row.id]
  lakeRiverEntries.value = storedEntries
    ? storedEntries.map((entry) => ({ ...entry }))
    : createSeedLakeRiverEntries(row)
  const seededInflow = lakeRiverEntries.value.find((entry) => entry.type === '入湖')
  const seededOutflow = lakeRiverEntries.value.find((entry) => entry.type === '出湖')
  lakeForm.inflowRiverName =
    lakeForm.inflowRiverName || String(row.inflowRiverName ?? seededInflow?.name ?? '')
  lakeForm.inflowRiverCode =
    lakeForm.inflowRiverCode || String(row.inflowRiverCode ?? seededInflow?.code ?? '')
  lakeForm.outflowRiverName =
    lakeForm.outflowRiverName || String(row.outflowRiverName ?? seededOutflow?.name ?? '')
  lakeForm.outflowRiverCode =
    lakeForm.outflowRiverCode || String(row.outflowRiverCode ?? seededOutflow?.code ?? '')
}

const reservoirSeedDetails: Record<string, Partial<ReservoirFormState>> = {
  'rs-001': {
    relatedRiver: '塔里木河干流',
    address: '第二师31团',
    builtAt: '1960-08',
    scale: '大型水库',
    crossBoundary: '否',
    designFloodLevel: '886.20',
    checkFloodLevel: '887.10',
    totalCapacity: '18600',
    floodCapacity: '3200',
    normalLevel: '883.50',
    benefitCapacity: '13800',
    deadLevel: '874.30',
    deadCapacity: '460',
    regulationMode: '拦河式水库',
    minimumDischarge: '12.50',
    catchmentArea: '1240',
    managementUnit: '第二师水利工程管理服务中心',
    supplyRange: '第二师31团、33团灌区及生态补水区',
  },
  'rs-002': {
    relatedRiver: '塔里木河干流',
    address: '第二师34团',
    builtAt: '1972-05',
    scale: '大型水库',
    crossBoundary: '是',
    designFloodLevel: '848.60',
    checkFloodLevel: '849.20',
    totalCapacity: '12800',
    floodCapacity: '2100',
    normalLevel: '846.80',
    benefitCapacity: '9800',
    deadLevel: '838.00',
    deadCapacity: '320',
    regulationMode: '平原水库',
    minimumDischarge: '8.00',
    catchmentArea: '1680',
    managementUnit: '第二师塔里木河管理处',
    supplyRange: '第二师34团、35团灌区',
  },
  'rs-003': {
    relatedRiver: '玛纳斯河',
    address: '第六师五家渠市',
    builtAt: '1953-06',
    scale: '中型水库',
    crossBoundary: '否',
    designFloodLevel: '527.40',
    checkFloodLevel: '528.10',
    totalCapacity: '5600',
    floodCapacity: '920',
    normalLevel: '525.80',
    benefitCapacity: '4380',
    deadLevel: '519.20',
    deadCapacity: '180',
    regulationMode: '引水注入式',
    minimumDischarge: '4.50',
    catchmentArea: '860',
    managementUnit: '第六师水利工程管理服务中心',
    supplyRange: '五家渠市城区及101团、102团灌区',
  },
  'rs-004': {
    relatedRiver: '玛纳斯河',
    address: '博乐市',
    builtAt: '1963-10',
    scale: '小（一）型',
    crossBoundary: '否',
    designFloodLevel: '486.00',
    checkFloodLevel: '486.33',
    totalCapacity: '287',
    floodCapacity: '25',
    normalLevel: '486.00',
    benefitCapacity: '165',
    deadLevel: '475.60',
    deadCapacity: '1',
    regulationMode: '拦河式水库',
    minimumDischarge: '66',
    catchmentArea: '1.5',
    managementUnit: '第五师双河市水利工程管理服务中心',
    supplyRange: '第五师89团、86团中心团场和地区',
  },
  'rs-005': {
    relatedRiver: '乌伦古河',
    address: '第十师188团',
    builtAt: '1988-09',
    scale: '小型水库',
    crossBoundary: '否',
    designFloodLevel: '612.40',
    checkFloodLevel: '613.00',
    totalCapacity: '860',
    floodCapacity: '120',
    normalLevel: '610.80',
    benefitCapacity: '680',
    deadLevel: '602.60',
    deadCapacity: '35',
    regulationMode: '引水注入式',
    minimumDischarge: '2.50',
    catchmentArea: '340',
    managementUnit: '第十师188团水利管理站',
    supplyRange: '第十师188团灌区',
  },
  'rs-006': {
    relatedRiver: '塔里木河干流',
    address: '第一师12团',
    builtAt: '1999-04',
    scale: '小型水库',
    crossBoundary: '否',
    designFloodLevel: '1013.50',
    checkFloodLevel: '1014.10',
    totalCapacity: '520',
    floodCapacity: '90',
    normalLevel: '1011.80',
    benefitCapacity: '390',
    deadLevel: '1005.30',
    deadCapacity: '22',
    regulationMode: '平原水库',
    minimumDischarge: '3.00',
    catchmentArea: '215',
    managementUnit: '第一师12团水利管理站',
    supplyRange: '第一师12团灌区',
  },
}

const parseReservoirCapacity = (value: unknown) => {
  const text = String(value ?? '').trim()
  const numericValue = Number.parseFloat(text.replace(/,/g, ''))
  if (!Number.isFinite(numericValue)) return ''
  if (text.includes('亿')) return String(Math.round(numericValue * 10000))
  return String(numericValue)
}

const formatReservoirCapacity = (value: string) => {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue) || numericValue <= 0) return '待完善'
  return numericValue >= 10000
    ? `${(numericValue / 10000).toFixed(2)} 亿 m³`
    : `${numericValue.toLocaleString('zh-CN')} 万 m³`
}

const resetReservoirForm = (row?: AdminTableRow) => {
  Object.assign(reservoirForm, createDefaultReservoirForm())
  syncReservoirDivisionFromRegion(reservoirForm.region)
  reservoirStep.value = 1
  reservoirImageFileName.value = ''

  if (!row) {
    reservoirPoints.value = []
    return
  }

  Object.assign(reservoirForm, reservoirSeedDetails[row.id] ?? {})
  reservoirForm.name = String(row.name ?? '')
  reservoirForm.registrationNo = String(row.registrationNo ?? '')
  reservoirForm.region = String(row.division ?? '')
  syncReservoirDivisionFromRegion(reservoirForm.region)
  reservoirForm.relatedRiver = String(row.relatedRiver ?? reservoirForm.relatedRiver ?? '')
  reservoirForm.scale = normalizeReservoirScale(String(row.scale ?? reservoirForm.scale))
  reservoirForm.classification = String(row.level ?? '师级')
  reservoirForm.reservoirType = `${String(row.topography ?? '山区')}水库`
  reservoirForm.floodControl = String(row.floodControl ?? '否')
  reservoirForm.totalCapacity = parseReservoirCapacity(row.capacity) || reservoirForm.totalCapacity
  reservoirForm.currentStatus =
    reservoirForm.currentStatus ||
    `${reservoirForm.name}承担区域灌溉供水、防洪调蓄和生态补水任务。`
  reservoirForm.image = reservoirImageStore[row.id] ?? reservoirForm.image

  const storedPoints = reservoirPlotStore[row.id]
  reservoirPoints.value = storedPoints
    ? storedPoints.map((point) => ({ ...point }))
    : createSeedLakePoints(row.id)
}

const resetRoleForm = (row?: AdminTableRow) => {
  form.name = String(row?.roleName ?? '')
  form.code = String(row?.roleCode ?? '')
  form.status = String(row?.status ?? '启用')
  form.note = String(row?.remark ?? '')
  roleForm.dataScope = String(row?.dataScope ?? '全部数据')
  if (row) {
    const storedPermissions = String(row.permissionKeys ?? '')
      .split(',')
      .filter(Boolean)
    rolePermissionSelection.value =
      row.permissionProfile === 'custom'
        ? storedPermissions
        : [...(ROLE_PERMISSION_SEEDS[String(row.roleCode ?? '')] ?? [])]
  } else {
    rolePermissionSelection.value = []
  }
  rolePermissionExpanded.value = ROLE_PERMISSION_GROUPS.map((group) => group.id)
}

const toggleRolePermissionNode = (permissionId: string) => {
  rolePermissionSelection.value = rolePermissionSelection.value.includes(permissionId)
    ? rolePermissionSelection.value.filter((item) => item !== permissionId)
    : [...rolePermissionSelection.value, permissionId]
}

const isRolePermissionGroupChecked = (group: RolePermissionGroup) =>
  group.children.every((item) => rolePermissionSelection.value.includes(item.id))
const isRolePermissionGroupIndeterminate = (group: RolePermissionGroup) => {
  const selectedCount = group.children.filter((item) =>
    rolePermissionSelection.value.includes(item.id),
  ).length
  return selectedCount > 0 && selectedCount < group.children.length
}
const toggleRolePermissionGroup = (group: RolePermissionGroup) => {
  const groupIds = group.children.map((item) => item.id)
  if (isRolePermissionGroupChecked(group)) {
    rolePermissionSelection.value = rolePermissionSelection.value.filter(
      (item) => !groupIds.includes(item),
    )
    return
  }
  rolePermissionSelection.value = Array.from(
    new Set([...rolePermissionSelection.value, ...groupIds]),
  )
}
const toggleRolePermissionExpanded = (groupId: string) => {
  rolePermissionExpanded.value = rolePermissionExpanded.value.includes(groupId)
    ? rolePermissionExpanded.value.filter((item) => item !== groupId)
    : [...rolePermissionExpanded.value, groupId]
}

const resetUserForm = (row?: AdminTableRow) => {
  Object.assign(userForm, createDefaultUserForm())
  if (row) {
    userForm.name = String(row.name ?? '')
    userForm.account = String(row.account ?? '')
    userForm.password = ''
    userForm.userCategory = String(row.userCategory ?? '河湖长用户')
    userForm.associatedRoles = String(
      row.associatedRoles ?? '',
    )
      .split(/[、,，]/u)
      .map((item) => item.trim())
      .filter((item) => USER_ASSOCIATED_ROLE_OPTIONS.includes(item))
    userForm.level = String(row.level ?? '')
    userForm.position = String(row.position ?? '')
    userForm.userTypes = String(row.userType ?? row.role ?? '河长')
      .split(/[、,，]/u)
      .map((item) => item.trim())
      .filter(Boolean)
    userForm.phone = String(row.phone ?? '')
    userForm.status = String(row.status ?? '启用')
    userForm.division = String(row.division ?? '')
  }
  const parsedDivision = parseAdministrativeDivision(userForm.division)
  userDivision.corps = BINGTUAN_CORPS
  userDivision.division = parsedDivision.division
  userDivision.regiment = parsedDivision.regiment
  userDivision.company = parsedDivision.company
}

const openCreate = () => {
  modalMode.value = 'create'
  editingId.value = ''
  form.name = ''
  form.code = ''
  form.status = '启用'
  form.note = ''
  if (isRoleEditor.value) resetRoleForm()
  if (isUserEditor.value) resetUserForm()
  if (isRiverEditor.value) resetRiverForm()
  if (isLakeEditor.value) resetLakeForm()
  if (isReservoirEditor.value) resetReservoirForm()
  if (isStructuredEditor.value) captureStructuredFormBaseline()
  modalOpen.value = true
}

const openRow = (row: AdminTableRow, mode: 'edit' | 'view') => {
  if (mode === 'edit' && isReviewPending(row.reviewStatus)) {
    showToast('该数据正在审核中，暂不能编辑')
    return
  }
  modalMode.value = mode
  editingId.value = row.id
  if (isUserEditor.value) {
    resetUserForm(row)
  } else if (isRoleEditor.value) {
    resetRoleForm(row)
  } else if (isRiverEditor.value) {
    resetRiverForm(row)
  } else if (isLakeEditor.value) {
    resetLakeForm(row)
  } else if (isReservoirEditor.value) {
    resetReservoirForm(row)
  } else {
    form.name = String(row[config.value.nameKey] ?? '')
    form.code = String(row[config.value.codeKey] ?? '')
    form.status = String(row.status ?? '启用')
    form.note = ''
  }
  if (isStructuredEditor.value) captureStructuredFormBaseline()
  modalOpen.value = true
}

const managementTargetName = (row: AdminTableRow | null) =>
  String(row?.sectionName || row?.name || '未命名对象')
const managementTargetType = (_row: AdminTableRow | null) => {
  if (isRiverSectionEditor.value) return '河段'
  if (isLakeSectionEditor.value) return '湖片'
  if (isReservoirEditor.value) return '水库'
  return '河湖'
}
const managementTargetCode = (row: AdminTableRow | null) =>
  String(row?.sectionCode || row?.registrationNo || row?.code || '')

const personnelBindingFor = (rowId: string): PersonnelBinding =>
  personnelBindings[rowId] ?? { chiefs: [], patrols: [] }

const openPersonnel = (row: AdminTableRow) => {
  personnelRiver.value = row
  personnelChiefSearch.value = ''
  personnelChiefLevelFilter.value = '全部级别'
  personnelPatrolSearch.value = ''
  const binding = personnelBindingFor(row.id)
  selectedChiefIds.value = [...binding.chiefs]
  selectedPatrolIds.value = [...binding.patrols]
  personnelOpen.value = true
}

const addPersonnelBinding = (userId: string, role: 'chief' | 'patrol') => {
  if (role === 'chief') {
    selectedPatrolIds.value = selectedPatrolIds.value.filter((id) => id !== userId)
    if (!selectedChiefIds.value.includes(userId)) {
      selectedChiefIds.value = [...selectedChiefIds.value, userId]
    }
    return
  }
  selectedChiefIds.value = selectedChiefIds.value.filter((id) => id !== userId)
  if (!selectedPatrolIds.value.includes(userId)) {
    selectedPatrolIds.value = [...selectedPatrolIds.value, userId]
  }
}

const removePersonnelBinding = (userId: string, role: 'chief' | 'patrol') => {
  if (role === 'chief') {
    selectedChiefIds.value = selectedChiefIds.value.filter((id) => id !== userId)
    return
  }
  selectedPatrolIds.value = selectedPatrolIds.value.filter((id) => id !== userId)
}

const savePersonnelBinding = () => {
  if (!personnelRiver.value) return
  const row = personnelRiver.value
  personnelBindings[row.id] = {
    chiefs: [...selectedChiefIds.value],
    patrols: [...selectedPatrolIds.value],
  }
  row.chief =
    selectedChiefUsers.value.map((user) => String(user.name)).join('、') || '待落实'
  showToast('河湖长和巡河人员绑定已保存')
  personnelOpen.value = false
}

const syncPublicSignPointFromForm = () => {
  publicSignPoint.value.longitude = publicSignForm.longitude
  publicSignPoint.value.latitude = publicSignForm.latitude
  syncRiverPointFromCoordinates(publicSignPoint.value)
}

const syncPublicSignRegion = () => {
  publicSignForm.region = publicSignDivision.division
    ? formatAdministrativeDivision(
        [
          publicSignDivision.corps,
          publicSignDivision.division,
          publicSignDivision.regiment,
          publicSignDivision.company,
        ]
          .filter(Boolean)
          .join(' / '),
      )
    : ''
}

const applyPublicSignDivisionSelection = (value: AdministrativeDivision) => {
  Object.assign(publicSignDivision, value)
  syncPublicSignRegion()
}

const openPublicSign = (row: AdminTableRow) => {
  publicSignRiver.value = row
  publicSignImageName.value = ''
  Object.assign(
    publicSignForm,
    publicSignStore[row.id] ?? {
      ...createDefaultPublicSignForm(),
      code: `BT-GSP-${String(row.id).replace(/\D/g, '').padStart(6, '0')}`,
      name: `${managementTargetName(row)}河湖长公示牌`,
      region: String(row.division ?? ''),
      managementUnit: String(
        row.department || row.managementUnit || '兵团河湖长制办公室',
      ),
      contact: String(row.chief || row.contact || ''),
    },
  )
  Object.assign(
    publicSignDivision,
    parseAdministrativeDivision(publicSignForm.region || String(row.division ?? '')),
  )
  syncPublicSignRegion()
  syncPublicSignPointFromForm()
  publicSignOpen.value = true
}

const addPublicSignPoint = (event: MouseEvent) => {
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const x = Number((((event.clientX - rect.left) / rect.width) * 100).toFixed(2))
  const y = Number((((event.clientY - rect.top) / rect.height) * 100).toFixed(2))
  if (x < 1 || x > 99 || y < 1 || y > 99) return
  const coordinates = riverPointCoordinates(x, y)
  publicSignPoint.value = {
    id: 'public-sign-point',
    x,
    y,
    longitude: coordinates.longitude,
    latitude: coordinates.latitude,
  }
  publicSignForm.longitude = formatCoordinate(coordinates.longitude)
  publicSignForm.latitude = formatCoordinate(coordinates.latitude)
}

const handlePublicSignImageChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  publicSignImageName.value = file.name
  const reader = new FileReader()
  reader.onload = () => {
    publicSignForm.image = String(reader.result ?? riverImageFallback)
  }
  reader.readAsDataURL(file)
  input.value = ''
}

const validatePublicSign = () => {
  const longitude = Number(publicSignForm.longitude)
  const latitude = Number(publicSignForm.latitude)
  if (
    !publicSignDivision.corps ||
    !publicSignDivision.division ||
    !publicSignDivision.regiment ||
    !publicSignDivision.company
  ) {
    showToast('请完整选择兵团、师、团、连行政区划')
    return false
  }
  if (
    !publicSignForm.code.trim() ||
    !publicSignForm.name.trim() ||
    !publicSignForm.region.trim() ||
    !publicSignForm.managementUnit.trim() ||
    !publicSignForm.contact.trim() ||
    !publicSignForm.phone.trim()
  ) {
    showToast('请完整填写公示牌必填信息')
    return false
  }
  if (
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude) ||
    longitude < 73.5 ||
    longitude > 96 ||
    latitude < 34.7 ||
    latitude > 48.4
  ) {
    showToast('请选择或填写有效的公示牌经纬度')
    return false
  }
  return true
}

const savePublicSign = () => {
  if (!publicSignRiver.value || !validatePublicSign()) return
  syncPublicSignRegion()
  publicSignStore[publicSignRiver.value.id] = {
    ...publicSignForm,
    longitude: formatCoordinate(publicSignForm.longitude),
    latitude: formatCoordinate(publicSignForm.latitude),
  }
  showToast('公示牌设置已保存')
  publicSignOpen.value = false
}

const validateRiverBasics = () => {
  if (!riverForm.name.trim() || !riverForm.code.trim()) {
    showToast(
      isRiverSectionEditor.value
        ? '请填写所属河流名称和河流编码'
        : '请填写河流名称和河流编码',
    )
    return false
  }
  if (isRiverLedgerEditor.value) {
    if (!riverForm.classification.trim()) {
      showToast('请选择管理级别')
      return false
    }
  }
  if (isRiverSectionEditor.value && (!riverForm.sectionName.trim() || !riverForm.sectionCode.trim())) {
    showToast('请填写河段名称和河段编码')
    return false
  }
  return true
}

const goToRiverStep = (step: 1 | 2) => {
  if (step === 2 && !validateRiverBasics()) return
  riverStep.value = step
}

const addRiverPointManually = () => {
  riverPoints.value.push({
    id: `point-${Date.now()}-${riverPoints.value.length + 1}`,
    x: 50,
    y: 50,
    longitude: '',
    latitude: '',
  })
}

const removeRiverPoint = (pointId: string) => {
  riverPoints.value = riverPoints.value.filter((point) => point.id !== pointId)
}

const clearRiverPoints = () => {
  riverPoints.value = []
}

const handleRiverImageChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  riverImageFileName.value = file.name
  const reader = new FileReader()
  reader.onload = () => {
    riverForm.image = String(reader.result ?? riverImageFallback)
  }
  reader.readAsDataURL(file)
}

const handleRiverAttachmentChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  riverForm.sourceAttachmentName = input.files?.[0]?.name ?? ''
}

const saveRiverForm = () => {
  if (!validateRiverBasics()) return
  const isLedger = isRiverLedgerEditor.value
  if (riverPoints.value.length < 2) {
    showToast(`请至少标记 2 个${isLedger ? '河流' : '河段'}坐标点`)
    riverStep.value = 2
    return
  }
  const invalidPoint = riverPoints.value.some((point) => {
    const longitude = Number(point.longitude)
    const latitude = Number(point.latitude)
    return (
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < 73.5 ||
      longitude > 96 ||
      latitude < 34.7 ||
      latitude > 48.4
    )
  })
  if (invalidPoint) {
    showToast('请填写有效的经纬度坐标')
    riverStep.value = 2
    return
  }

  const nextPointSnapshot = riverPoints.value.map((point) => ({
    ...point,
    longitude: Number(point.longitude),
    latitude: Number(point.latitude),
  }))
  const sourceLongitude = isLedger
    ? String(parseDmsCoordinate(riverForm.sourceLongitude) ?? '')
    : riverForm.sourceLongitude
  const sourceLatitude = isLedger
    ? String(parseDmsCoordinate(riverForm.sourceLatitude) ?? '')
    : riverForm.sourceLatitude
  const mouthLongitude = isLedger
    ? String(parseDmsCoordinate(riverForm.mouthLongitude) ?? '')
    : riverForm.mouthLongitude
  const mouthLatitude = isLedger
    ? String(parseDmsCoordinate(riverForm.mouthLatitude) ?? '')
    : riverForm.mouthLatitude
  if (modalMode.value === 'create') {
    const rowId = `${moduleKey.value}-${Date.now()}`
    const nextRow: AdminTableRow = {
      id: rowId,
      name: riverForm.name.trim(),
      code: riverForm.code.trim(),
      sectionName: isRiverSectionEditor.value
        ? riverForm.sectionName.trim()
        : `${riverForm.name.trim()}河段`,
      sectionCode: isRiverSectionEditor.value ? riverForm.sectionCode.trim() : '',
      length: `${riverForm.length || '0'} km`,
      chief: riverForm.contact || '待落实',
      division: riverForm.region || '待完善',
      level: riverForm.classification,
      highestLevel: riverForm.highestLevel,
      waterSystem: riverForm.waterSystem,
      basinArea: riverForm.basinArea ? `${riverForm.basinArea} km²` : '待完善',
      grade: riverForm.grade,
      start: isLedger ? riverForm.sourceLocation : riverForm.start,
      end: isLedger ? riverForm.mouthLocation : riverForm.end,
      sourceLongitude,
      sourceLatitude,
      sourceLongitudeDms: isLedger ? riverForm.sourceLongitude : '',
      sourceLatitudeDms: isLedger ? riverForm.sourceLatitude : '',
      mouthLongitude,
      mouthLatitude,
      mouthLongitudeDms: isLedger ? riverForm.mouthLongitude : '',
      mouthLatitudeDms: isLedger ? riverForm.mouthLatitude : '',
      crossCounty: riverForm.crossCounty,
      crossType: riverForm.crossType,
      crossBoundaryType: riverForm.crossBoundaryType,
      department: riverForm.department,
      contact: riverForm.contact,
      phone: riverForm.phone,
      gaugeCount: riverForm.gaugeCount,
      annualRunoff: riverForm.annualRunoff,
      drySeasonRunoff: riverForm.drySeasonRunoff,
      leftTributaries: riverForm.leftTributaries,
      rightTributaries: riverForm.rightTributaries,
      treatmentTarget: riverForm.treatmentTarget,
      currentStatus: riverForm.currentStatus,
      nameSource: riverForm.nameSource,
      nameSourceOther: riverForm.nameSourceOther,
      intervalRiverName: riverForm.intervalRiverName,
      alias: riverForm.alias,
      nameNote: riverForm.nameNote,
      sourceAttachmentName: riverForm.sourceAttachmentName,
      primaryBasin: riverForm.primaryBasin,
      plainRiverNetwork: riverForm.plainRiverNetwork,
      riverBank: riverForm.riverBank,
      upperRiver: riverForm.upperRiver,
      upperRiverCode: riverForm.upperRiverCode,
      terminationType: riverForm.terminationType,
      terminationTypeOther: riverForm.terminationTypeOther,
      sourceType: riverForm.sourceType,
      sourceTypeOther: riverForm.sourceTypeOther,
      sourceLocation: riverForm.sourceLocation,
      mouthLocation: riverForm.mouthLocation,
      fillingUnit: isLedger ? riverForm.reporterOrg : riverForm.fillingUnit,
      reporter: riverForm.reporter,
      reporterPhone: riverForm.reporterPhone,
      reporterOrg: riverForm.reporterOrg,
      reportDate: riverForm.reportDate,
      reviewer: riverForm.reviewer,
      reviewerPhone: riverForm.reviewerPhone,
      reviewerOrg: riverForm.reviewerOrg,
      reviewDate: riverForm.reviewDate,
      submitLeader: riverForm.submitLeader,
      submitDate: riverForm.submitDate,
      note: riverForm.note,
    }
    rows[moduleKey.value].unshift(nextRow)
    riverPlotStore[rowId] = nextPointSnapshot
    currentPage.value = 1
    queueReview({
      moduleKey: moduleKey.value as ReviewModuleKey,
      action: 'create',
      target: nextRow,
      proposedData: snapshotRow(nextRow),
      plotPoints: nextPointSnapshot,
    })
  } else {
    const target = currentRows.value.find((row) => row.id === editingId.value)
    if (target) {
      if (isReviewPending(target.reviewStatus)) {
        showToast('该数据正在审核中，暂不能重复编辑')
        modalOpen.value = false
        return
      }
      const reviewAction = resolveEditReviewAction(
        moduleKey.value as ReviewModuleKey,
        target.id,
      )
      const previousData = {
        ...structuredFormBaseline.value,
        ...snapshotRow(target),
      }
      target.name = riverForm.name.trim()
      target.code = riverForm.code.trim()
      if (isRiverSectionEditor.value) {
        target.sectionName = riverForm.sectionName.trim()
        target.sectionCode = riverForm.sectionCode.trim()
      } else {
        target.sectionName = `${riverForm.name.trim()}河段`
      }
      target.length = `${riverForm.length || '0'} km`
      target.chief = riverForm.contact || '待落实'
      target.division = riverForm.region || '待完善'
      target.level = riverForm.classification
      target.highestLevel = riverForm.highestLevel
      target.waterSystem = riverForm.waterSystem
      target.basinArea = riverForm.basinArea ? `${riverForm.basinArea} km²` : '待完善'
      target.grade = riverForm.grade
      target.start = isLedger ? riverForm.sourceLocation : riverForm.start
      target.end = isLedger ? riverForm.mouthLocation : riverForm.end
      target.sourceLongitude = sourceLongitude
      target.sourceLatitude = sourceLatitude
      target.sourceLongitudeDms = isLedger ? riverForm.sourceLongitude : ''
      target.sourceLatitudeDms = isLedger ? riverForm.sourceLatitude : ''
      target.mouthLongitude = mouthLongitude
      target.mouthLatitude = mouthLatitude
      target.mouthLongitudeDms = isLedger ? riverForm.mouthLongitude : ''
      target.mouthLatitudeDms = isLedger ? riverForm.mouthLatitude : ''
      target.crossCounty = riverForm.crossCounty
      target.crossType = riverForm.crossType
      target.crossBoundaryType = riverForm.crossBoundaryType
      target.department = riverForm.department
      target.contact = riverForm.contact
      target.phone = riverForm.phone
      target.gaugeCount = riverForm.gaugeCount
      target.annualRunoff = riverForm.annualRunoff
      target.drySeasonRunoff = riverForm.drySeasonRunoff
      target.leftTributaries = riverForm.leftTributaries
      target.rightTributaries = riverForm.rightTributaries
      target.treatmentTarget = riverForm.treatmentTarget
      target.currentStatus = riverForm.currentStatus
      target.nameSource = riverForm.nameSource
      target.nameSourceOther = riverForm.nameSourceOther
      target.intervalRiverName = riverForm.intervalRiverName
      target.alias = riverForm.alias
      target.nameNote = riverForm.nameNote
      target.sourceAttachmentName = riverForm.sourceAttachmentName
      target.primaryBasin = riverForm.primaryBasin
      target.plainRiverNetwork = riverForm.plainRiverNetwork
      target.riverBank = riverForm.riverBank
      target.upperRiver = riverForm.upperRiver
      target.upperRiverCode = riverForm.upperRiverCode
      target.terminationType = riverForm.terminationType
      target.terminationTypeOther = riverForm.terminationTypeOther
      target.sourceType = riverForm.sourceType
      target.sourceTypeOther = riverForm.sourceTypeOther
      target.sourceLocation = riverForm.sourceLocation
      target.mouthLocation = riverForm.mouthLocation
      target.fillingUnit = isLedger ? riverForm.reporterOrg : riverForm.fillingUnit
      target.reporter = riverForm.reporter
      target.reporterPhone = riverForm.reporterPhone
      target.reporterOrg = riverForm.reporterOrg
      target.reportDate = riverForm.reportDate
      target.reviewer = riverForm.reviewer
      target.reviewerPhone = riverForm.reviewerPhone
      target.reviewerOrg = riverForm.reviewerOrg
      target.reviewDate = riverForm.reviewDate
      target.submitLeader = riverForm.submitLeader
      target.submitDate = riverForm.submitDate
      target.note = riverForm.note
      const proposedData = snapshotRow(target)
      Object.assign(target, previousData)
      queueReview({
        moduleKey: moduleKey.value as ReviewModuleKey,
        action: reviewAction,
        target,
        previousData: reviewAction === 'edit' ? previousData : undefined,
        proposedData,
        plotPoints: nextPointSnapshot,
      })
    }
  }
  modalOpen.value = false
}

const saveReferenceDraft = () => {
  showToast('已暂存至本地')
}

const toggleRiverSourceType = (option: string, event: Event) => {
  const checked = (event.target as HTMLInputElement).checked
  riverForm.sourceType = checked ? option : ''
  if (!checked && option === '其他') riverForm.sourceTypeOther = ''
}

const validateLakeBasics = () => {
  if (!lakeForm.name.trim() || !lakeForm.code.trim()) {
    showToast('请填写湖泊名称和湖泊编码')
    return false
  }
  if (
    isLakeSectionEditor.value &&
    (!lakeForm.sectionName.trim() || !lakeForm.sectionCode.trim())
  ) {
    showToast('请填写湖片名称和湖片编号')
    return false
  }
  if (isLakeLedgerEditor.value) {
    if (
      !lakeForm.crossBoundaryType.trim() ||
      !lakeForm.region.trim() ||
      !lakeForm.waterArea.trim() ||
      !lakeForm.primaryBasin.trim() ||
      !lakeForm.waterSystem.trim() ||
      !lakeForm.waterTaste.trim() ||
      !lakeForm.iceLake.trim()
    ) {
      showToast('请完整填写湖泊属性、行政区和水系信息')
      return false
    }
    if (lakeForm.nameSource === '其他' && !lakeForm.nameSourceOther.trim()) {
      showToast('请补充湖泊名称来源依据')
      return false
    }
    const longitude = parseDmsCoordinate(lakeForm.longitudeText)
    const latitude = parseDmsCoordinate(lakeForm.latitudeText)
    if (longitude === null || latitude === null) {
      showToast('请按度分秒格式填写有效的湖泊经纬度')
      return false
    }
    const averageDepth = Number(lakeForm.averageDepth)
    const maximumDepth = Number(lakeForm.maximumDepth)
    if (
      !Number.isFinite(averageDepth) ||
      !Number.isFinite(maximumDepth) ||
      averageDepth < 0 ||
      maximumDepth < 0 ||
      !lakeForm.volume.trim()
    ) {
      showToast('请完整填写湖泊水深与容积')
      return false
    }
    if (averageDepth > maximumDepth) {
      showToast('平均水深不能大于最大水深')
      return false
    }
    if (
      !lakeForm.reporter.trim() ||
      !lakeForm.reporterPhone.trim() ||
      !lakeForm.reporterOrg.trim() ||
      !lakeForm.reportDate ||
      !lakeForm.reviewer.trim() ||
      !lakeForm.reviewerPhone.trim() ||
      !lakeForm.reviewerOrg.trim() ||
      !lakeForm.reviewDate ||
      !lakeForm.submitLeader.trim() ||
      !lakeForm.submitDate
    ) {
      showToast('请完整填写填报、审核与报送单位签章信息')
      return false
    }
    if (
      lakeForm.reportDate > lakeForm.reviewDate ||
      lakeForm.reviewDate > lakeForm.submitDate
    ) {
      showToast('请保证填表日期不晚于审核日期，审核日期不晚于报送日期')
      return false
    }
    lakeForm.centerLongitude = String(longitude)
    lakeForm.centerLatitude = String(latitude)
    lakeForm.crossBoundary = lakeForm.crossBoundaryType === '县界内' ? '否' : '是'
    lakeForm.fillingUnit = lakeForm.reporterOrg
  }
  return true
}

const goToLakeStep = (step: 1 | 2) => {
  if (step === 2 && !validateLakeBasics()) return
  lakeStep.value = step
}

const addLakePoint = (event: MouseEvent) => {
  if (isReadonly.value) return
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const x = Number((((event.clientX - rect.left) / rect.width) * 100).toFixed(2))
  const y = Number((((event.clientY - rect.top) / rect.height) * 100).toFixed(2))
  if (x < 1 || x > 99 || y < 1 || y > 99) return
  const coordinates = riverPointCoordinates(x, y)
  lakePoints.value.push({
    id: `lake-point-${Date.now()}-${lakePoints.value.length + 1}`,
    x,
    y,
    ...coordinates,
  })
  if (lakePoints.value.length === 1) {
    lakeForm.centerLongitude = formatCoordinate(coordinates.longitude)
    lakeForm.centerLatitude = formatCoordinate(coordinates.latitude)
  }
}

const addLakePointManually = () => {
  const offset = lakePoints.value.length % 6
  const x = 51 + (offset % 3) * 3
  const y = 48 + Math.floor(offset / 3) * 3
  const coordinates = riverPointCoordinates(x, y)
  lakePoints.value.push({
    id: `lake-point-${Date.now()}-${lakePoints.value.length + 1}`,
    x,
    y,
    ...coordinates,
  })
}

const removeLakePoint = (pointId: string) => {
  lakePoints.value = lakePoints.value.filter((point) => point.id !== pointId)
}

const undoLakePoint = () => {
  lakePoints.value = lakePoints.value.slice(0, -1)
}

const clearLakePoints = () => {
  lakePoints.value = []
}

const handleLakeImagesChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  if (!files.length) return
  const images = await Promise.all(
    files.map(
      (file) =>
        new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result ?? riverImageFallback))
          reader.onerror = () => resolve(riverImageFallback)
          reader.readAsDataURL(file)
        }),
    ),
  )
  lakeForm.images.push(...images)
  input.value = ''
}

const handleLakeAttachmentChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  lakeForm.attachmentName = input.files?.[0]?.name ?? ''
}

const removeLakeImage = (index: number) => {
  lakeForm.images.splice(index, 1)
  if (!lakeForm.images.length) lakeForm.images.push(riverImageFallback)
}

const addLakeRiverEntry = () => {
  lakeRiverEntries.value.push(createLakeRiverEntry())
}

const removeLakeRiverEntry = (entryId: string) => {
  lakeRiverEntries.value = lakeRiverEntries.value.filter((entry) => entry.id !== entryId)
}

const validateLakeMap = () => {
  const longitude = Number(lakeForm.centerLongitude)
  const latitude = Number(lakeForm.centerLatitude)
  if (
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude) ||
    longitude < 73.5 ||
    longitude > 96 ||
    latitude < 34.7 ||
    latitude > 48.4
  ) {
    showToast('请填写有效的湖泊中心经纬度')
    lakeStep.value = 1
    return false
  }
  if (lakePoints.value.length < 3) {
    showToast('请至少标记 3 个湖泊边界坐标点')
    lakeStep.value = 2
    return false
  }
  const invalidPoint = lakePoints.value.some((point) => {
    const pointLongitude = Number(point.longitude)
    const pointLatitude = Number(point.latitude)
    return (
      !Number.isFinite(pointLongitude) ||
      !Number.isFinite(pointLatitude) ||
      pointLongitude < 73.5 ||
      pointLongitude > 96 ||
      pointLatitude < 34.7 ||
      pointLatitude > 48.4
    )
  })
  if (invalidPoint) {
    showToast('请填写有效的湖泊边界点经纬度')
    lakeStep.value = 2
    return false
  }
  return true
}

const saveLakeForm = () => {
  if (
    !validateLakeBasics() ||
    !validateLakeMap()
  ) {
    return
  }
  const nextPointSnapshot = lakePoints.value.map((point) => ({
    ...point,
    longitude: Number(point.longitude),
    latitude: Number(point.latitude),
  }))
  const nextEntries = lakeRiverEntries.value.map((entry) => ({ ...entry }))

  if (modalMode.value === 'create') {
    const rowId = `${moduleKey.value}-${Date.now()}`
    const nextRow: AdminTableRow = {
      id: rowId,
      name: lakeForm.name.trim(),
      code: lakeForm.code.trim(),
      sectionName: lakeForm.sectionName.trim(),
      sectionCode: lakeForm.sectionCode.trim(),
      area: `${lakeForm.waterArea || '0'} km²`,
      chief: '待落实',
      division: lakeForm.region || '待完善',
      level: lakeForm.classification,
      primaryBasin: lakeForm.primaryBasin,
      waterSystem: lakeForm.waterSystem,
      grade: lakeForm.grade,
      normalLevel: lakeForm.normalLevel,
      minimumLevel: lakeForm.minimumLevel,
      catchmentArea: lakeForm.catchmentArea,
      averageDepth: lakeForm.averageDepth,
      maximumDepth: lakeForm.maximumDepth,
      volume: lakeForm.volume,
      centerLongitude: lakeForm.centerLongitude,
      centerLatitude: lakeForm.centerLatitude,
      longitudeText: lakeForm.longitudeText,
      latitudeText: lakeForm.latitudeText,
      treatmentTarget: lakeForm.treatmentTarget,
      currentStatus: lakeForm.currentStatus,
      crossBoundary: lakeForm.crossBoundary,
      crossBoundaryType: lakeForm.crossBoundaryType,
      alias: lakeForm.alias,
      nameNote: lakeForm.nameNote,
      nameSource: lakeForm.nameSource,
      nameSourceOther: lakeForm.nameSourceOther,
      waterTaste: lakeForm.waterTaste,
      iceLake: lakeForm.iceLake,
      iceType: lakeForm.iceType,
      inflowRiverName: lakeForm.inflowRiverName,
      inflowRiverCode: lakeForm.inflowRiverCode,
      outflowRiverName: lakeForm.outflowRiverName,
      outflowRiverCode: lakeForm.outflowRiverCode,
      fillingUnit: lakeForm.fillingUnit,
      reviewer: lakeForm.reviewer,
      reviewerPhone: lakeForm.reviewerPhone,
      reviewerOrg: lakeForm.reviewerOrg,
      reviewDate: lakeForm.reviewDate,
      reporter: lakeForm.reporter,
      reporterPhone: lakeForm.reporterPhone,
      reporterOrg: lakeForm.reporterOrg,
      reportDate: lakeForm.reportDate,
      submitLeader: lakeForm.submitLeader,
      submitDate: lakeForm.submitDate,
      note: lakeForm.note,
      attachmentName: lakeForm.attachmentName,
    }
    rows[moduleKey.value].unshift(nextRow)
    lakePlotStore[rowId] = nextPointSnapshot
    lakeImageStore[rowId] = [...lakeForm.images]
    lakeRiverStore[rowId] = nextEntries
    currentPage.value = 1
    queueReview({
      moduleKey: moduleKey.value as ReviewModuleKey,
      action: 'create',
      target: nextRow,
      proposedData: snapshotRow(nextRow),
      plotPoints: nextPointSnapshot,
      images: lakeForm.images,
      lakeRiverEntries: nextEntries,
    })
  } else {
    const target = currentRows.value.find((row) => row.id === editingId.value)
    if (target) {
      if (isReviewPending(target.reviewStatus)) {
        showToast('该数据正在审核中，暂不能重复编辑')
        modalOpen.value = false
        return
      }
      const reviewAction = resolveEditReviewAction(
        moduleKey.value as ReviewModuleKey,
        target.id,
      )
      const previousData = {
        ...structuredFormBaseline.value,
        ...snapshotRow(target),
      }
      target.name = lakeForm.name.trim()
      target.code = lakeForm.code.trim()
      target.sectionName = lakeForm.sectionName.trim()
      target.sectionCode = lakeForm.sectionCode.trim()
      target.area = `${lakeForm.waterArea || '0'} km²`
      target.division = lakeForm.region || '待完善'
      target.level = lakeForm.classification
      target.primaryBasin = lakeForm.primaryBasin
      target.waterSystem = lakeForm.waterSystem
      target.grade = lakeForm.grade
      target.normalLevel = lakeForm.normalLevel
      target.minimumLevel = lakeForm.minimumLevel
      target.catchmentArea = lakeForm.catchmentArea
      target.averageDepth = lakeForm.averageDepth
      target.maximumDepth = lakeForm.maximumDepth
      target.volume = lakeForm.volume
      target.centerLongitude = lakeForm.centerLongitude
      target.centerLatitude = lakeForm.centerLatitude
      target.longitudeText = lakeForm.longitudeText
      target.latitudeText = lakeForm.latitudeText
      target.treatmentTarget = lakeForm.treatmentTarget
      target.currentStatus = lakeForm.currentStatus
      target.crossBoundary = lakeForm.crossBoundary
      target.crossBoundaryType = lakeForm.crossBoundaryType
      target.alias = lakeForm.alias
      target.nameNote = lakeForm.nameNote
      target.nameSource = lakeForm.nameSource
      target.nameSourceOther = lakeForm.nameSourceOther
      target.waterTaste = lakeForm.waterTaste
      target.iceLake = lakeForm.iceLake
      target.iceType = lakeForm.iceType
      target.inflowRiverName = lakeForm.inflowRiverName
      target.inflowRiverCode = lakeForm.inflowRiverCode
      target.outflowRiverName = lakeForm.outflowRiverName
      target.outflowRiverCode = lakeForm.outflowRiverCode
      target.fillingUnit = lakeForm.fillingUnit
      target.reviewer = lakeForm.reviewer
      target.reviewerPhone = lakeForm.reviewerPhone
      target.reviewerOrg = lakeForm.reviewerOrg
      target.reviewDate = lakeForm.reviewDate
      target.reporter = lakeForm.reporter
      target.reporterPhone = lakeForm.reporterPhone
      target.reporterOrg = lakeForm.reporterOrg
      target.reportDate = lakeForm.reportDate
      target.submitLeader = lakeForm.submitLeader
      target.submitDate = lakeForm.submitDate
      target.note = lakeForm.note
      target.attachmentName = lakeForm.attachmentName
      const proposedData = snapshotRow(target)
      Object.assign(target, previousData)
      queueReview({
        moduleKey: moduleKey.value as ReviewModuleKey,
        action: reviewAction,
        target,
        previousData: reviewAction === 'edit' ? previousData : undefined,
        proposedData,
        plotPoints: nextPointSnapshot,
        images: lakeForm.images,
        lakeRiverEntries: nextEntries,
      })
    }
  }
  modalOpen.value = false
}

const validateReservoirBasics = () => {
  if (
    !reservoirForm.name.trim() ||
    !reservoirForm.registrationNo.trim() ||
    !reservoirForm.region.trim() ||
    !reservoirForm.reservoirType.trim() ||
    !reservoirForm.floodControl.trim()
  ) {
    showToast('请完整填写水库名称、注册登记号、行政区划、水库类型和防洪任务')
    return false
  }
  return true
}

const goToReservoirStep = (step: 1 | 2) => {
  if (step === 2 && !validateReservoirBasics()) return
  reservoirStep.value = step
}

const goToEditorStep = (step: 1 | 2) => {
  if (isRiverEditor.value) {
    goToRiverStep(step)
    return
  }
  if (isLakeEditor.value) {
    goToLakeStep(step)
    return
  }
  goToReservoirStep(step)
}

const addReservoirPoint = (event: MouseEvent) => {
  if (isReadonly.value) return
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const x = Number((((event.clientX - rect.left) / rect.width) * 100).toFixed(2))
  const y = Number((((event.clientY - rect.top) / rect.height) * 100).toFixed(2))
  if (x < 1 || x > 99 || y < 1 || y > 99) return
  reservoirPoints.value.push({
    id: `reservoir-point-${Date.now()}-${reservoirPoints.value.length + 1}`,
    x,
    y,
    ...riverPointCoordinates(x, y),
  })
}

const addReservoirPointManually = () => {
  const offset = reservoirPoints.value.length % 6
  const x = 49 + (offset % 3) * 3
  const y = 46 + Math.floor(offset / 3) * 4
  reservoirPoints.value.push({
    id: `reservoir-point-${Date.now()}-${reservoirPoints.value.length + 1}`,
    x,
    y,
    ...riverPointCoordinates(x, y),
  })
}

const removeReservoirPoint = (pointId: string) => {
  reservoirPoints.value = reservoirPoints.value.filter((point) => point.id !== pointId)
}

const undoReservoirPoint = () => {
  reservoirPoints.value = reservoirPoints.value.slice(0, -1)
}

const clearReservoirPoints = () => {
  reservoirPoints.value = []
}

const handleReservoirImageChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  reservoirImageFileName.value = file.name
  const reader = new FileReader()
  reader.onload = () => {
    reservoirForm.image = String(reader.result ?? riverImageFallback)
  }
  reader.readAsDataURL(file)
}

const saveReservoirForm = () => {
  if (!validateReservoirBasics()) {
    reservoirStep.value = 1
    return
  }
  const nextPointSnapshot = reservoirPoints.value.map((point) => ({
    ...point,
    longitude: Number(point.longitude),
    latitude: Number(point.latitude),
  }))
  const capacitySummary = formatReservoirCapacity(reservoirForm.totalCapacity)

  if (modalMode.value === 'create') {
    const rowId = `reservoirs-${Date.now()}`
    const nextRow: AdminTableRow = {
      id: rowId,
      name: reservoirForm.name.trim(),
      registrationNo: reservoirForm.registrationNo.trim(),
      topography: reservoirForm.reservoirType.replace(/水库$/u, ''),
      scale: reservoirForm.scale,
      capacity: capacitySummary,
      division: reservoirForm.region,
      relatedRiver: reservoirForm.relatedRiver,
      floodControl: reservoirForm.floodControl,
      level: reservoirForm.classification,
      address: reservoirForm.address,
      builtAt: reservoirForm.builtAt,
      crossBoundary: reservoirForm.crossBoundary,
      designFloodLevel: reservoirForm.designFloodLevel,
      checkFloodLevel: reservoirForm.checkFloodLevel,
      totalCapacity: reservoirForm.totalCapacity,
      floodCapacity: reservoirForm.floodCapacity,
      normalLevel: reservoirForm.normalLevel,
      benefitCapacity: reservoirForm.benefitCapacity,
      deadLevel: reservoirForm.deadLevel,
      deadCapacity: reservoirForm.deadCapacity,
      regulationMode: reservoirForm.regulationMode,
      minimumDischarge: reservoirForm.minimumDischarge,
      catchmentArea: reservoirForm.catchmentArea,
      managementUnit: reservoirForm.managementUnit,
      supplyRange: reservoirForm.supplyRange,
      operationStatus: reservoirForm.operationStatus,
      treatmentTarget: reservoirForm.treatmentTarget,
      currentStatus: reservoirForm.currentStatus,
      note: reservoirForm.note,
    }
    rows[moduleKey.value].unshift(nextRow)
    reservoirPlotStore[rowId] = nextPointSnapshot
    reservoirImageStore[rowId] = reservoirForm.image
    currentPage.value = 1
    queueReview({
      moduleKey: 'reservoirs',
      action: 'create',
      target: nextRow,
      proposedData: snapshotRow(nextRow),
      plotPoints: nextPointSnapshot,
      images: [reservoirForm.image],
    })
  } else {
    const target = currentRows.value.find((row) => row.id === editingId.value)
    if (target) {
      if (isReviewPending(target.reviewStatus)) {
        showToast('该数据正在审核中，暂不能重复编辑')
        modalOpen.value = false
        return
      }
      const reviewAction = resolveEditReviewAction('reservoirs', target.id)
      const previousData = {
        ...structuredFormBaseline.value,
        ...snapshotRow(target),
      }
      target.name = reservoirForm.name.trim()
      target.registrationNo = reservoirForm.registrationNo.trim()
      target.topography = reservoirForm.reservoirType.replace(/水库$/u, '')
      target.scale = reservoirForm.scale
      target.capacity = capacitySummary
      target.division = reservoirForm.region
      target.relatedRiver = reservoirForm.relatedRiver
      target.floodControl = reservoirForm.floodControl
      target.level = reservoirForm.classification
      target.address = reservoirForm.address
      target.builtAt = reservoirForm.builtAt
      target.crossBoundary = reservoirForm.crossBoundary
      target.designFloodLevel = reservoirForm.designFloodLevel
      target.checkFloodLevel = reservoirForm.checkFloodLevel
      target.totalCapacity = reservoirForm.totalCapacity
      target.floodCapacity = reservoirForm.floodCapacity
      target.normalLevel = reservoirForm.normalLevel
      target.benefitCapacity = reservoirForm.benefitCapacity
      target.deadLevel = reservoirForm.deadLevel
      target.deadCapacity = reservoirForm.deadCapacity
      target.regulationMode = reservoirForm.regulationMode
      target.minimumDischarge = reservoirForm.minimumDischarge
      target.catchmentArea = reservoirForm.catchmentArea
      target.managementUnit = reservoirForm.managementUnit
      target.supplyRange = reservoirForm.supplyRange
      target.operationStatus = reservoirForm.operationStatus
      target.treatmentTarget = reservoirForm.treatmentTarget
      target.currentStatus = reservoirForm.currentStatus
      target.note = reservoirForm.note
      const proposedData = snapshotRow(target)
      Object.assign(target, previousData)
      queueReview({
        moduleKey: 'reservoirs',
        action: reviewAction,
        target,
        previousData: reviewAction === 'edit' ? previousData : undefined,
        proposedData,
        plotPoints: nextPointSnapshot,
        images: [reservoirForm.image],
      })
    }
  }
  modalOpen.value = false
}

const saveUserForm = () => {
  if (!userForm.userCategory) {
    showToast('请选择用户类型')
    return
  }
  if (!userForm.name.trim() || !userForm.phone.trim() || !userForm.division.trim()) {
    showToast('请完整填写姓名、手机号和行政区划')
    return
  }
  if (
    modalMode.value === 'create' &&
    (!userForm.account.trim() || !userForm.password.trim())
  ) {
    showToast('请填写用户名和密码')
    return
  }
  if (
    modalMode.value === 'create' &&
    rows.users.some((user) => String(user.account) === userForm.account.trim())
  ) {
    showToast('该用户名已存在，请更换后重试')
    return
  }
  const isChiefUser = userForm.userCategory === '河湖长用户'
  const isBusinessUser = userForm.userCategory === '业务管理用户'
  const userTypes = isChiefUser ? [...new Set(userForm.userTypes)] : []
  const associatedRoles = [...new Set(userForm.associatedRoles)]

  if (isChiefUser) {
    if (!userForm.level) {
      showToast('请选择河湖长用户的级别')
      return
    }
    if (!userTypes.length) {
      showToast('请至少选择一个河湖长类型')
      return
    }
  }
  if (!associatedRoles.length) {
    showToast('请至少选择一个关联角色')
    return
  }

  const userTypeText = userTypes.join('、')
  const associatedRolesText = associatedRoles.join('、')
  const normalizedLevel = isChiefUser ? userForm.level : ''
  const normalizedPosition =
    isChiefUser || isBusinessUser ? userForm.position.trim() : ''
  const normalizedRole = isChiefUser ? userTypeText : userForm.userCategory

  if (modalMode.value === 'create') {
    rows.users.unshift({
      id: `users-${Date.now()}`,
      code: nextUserCode(),
      name: userForm.name.trim(),
      account: userForm.account.trim(),
      password: userForm.password,
      organization: userForm.division,
      role: normalizedRole,
      userCategory: userForm.userCategory,
      associatedRoles: associatedRolesText,
      level: normalizedLevel,
      position: normalizedPosition,
      userType: userTypeText,
      phone: userForm.phone.trim(),
      status: userForm.status,
      division: userForm.division,
      lastLogin: '—',
      roleBindings: '',
    })
    currentPage.value = 1
    showToast('用户已新增')
  } else {
    const target = rows.users.find((row) => row.id === editingId.value)
    if (target) {
      target.name = userForm.name.trim()
      target.userCategory = userForm.userCategory
      target.associatedRoles = associatedRolesText
      target.level = normalizedLevel
      target.position = normalizedPosition
      target.userType = userTypeText
      target.role = normalizedRole
      target.phone = userForm.phone.trim()
      target.status = userForm.status
      target.division = userForm.division
      showToast('用户已保存')
    }
  }
  modalOpen.value = false
}

const triggerUserImport = () => {
  userImportInput.value?.click()
}

const handleUserImport = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  showToast(`已选择 ${file.name}，用户导入任务已创建`)
  input.value = ''
}

const triggerRiverImport = () => {
  riverImportInput.value?.click()
}

const handleRiverImport = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  showToast(`已选择 ${file.name}，${config.value.singular}导入任务已创建`)
  input.value = ''
}

const deleteLedgerRow = (row: AdminTableRow) => {
  const ledgerKey = isRiverLedgerEditor.value ? 'water-rivers' : 'water-lakes'
  const ledgerRows = rows[ledgerKey]
  const rowIndex = ledgerRows.findIndex((item) => item.id === row.id)
  if (rowIndex < 0) return
  ledgerRows.splice(rowIndex, 1)
  cleanupBusinessRow(ledgerKey, row.id)
  currentPage.value = Math.min(
    currentPage.value,
    Math.max(1, Math.ceil(filteredRows.value.length / pageSize)),
  )
  showToast(`${config.value.singular}“${String(row.name)}”已删除`)
}

const submitDeleteReview = (row: AdminTableRow) => {
  if (!hasManagementRowActions.value) return
  if (isReviewPending(row.reviewStatus)) {
    showToast('该数据正在审核中，暂不能重复提交删除申请')
    return
  }
  const reviewModuleKey = moduleKey.value as ReviewModuleKey
  const previousData = snapshotRow(row)
  queueReview({
    moduleKey: reviewModuleKey,
    action: 'delete',
    target: row,
    previousData,
    proposedData: previousData,
  })
}

const openRoleBinding = (row: AdminTableRow) => {
  roleBindingUser.value = row
  roleBindingSelection.value = String(row.roleBindings ?? '')
    .split('、')
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => {
      const role = rows.roles.find((item) => String(item.roleName) === name)
      return role ? String(role.id) : name
    })
  roleBindingOpen.value = true
}

const toggleRoleBinding = (roleId: string) => {
  roleBindingSelection.value = roleBindingSelection.value.includes(roleId)
    ? roleBindingSelection.value.filter((id) => id !== roleId)
    : [...roleBindingSelection.value, roleId]
}

const saveRoleBinding = () => {
  if (!roleBindingUser.value) return
  const roleNames = rows.roles
    .filter((role) => roleBindingSelection.value.includes(String(role.id)))
    .map((role) => String(role.roleName))
  roleBindingUser.value.roleBindings = roleNames.join('、')
  showToast(
    roleNames.length
      ? `已绑定 ${roleNames.length} 个角色`
      : '已清空用户角色绑定',
  )
  roleBindingOpen.value = false
}

const openResetPassword = (row: AdminTableRow) => {
  resetPasswordUser.value = row
  resetPasswordForm.password = ''
  resetPasswordForm.confirmPassword = ''
  resetPasswordOpen.value = true
}

const saveResetPassword = () => {
  if (!resetPasswordUser.value) return
  if (!resetPasswordForm.password) {
    showToast('请输入新密码')
    return
  }
  if (resetPasswordForm.password !== resetPasswordForm.confirmPassword) {
    showToast('两次输入的密码不一致')
    return
  }
  resetPasswordUser.value.password = resetPasswordForm.password
  showToast(`${String(resetPasswordUser.value.name)}的密码已重置`)
  resetPasswordOpen.value = false
}

const saveRoleForm = () => {
  if (!form.name.trim() || !form.code.trim()) {
    showToast('请填写角色名称和角色编码')
    return
  }
  if (!rolePermissionSelection.value.length) {
    showToast('请至少选择一项菜单权限')
    return
  }

  const permissionKeys = rolePermissionSelection.value.join(',')
  const permissionCount = rolePermissionCount.value
  if (modalMode.value === 'create') {
    rows.roles.unshift({
      id: `roles-${Date.now()}`,
      roleName: form.name.trim(),
      roleCode: form.code.trim(),
      dataScope: roleForm.dataScope,
      remark: form.note.trim(),
      userCount: 0,
      permissionCount,
      status: form.status,
      updateTime: '2026-12-15 17:05',
      permissionKeys,
      permissionProfile: 'custom',
    })
    currentPage.value = 1
    showToast('角色已新增')
  } else {
    const target = rows.roles.find((row) => row.id === editingId.value)
    if (target) {
      target.roleName = form.name.trim()
      target.roleCode = form.code.trim()
      target.dataScope = roleForm.dataScope
      target.remark = form.note.trim()
      target.permissionCount = permissionCount
      target.status = form.status
      target.updateTime = '2026-12-15 17:05'
      target.permissionKeys = permissionKeys
      target.permissionProfile = 'custom'
      showToast('角色已保存')
    }
  }
  modalOpen.value = false
}

const saveForm = () => {
  if (isReadonly.value) {
    modalOpen.value = false
    return
  }
  if (isUserEditor.value) {
    saveUserForm()
    return
  }
  if (isRoleEditor.value) {
    saveRoleForm()
    return
  }
  if (isRiverEditor.value) {
    saveRiverForm()
    return
  }
  if (isLakeEditor.value) {
    saveLakeForm()
    return
  }
  if (isReservoirEditor.value) {
    saveReservoirForm()
    return
  }
  if (!form.name.trim() || !form.code.trim()) {
    showToast(`请填写${config.value.singular}名称和编码`)
    return
  }

  if (modalMode.value === 'create') {
    const nextRow: AdminTableRow = { id: `${moduleKey.value}-${Date.now()}` }
    for (const column of config.value.columns) {
      if (column.key === config.value.nameKey) nextRow[column.key] = form.name.trim()
      else if (column.key === config.value.codeKey) nextRow[column.key] = form.code.trim()
      else if (column.key === 'status' || column.key === 'result') nextRow[column.key] = '启用'
      else if (column.key.toLowerCase().includes('time')) nextRow[column.key] = '2026-12-09 16:45'
      else nextRow[column.key] = '待完善'
    }
    rows[moduleKey.value].unshift(nextRow)
    currentPage.value = 1
    showToast(`${config.value.singular}已新增`)
  } else {
    const target = currentRows.value.find((row) => row.id === editingId.value)
    if (target) {
      target[config.value.nameKey] = form.name.trim()
      target[config.value.codeKey] = form.code.trim()
      if ('status' in target) target.status = form.status
      showToast(`${config.value.singular}已保存`)
    }
  }
  modalOpen.value = false
}

const statusTone = (value: RowValue) => {
  const text = String(value)
  if (text === '兵团级') return 'level-corps'
  if (text === '师级') return 'level-division'
  if (text === '团级') return 'level-regiment'
  if (text === '连级') return 'level-company'
  if (['启用', '正常', '成功', '在线', '已完成'].includes(text)) return 'success'
  if (['锁定', '待复核', '待完善', '待市级审核', '待省级审核'].includes(text)) return 'warning'
  if (['停用', '失败', '已注销', '审核驳回'].includes(text)) return 'danger'
  return 'neutral'
}

const exportRows = () => {
  const headers = config.value.columns.map((column) => column.label)
  const data = filteredRows.value.map((row) =>
    config.value.columns.map((column) => String(row[column.key] ?? '')),
  )
  const csv = [headers, ...data]
    .map((line) => line.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${config.value.title}_2026-12-09.csv`
  link.click()
  URL.revokeObjectURL(url)
  showToast(`${config.value.title}已导出`)
}

watch(moduleKey, resetFilters, { immediate: true })
watch([searchText, currentPage], () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value
})
watch(searchText, () => {
  currentPage.value = 1
})
watch(administrativeFilter, () => {
  currentPage.value = 1
})
watch(
  () => config.value.filters,
  () => {
    currentPage.value = 1
  },
)
</script>

<template>
  <section class="admin-page">
    <div
      v-if="reviewDetailOpen && reviewDetailRequest"
      class="dialog-backdrop"
      @click.self="reviewDetailOpen = false"
    >
      <div class="admin-dialog app-dialog review-detail-dialog">
      <header class="dialog-head">
        <div>
          <span>数据审核 / {{ reviewBusinessTypeLabel(reviewDetailRequest) }}</span>
          <h2>审核详情</h2>
        </div>
        <button type="button" aria-label="关闭" @click="reviewDetailOpen = false">
          <CloseIcon />
        </button>
      </header>

      <div class="review-detail-dialog-body">
        <section class="review-basic-section review-detail-page-basic">
          <div class="review-basic-title">
            <span></span>
            <h3>基础信息</h3>
          </div>
          <dl class="review-basic-grid">
            <div
              v-for="entry in reviewDetailBaseInfoEntries"
              :key="entry.key"
              :class="{ wide: entry.wide }"
            >
              <dt>{{ entry.label }}</dt>
              <dd>{{ entry.value }}</dd>
            </div>
            <div>
              <dt>业务类型</dt>
              <dd>{{ reviewBusinessTypeLabel(reviewDetailRequest) }}</dd>
            </div>
            <div>
              <dt>申请人</dt>
              <dd>{{ reviewDetailRequest.submitter }}</dd>
            </div>
            <div class="wide">
              <dt>申请时间</dt>
              <dd>{{ reviewDetailRequest.appliedAt }}</dd>
            </div>
            <div class="wide">
              <dt>审核状态</dt>
              <dd>
                <span
                  class="data-list-status"
                  :class="`is-${statusTone(reviewDetailRequest.status)}`"
                >
                  {{ reviewDetailRequest.status }}
                </span>
              </dd>
            </div>
          </dl>
        </section>

        <section class="review-side-card review-history-card review-detail-page-history">
          <header class="review-side-head">
            <div>
              <strong>审核记录流程</strong>
              <small>申请提交及审核处理节点</small>
            </div>
            <span>{{ reviewDetailHistory.length }} 条</span>
          </header>
          <ol class="review-history-list">
            <li
              v-for="(entry, index) in reviewDetailHistory"
              :key="`${entry.action}-${entry.operatedAt}-${index}`"
              :class="{
                'is-approved': entry.action === '审核通过',
                'is-rejected': entry.action === '审核驳回',
              }"
            >
              <i></i>
              <div>
                <header>
                  <strong>{{ entry.action }}</strong>
                  <time>{{ entry.operatedAt }}</time>
                </header>
                <span>操作人：{{ entry.operator }}</span>
                <p>意见：{{ entry.comment || '无' }}</p>
              </div>
            </li>
          </ol>
        </section>
      </div>
      <footer class="dialog-foot">
        <button type="button" class="secondary-action" @click="reviewDetailOpen = false">
          关闭
        </button>
      </footer>
      </div>
    </div>

    <template v-if="isReviewModule">
      <div class="data-list-card review-list-card">
        <div class="data-list-toolbar">
          <div class="data-list-title">
            <span class="data-list-title-icon"><CheckCircleIcon /></span>
            <div class="data-list-title-copy">
              <strong>业务数据审核</strong>
              <small>市级、省级审核通过后写入对应业务数据页面</small>
            </div>
          </div>

          <div class="data-list-actions">
            <label class="data-list-search">
              <SearchIcon />
              <input
                v-model="reviewSearchText"
                type="search"
                placeholder="搜索业务名称、编码、申请人..."
                aria-label="搜索审核申请"
              />
            </label>
            <label class="data-list-filter">
              <span class="sr-only">业务类型</span>
              <select v-model="reviewModuleFilter" aria-label="业务类型">
                <option v-for="label in REVIEW_BUSINESS_TYPE_OPTIONS" :key="label" :value="label">
                  {{ label }}
                </option>
              </select>
            </label>
            <label class="data-list-filter">
              <span class="sr-only">审核状态</span>
              <select v-model="reviewStatusFilter" aria-label="审核状态">
                <option v-for="status in REVIEW_STATUS_FILTER_OPTIONS" :key="status" :value="status">
                  {{ status }}
                </option>
              </select>
            </label>
            <button type="button" class="data-list-query" @click="applyReviewFilters">
              <SearchIcon />
              查询
            </button>
            <button type="button" class="data-list-reset" title="重置筛选" @click="resetReviewFilters">
              <RefreshIcon />
              重置
            </button>
          </div>
        </div>

        <div class="data-list-scroll">
          <table class="data-list-table review-table">
            <thead>
              <tr>
                <th class="data-list-index">序号</th>
                <th>业务类型</th>
                <th>河段（片）名称</th>
                <th>河段（片）编号</th>
                <th>审核状态</th>
                <th>申请人</th>
                <th>申请时间</th>
                <th class="data-list-action-column review-action-column">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(request, index) in reviewPaginatedRequests" :key="request.id">
                <td class="data-list-index">
                  {{ String((reviewCurrentPage - 1) * reviewPageSize + index + 1).padStart(2, '0') }}
                </td>
                <td>
                  <span class="review-action-label" :class="`is-${request.action}`">
                    {{ reviewBusinessTypeLabel(request) }}
                  </span>
                </td>
                <td><span class="data-list-text" :title="request.name">{{ request.name }}</span></td>
                <td><code class="data-list-mono">{{ request.code }}</code></td>
                <td>
                  <span class="data-list-status" :class="`is-${statusTone(request.status)}`">
                    {{ request.status }}
                  </span>
                </td>
                <td><span class="data-list-text" :title="request.submitter">{{ request.submitter }}</span></td>
                <td><span class="data-list-time">{{ request.appliedAt }}</span></td>
                <td class="data-list-action-column review-action-column">
                  <div class="data-list-row-actions review-row-actions">
                    <button type="button" class="data-list-row-action" @click="openReviewDetail(request)">
                      查看
                    </button>
                    <button
                      v-if="isReviewPending(request.status)"
                      type="button"
                      class="data-list-row-action is-review"
                      @click="openReviewAudit(request)"
                    >
                      审核
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!reviewPaginatedRequests.length">
                <td colspan="8" class="data-list-empty">暂无匹配的审核申请</td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer class="data-list-footer">
          <span>审核范围：河段、湖片、水库的新增与删除申请</span>
          <div class="data-list-pagination" aria-label="审核申请分页">
            <span class="data-list-page-total">共 {{ reviewFilteredRequests.length }} 条</span>
            <button
              type="button"
              class="data-list-page-button"
              aria-label="上一页"
              :disabled="reviewCurrentPage <= 1"
              @click="reviewCurrentPage -= 1"
            >
              <ChevronLeftIcon />
            </button>
            <button
              v-for="page in reviewPageNumbers"
              :key="page"
              type="button"
              class="data-list-page-button"
              :class="{ 'is-active': reviewCurrentPage === page }"
              :aria-label="`第 ${page} 页`"
              @click="reviewCurrentPage = page"
            >
              {{ page }}
            </button>
            <button
              type="button"
              class="data-list-page-button"
              aria-label="下一页"
              :disabled="reviewCurrentPage >= reviewTotalPages"
              @click="reviewCurrentPage += 1"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </footer>
      </div>
    </template>

    <template v-else>
    <div v-if="!config.listSummary && !config.hideStats && !isUserEditor" class="stats-grid">
      <article
        v-for="stat in config.stats"
        :key="stat.label"
        class="stat-card"
        :class="`tone-${stat.tone}`"
      >
        <span class="stat-line"></span>
        <div class="stat-copy">
          <small>{{ stat.label }}</small>
          <strong>{{ stat.value }}</strong>
        </div>
        <span class="stat-note">{{ stat.note }}</span>
      </article>
    </div>

    <div
      class="admin-list-layout"
      :class="{ 'with-division-tree': showsAdministrativeDivisionTree }"
    >
      <AdministrativeDivisionTree
        v-if="showsAdministrativeDivisionTree"
        v-model="administrativeFilter"
        class="admin-division-tree"
        :regions="administrativeRegions"
      />

      <div class="data-list-card">
      <div class="data-list-toolbar">
        <div v-if="!config.hideListHeader && config.listSummary" class="data-list-summary">
          {{ config.listSummary }}
        </div>
        <div v-else-if="!config.hideListHeader" class="data-list-title">
          <span class="data-list-title-icon"><component :is="config.icon" /></span>
          <div class="data-list-title-copy">
            <strong>{{ config.singular }}列表</strong>
            <small>当前展示 {{ filteredRows.length }} 条记录</small>
          </div>
        </div>

        <div class="data-list-actions">
          <label class="data-list-search">
            <SearchIcon />
            <input
              v-model="searchText"
              type="search"
              :placeholder="config.searchPlaceholder"
              :aria-label="config.searchPlaceholder"
            />
          </label>
          <label
            v-for="filter in config.filters"
            :key="filter.key"
            class="data-list-filter"
          >
            <span class="sr-only">{{ filter.label }}</span>
            <select
              v-model="activeFilters[filter.key]"
              :class="{ 'is-placeholder': filter.placeholder && !activeFilters[filter.key] }"
              :aria-label="filter.label"
            >
              <option v-if="filter.placeholder" value="">{{ filter.placeholder }}</option>
              <option v-for="option in filter.options" :key="option" :value="option">
                {{ option }}
              </option>
            </select>
          </label>
          <button type="button" class="data-list-query" @click="applyFilters">
            <SearchIcon />
            查询
          </button>
          <button type="button" class="data-list-reset" title="重置筛选" @click="resetFilters">
            <RefreshIcon />
            重置
          </button>
          <input
            ref="userImportInput"
            class="user-import-input"
            type="file"
            accept=".xlsx,.xls,.csv"
            @change="handleUserImport"
          />
          <input
            ref="riverImportInput"
            class="user-import-input"
            type="file"
            accept=".xlsx,.xls,.csv"
            @change="handleRiverImport"
          />
          <button
            v-if="isUserEditor"
            type="button"
            class="secondary-action"
            @click="triggerUserImport"
          >
            <UploadIcon />
            导入
          </button>
          <button
            v-if="isRiverLedgerEditor || isReservoirEditor"
            type="button"
            class="secondary-action"
            @click="triggerRiverImport"
          >
            <UploadIcon />
            导入
          </button>
          <button v-if="!isUserEditor" type="button" class="secondary-action" @click="exportRows">
            <ExportIcon />
            导出
          </button>
          <button
            v-if="config.creatable !== false && config.editable !== false"
            type="button"
            class="primary-action"
            @click="openCreate"
          >
            <AddIcon />
            新增{{ config.singular }}
          </button>
        </div>
      </div>

      <div class="data-list-scroll">
        <table
          class="data-list-table"
          :class="{
            'river-list-table': hasManagementRowActions,
            'river-ledger-list-table': isRiverLedgerEditor || isLakeLedgerEditor,
            'user-list-table': isUserEditor,
          }"
        >
          <thead>
            <tr>
              <th class="data-list-index">序号</th>
              <th
                v-for="column in config.columns"
                :key="column.key"
                :style="
                  column.minWidth
                    ? { width: `${column.minWidth}px`, minWidth: `${column.minWidth}px` }
                    : undefined
                "
              >
                {{ column.label }}
              </th>
              <th
                class="data-list-action-column"
                :class="{
                  'river-action-column': hasManagementRowActions,
                  'river-ledger-action-column': isRiverLedgerEditor || isLakeLedgerEditor,
                  'user-action-column': isUserEditor,
                }"
              >
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, index) in paginatedRows" :key="row.id">
              <td class="data-list-index">{{ String((currentPage - 1) * pageSize + index + 1).padStart(2, '0') }}</td>
              <td v-for="column in config.columns" :key="column.key">
                <span v-if="column.kind === 'name'" class="data-list-name">
                  {{ row[column.key] }}
                </span>
                <code v-else-if="column.kind === 'mono'" class="data-list-mono">
                  {{ row[column.key] }}
                </code>
                <span
                  v-else-if="column.kind === 'status'"
                  class="data-list-status"
                  :class="`is-${statusTone(row[column.key])}`"
                >
                  {{ row[column.key] }}
                </span>
                <span v-else-if="column.kind === 'time'" class="data-list-time">
                  {{ row[column.key] }}
                </span>
                <span v-else class="data-list-text" :title="String(row[column.key])">
                  {{ row[column.key] }}
                </span>
              </td>
              <td
                class="data-list-action-column"
                :class="{
                  'river-action-column': hasManagementRowActions,
                  'river-ledger-action-column': isRiverLedgerEditor || isLakeLedgerEditor,
                  'user-action-column': isUserEditor,
                }"
              >
                <div
                  class="data-list-row-actions"
                  :class="{
                    'river-row-actions': hasManagementRowActions,
                    'river-ledger-row-actions': isRiverLedgerEditor || isLakeLedgerEditor,
                    'user-row-actions': isUserEditor,
                  }"
                >
                  <button
                    v-if="!isReservoirEditor || !isReviewPending(row.reviewStatus)"
                    type="button"
                    class="data-list-row-action"
                    :disabled="isReviewWorkflowModule && isReviewPending(row.reviewStatus)"
                    :title="
                      isReviewWorkflowModule && isReviewPending(row.reviewStatus)
                        ? '正在审核中'
                        : config.editable === false
                          ? '查看详情'
                          : '编辑'
                    "
                    @click="openRow(row, config.editable === false ? 'view' : 'edit')"
                  >
                    {{
                      isReviewWorkflowModule && isReviewPending(row.reviewStatus)
                        ? '审核中'
                        : config.editable === false
                          ? '查看'
                          : '编辑'
                    }}
                  </button>
                  <Popconfirm
                    v-if="isRiverLedgerEditor || isLakeLedgerEditor"
                    placement="bottom"
                    theme="danger"
                    :content="`确认删除该${config.singular}信息？`"
                    confirm-btn="删除"
                    cancel-btn="取消"
                    @confirm="deleteLedgerRow(row)"
                  >
                    <button
                      type="button"
                      class="data-list-row-action is-delete"
                      :title="`删除${config.singular}`"
                    >
                      删除
                    </button>
                  </Popconfirm>
                  <Popconfirm
                    v-if="
                      hasManagementRowActions &&
                      (!isReservoirEditor || !isReviewPending(row.reviewStatus))
                    "
                    placement="bottom"
                    theme="danger"
                    :content="`确认提交删除审核申请？审核通过后该${config.singular}将被删除。`"
                    confirm-btn="提交审核"
                    cancel-btn="取消"
                    :disabled="isReviewPending(row.reviewStatus)"
                    @confirm="submitDeleteReview(row)"
                  >
                    <button
                      type="button"
                      class="data-list-row-action is-delete"
                      :disabled="isReviewPending(row.reviewStatus)"
                      :title="
                        isReviewPending(row.reviewStatus)
                          ? '正在审核中'
                          : `提交删除${config.singular}审核`
                      "
                    >
                      {{ isReviewPending(row.reviewStatus) ? '审核中' : '删除' }}
                    </button>
                  </Popconfirm>
                  <button
                    v-if="isUserEditor"
                    type="button"
                    class="data-list-row-action is-utility"
                    title="分配系统角色"
                    @click="openRoleBinding(row)"
                  >
                    角色分配
                  </button>
                  <button
                    v-if="isUserEditor"
                    type="button"
                    class="data-list-row-action is-password"
                    title="重置登录密码"
                    @click="openResetPassword(row)"
                  >
                    重置密码
                  </button>
                  <button
                    v-if="hasManagementRowActions && !isReservoirEditor"
                    type="button"
                    class="data-list-row-action is-utility"
                    title="绑定河湖长和巡河人员"
                    @click="openPersonnel(row)"
                  >
                    管理人员
                  </button>
                  <button
                    v-if="hasManagementRowActions"
                    type="button"
                    class="data-list-row-action is-sign"
                    title="维护河湖长公示牌信息"
                    @click="openPublicSign(row)"
                  >
                    公示牌设置
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginatedRows.length">
              <td :colspan="config.columns.length + 2" class="data-list-empty">
                未找到匹配的{{ config.singular }}数据
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="data-list-footer">
        <span>数据来源：兵团河湖长制综合管理信息平台 · 管理端</span>
        <div class="data-list-pagination" aria-label="数据分页">
          <span class="data-list-page-total">共 {{ filteredRows.length }} 条</span>
          <button
            type="button"
            class="data-list-page-button"
            aria-label="上一页"
            :disabled="currentPage <= 1"
            @click="currentPage -= 1"
          >
            <ChevronLeftIcon />
          </button>
          <button
            v-for="page in pageNumbers"
            :key="page"
            type="button"
            class="data-list-page-button"
            :class="{ 'is-active': currentPage === page }"
            :aria-label="`第 ${page} 页`"
            :aria-current="currentPage === page ? 'page' : undefined"
            @click="currentPage = page"
          >
            {{ page }}
          </button>
          <button
            type="button"
            class="data-list-page-button"
            aria-label="下一页"
            :disabled="currentPage >= totalPages"
            @click="currentPage += 1"
          >
            <ChevronRightIcon />
          </button>
        </div>
        </footer>
      </div>
    </div>
    </template>

    <div
      v-if="reviewDialogOpen && activeReview"
      class="dialog-backdrop"
      @click.self="reviewDialogOpen = false"
    >
      <form
        class="admin-dialog app-dialog review-dialog"
        @submit.prevent="submitReview"
      >
        <header class="dialog-head">
          <div>
            <span>数据审核 / {{ reviewBusinessTypeLabel(activeReview) }}</span>
            <h2>审核处理</h2>
          </div>
          <button type="button" aria-label="关闭" @click="reviewDialogOpen = false">
            <CloseIcon />
          </button>
        </header>

        <div class="review-dialog-body">
          <div class="review-main-column">
            <section class="review-basic-section">
              <div class="review-basic-title">
                <span></span>
                <h3>基础信息</h3>
              </div>
              <dl class="review-basic-grid">
                <div
                  v-for="entry in reviewBaseInfoEntries"
                  :key="entry.key"
                  :class="{ wide: entry.wide }"
                >
                  <dt>{{ entry.label }}</dt>
                  <dd>{{ entry.value }}</dd>
                </div>
                <div>
                  <dt>申请人</dt>
                  <dd>{{ activeReview.submitter }}</dd>
                </div>
                <div>
                  <dt>申请时间</dt>
                  <dd>{{ activeReview.appliedAt }}</dd>
                </div>
                <div>
                  <dt>审核状态</dt>
                  <dd>
                    <span class="data-list-status" :class="`is-${statusTone(activeReview.status)}`">
                      {{ activeReview.status }}
                    </span>
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <aside class="review-side-column">
            <section class="review-side-card review-decision-card">
              <header class="review-side-head">
                <div>
                  <strong>审核处理</strong>
                  <small>提交后将更新当前业务申请状态</small>
                </div>
              </header>

              <div v-if="isReviewPending(activeReview.status)" class="review-decision-form">
                <fieldset class="review-status-field">
                  <legend><em>*</em>状态</legend>
                  <div class="review-radio-row">
                    <label :class="{ 'is-active': reviewDecision === 'approve' }">
                      <input v-model="reviewDecision" type="radio" value="approve" />
                      <span>通过</span>
                    </label>
                    <label :class="{ 'is-active': reviewDecision === 'reject' }">
                      <input v-model="reviewDecision" type="radio" value="reject" />
                      <span>驳回</span>
                    </label>
                  </div>
                </fieldset>

                <label class="review-comment-field">
                  <span>审核意见</span>
                  <textarea
                    v-model="reviewComment"
                    maxlength="500"
                    rows="6"
                    placeholder="请输入"
                  ></textarea>
                  <small>{{ reviewComment.length }}/500</small>
                </label>
              </div>

              <div v-else class="review-result-summary">
                <div>
                  <span>审核结果</span>
                  <strong :class="{ 'is-rejected': activeReview.status.includes('驳回') }">
                    {{ activeReview.status.includes('驳回') ? '已驳回' : '已通过' }}
                  </strong>
                </div>
                <p>{{ activeReview.comment || '未填写审核意见' }}</p>
                <small>{{ activeReview.reviewer }} · {{ activeReview.reviewedAt }}</small>
              </div>
            </section>

          </aside>
        </div>

        <footer class="dialog-foot review-dialog-foot">
          <span v-if="isReviewPending(activeReview.status)" class="review-foot-hint">
            {{
              reviewDecision === 'reject'
                ? '驳回后申请人可补充修改并重新提交'
                : activeReview.status === '待市级审核'
                  ? '市级审核通过后进入省级审核'
                  : '省级审核通过后将立即更新对应业务数据'
            }}
          </span>
          <button type="button" class="secondary-action" @click="reviewDialogOpen = false">
            {{ isReviewPending(activeReview.status) ? '取消' : '关闭' }}
          </button>
          <button
            v-if="isReviewPending(activeReview.status)"
            type="submit"
            :class="reviewDecision === 'reject' ? 'review-reject-action' : 'primary-action'"
          >
            {{
              reviewDecision === 'reject'
                ? '驳回申请'
                : activeReview.status === '待市级审核'
                  ? '通过并提交省级审核'
                  : '审核通过'
            }}
          </button>
        </footer>
      </form>
    </div>

    <div v-if="modalOpen" class="dialog-backdrop" @click.self="modalOpen = false">
      <form
        class="admin-dialog app-dialog"
        :class="{
          'river-editor-dialog': isStructuredEditor,
          'lake-reference-dialog': isLakeLedgerEditor || isRiverLedgerEditor,
          'user-editor-dialog': isUserEditor,
          'role-editor-dialog': isRoleEditor,
        }"
        @submit.prevent="saveForm"
      >
        <header
          class="dialog-head"
          :class="{ 'lake-reference-head': isLakeLedgerEditor || isRiverLedgerEditor }"
        >
          <div v-if="isLakeLedgerEditor || isRiverLedgerEditor" class="lake-reference-heading">
            <div class="lake-reference-head-icon">
              <DataBaseIcon />
            </div>
            <div>
              <h2>{{ isRiverLedgerEditor ? '河流信息填报' : '湖泊信息填报' }}</h2>
            </div>
          </div>
          <div v-else>
            <span v-if="!isStructuredEditor">{{ config.eyebrow }}</span>
            <h2>{{ modalTitle }}</h2>
          </div>
          <button type="button" aria-label="关闭" @click="modalOpen = false">
            <CloseIcon />
          </button>
        </header>

        <nav
          v-if="isStructuredEditor"
          class="river-steps"
          aria-label="档案编辑步骤"
        >
          <button
            type="button"
            :class="{ 'is-active': currentEditorStep === 1, 'is-complete': currentEditorStep === 2 }"
            @click="goToEditorStep(1)"
          >
            <span>1</span>
            <div>
              <strong>基本信息</strong>
              <small>{{ isRiverEditor ? (isRiverSectionEditor ? '河段档案与责任信息' : '河流基础档案与调查信息') : isLakeEditor ? (isLakeSectionEditor ? '湖片档案与范围信息' : '湖泊基础档案与调查信息') : '水库注册、工程与调度信息' }}</small>
            </div>
          </button>
          <i></i>
          <button
            type="button"
            :class="{ 'is-active': currentEditorStep === 2 }"
            @click="goToEditorStep(2)"
          >
            <span>2</span>
            <div>
              <strong>位置标绘</strong>
              <small>{{ isRiverEditor ? (isRiverSectionEditor ? '输入坐标预览河段点位' : '输入坐标预览河流点位') : isLakeEditor ? (isLakeSectionEditor ? '地图标绘湖片中心与边界' : '地图标绘湖泊中心与边界') : '地图标绘水库中心与边界' }}</small>
            </div>
          </button>
        </nav>

        <template v-if="isUserEditor">
          <div class="dialog-form user-editor-form">
            <fieldset class="full-field user-form-field user-category-field">
              <legend>用户类型 <b>*</b></legend>
              <div class="user-category-options" role="radiogroup" aria-label="用户类型">
                <label
                  v-for="option in USER_CATEGORY_OPTIONS"
                  :key="option"
                  :class="{ 'is-selected': userForm.userCategory === option }"
                >
                  <input
                    v-model="userForm.userCategory"
                    type="radio"
                    name="user-category"
                    :value="option"
                  />
                  <span>{{ option }}</span>
                </label>
              </div>
            </fieldset>
            <label v-if="modalMode === 'create'">
              <span>用户名 <b>*</b></span>
              <input
                v-model="userForm.account"
                autocomplete="username"
                placeholder="请输入用户名"
              />
            </label>
            <label v-if="modalMode === 'create'">
              <span>密码 <b>*</b></span>
              <input
                v-model="userForm.password"
                type="password"
                autocomplete="new-password"
                placeholder="请输入密码"
              />
            </label>
            <label>
              <span>姓名 <b>*</b></span>
              <input v-model="userForm.name" placeholder="请输入姓名" />
            </label>
            <label v-if="isChiefUserForm">
              <span>级别 <b>*</b></span>
              <select v-model="userForm.level">
                <option value="" disabled>请选择级别</option>
                <option v-for="option in USER_LEVEL_OPTIONS" :key="option" :value="option">
                  {{ option }}
                </option>
              </select>
            </label>
            <label v-if="isChiefUserForm || isBusinessUserForm">
              <span>职务</span>
              <input v-model="userForm.position" placeholder="请输入职务" />
            </label>
            <template v-if="isChiefUserForm">
              <div class="full-field user-form-field user-type-field">
                <span>类型 <b>*</b></span>
                <div class="user-type-options" role="group" aria-label="选择河湖长类型">
                  <button
                    v-for="option in USER_TYPE_OPTIONS"
                    :key="option"
                    type="button"
                    class="user-type-option"
                    :class="{ 'is-selected': userForm.userTypes.includes(option) }"
                    :aria-pressed="userForm.userTypes.includes(option)"
                    @click="toggleUserType(option)"
                  >
                    <CheckCircleIcon v-if="userForm.userTypes.includes(option)" />
                    <span>{{ option }}</span>
                  </button>
                </div>
              </div>
            </template>
            <label>
              <span>手机号 <b>*</b></span>
              <input v-model="userForm.phone" type="tel" placeholder="请输入手机号" />
            </label>
            <label>
              <span>状态</span>
              <select v-model="userForm.status">
                <option>启用</option>
                <option>停用</option>
                <option>锁定</option>
              </select>
            </label>
            <div class="full-field user-form-field user-division-field">
              <span>行政区划 <b>*</b></span>
              <AdministrativeDivisionTreeSelect
                :model-value="userDivision"
                :regions="administrativeRegionValues"
                @update:model-value="applyUserDivisionSelection"
              />
            </div>
            <div class="full-field user-form-field user-role-field">
              <span>关联角色 <b>*</b></span>
              <details class="user-role-multiselect">
                <summary>
                  <span :class="{ 'is-placeholder': !userForm.associatedRoles.length }">
                    {{
                      userForm.associatedRoles.length
                        ? userForm.associatedRoles.join('、')
                        : '请选择关联角色'
                    }}
                  </span>
                  <ChevronDownIcon />
                </summary>
                <div class="user-role-menu">
                  <label
                    v-for="option in USER_ASSOCIATED_ROLE_OPTIONS"
                    :key="option"
                    :class="{ 'is-selected': userForm.associatedRoles.includes(option) }"
                  >
                    <input
                      type="checkbox"
                      :checked="userForm.associatedRoles.includes(option)"
                      @change="toggleAssociatedRole(option)"
                    />
                    <span>{{ option }}</span>
                  </label>
                </div>
              </details>
            </div>
          </div>
        </template>

        <template v-else-if="isRiverEditor">
          <div
            class="river-editor-body"
            :class="{ 'lake-reference-body': isRiverLedgerEditor }"
          >
            <section
              v-show="riverStep === 1"
              class="river-basic-step"
              :class="{ 'lake-reference-basic-step': isRiverLedgerEditor }"
            >
              <div v-if="isRiverSectionEditor" class="river-form-section-head">
                <div>
                  <strong>{{ isRiverSectionEditor ? '河段基础档案' : '河流基础档案' }}</strong>
                  <small>{{ isRiverSectionEditor ? '编码与归属信息用于河段唯一标识和业务联动' : '参考河流基本信息调查表维护河流属性和空间信息' }}</small>
                </div>
                <span>必填项已标记</span>
              </div>

              <div v-if="isRiverSectionEditor" class="river-form-grid">
                <div class="river-field">
                  <span>所属河流 <b>*</b></span>
                  <div class="river-picker" @focusout="closeRiverPickerOnFocusOut">
                    <button
                      type="button"
                      class="river-picker-trigger"
                      :class="{ 'is-placeholder': !riverForm.name }"
                      :disabled="isReadonly || modalMode === 'edit'"
                      @click="openRiverPicker"
                    >
                      <SearchIcon />
                      <span>{{ riverForm.name || '搜索并选择所属河流' }}</span>
                      <ChevronDownIcon />
                    </button>
                    <div v-if="riverPickerOpen" class="river-picker-menu">
                      <label class="river-picker-search">
                        <SearchIcon />
                        <input v-model="riverPickerSearch" placeholder="搜索河流名称或编码" />
                      </label>
                      <div v-if="filteredRiverSectionRiverOptions.length" class="river-picker-options">
                        <button
                          v-for="option in filteredRiverSectionRiverOptions"
                          :key="option.code"
                          type="button"
                          :class="{ 'is-selected': option.name === riverForm.name }"
                          @click="selectRiverSectionRiver(option)"
                        >
                          <span>{{ option.name }}</span>
                          <small>{{ option.code }}</small>
                        </button>
                      </div>
                      <p v-else>未找到匹配河流</p>
                    </div>
                  </div>
                </div>
                <label class="river-field">
                  <span>河流编码 <b>*</b></span>
                  <input
                    :value="riverForm.code"
                    readonly
                    placeholder="选择所属河流后自动填充"
                  />
                </label>
                <label v-if="isRiverSectionEditor" class="river-field">
                  <span>河段名称</span>
                  <input
                    v-model="riverForm.sectionName"
                    :disabled="isReadonly || modalMode === 'edit'"
                    placeholder="请输入河段名称"
                  />
                </label>
                <label v-if="isRiverSectionEditor" class="river-field">
                  <span>河段编码</span>
                  <input
                    v-model="riverForm.sectionCode"
                    :disabled="isReadonly || modalMode === 'edit'"
                    placeholder="请输入河段编码"
                  />
                </label>

                <label class="river-field">
                  <span>{{ isRiverSectionEditor ? '河段管理级别' : '河流管理级别' }} <b>*</b></span>
                  <select
                    v-model="riverForm.classification"
                    :disabled="isReadonly"
                  >
                    <option>兵团级</option>
                    <option>师级</option>
                    <option>团级</option>
                    <option>连级</option>
                  </select>
                </label>
                <label v-if="isRiverSectionEditor" class="river-field">
                  <span>最高管理级别</span>
                  <select v-model="riverForm.highestLevel" disabled>
                    <option>兵团级</option>
                    <option>师级</option>
                    <option>团级</option>
                    <option>连级</option>
                  </select>
                </label>
                <div class="river-field river-field-wide-2">
                  <span>行政区划 <b>*</b></span>
                  <AdministrativeDivisionTreeSelect
                    :model-value="riverDivision"
                    :regions="administrativeRegionValues"
                    :disabled="isReadonly"
                    @update:model-value="applyRiverDivisionSelection"
                  />
                </div>
                <label class="river-field">
                  <span>所在水系</span>
                  <input v-model="riverForm.waterSystem" :disabled="isReadonly" placeholder="请输入所在水系" />
                </label>
                <label class="river-field">
                  <span>河段长度（km）</span>
                  <input v-model="riverForm.length" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                </label>
                <label class="river-field">
                  <span>流域面积（km²）</span>
                  <input v-model="riverForm.basinArea" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                </label>
                <label v-if="!isRiverLedgerEditor" class="river-field">
                  <span>起点</span>
                  <input v-model="riverForm.start" :disabled="isReadonly" placeholder="请输入起点" />
                </label>
                <label v-if="!isRiverLedgerEditor" class="river-field">
                  <span>终点</span>
                  <input v-model="riverForm.end" :disabled="isReadonly" placeholder="请输入终点" />
                </label>
                <label v-if="!isRiverLedgerEditor" class="river-field">
                  <span>{{ isRiverSectionEditor ? '河段跨界类型' : '跨界方式' }}</span>
                  <select v-model="riverForm.crossType" :disabled="isReadonly">
                    <option>上下游</option>
                    <option>左右岸</option>
                    <option>两者都有</option>
                  </select>
                </label>
                <label class="river-field">
                  <span>日常管理部门</span>
                  <input v-model="riverForm.department" :disabled="isReadonly" placeholder="请输入管理部门" />
                </label>
                <label v-if="!isRiverLedgerEditor" class="river-field">
                  <span>联系人</span>
                  <input v-model="riverForm.contact" :disabled="isReadonly" placeholder="请输入联系人" />
                </label>
                <label v-if="!isRiverLedgerEditor" class="river-field">
                  <span>联系电话</span>
                  <input v-model="riverForm.phone" :disabled="isReadonly" placeholder="请输入联系电话" />
                </label>

                <label class="river-field">
                  <span>河流等级</span>
                  <select v-model="riverForm.grade" :disabled="isReadonly">
                    <option>干流</option>
                    <option>一级河流</option>
                    <option>二级河流</option>
                    <option>三级河流</option>
                    <option>四级河流</option>
                    <option>五级河流</option>
                    <option>六级河流</option>
                    <option>平原区、区间河流</option>
                  </select>
                </label>
                <label class="river-field">
                  <span>行政区划与河流（段）位置关系</span>
                  <input
                    v-model="riverForm.positionRelation"
                    :disabled="isReadonly"
                    placeholder="请输入位置关系"
                  />
                </label>
                <label class="river-field">
                  <span>水文站（个）</span>
                  <input v-model="riverForm.gaugeCount" :disabled="isReadonly" inputmode="numeric" placeholder="0" />
                </label>

                <label v-if="!isRiverLedgerEditor" class="river-field">
                  <span>多年平均径流量（m³）</span>
                  <input v-model="riverForm.annualRunoff" :disabled="isReadonly" placeholder="请输入平均径流量" />
                </label>
                <label v-if="!isRiverLedgerEditor" class="river-field">
                  <span>多年平均枯水期流量（m³/s）</span>
                  <input v-model="riverForm.drySeasonRunoff" :disabled="isReadonly" placeholder="请输入枯水期流量" />
                </label>
                <label v-if="!isRiverLedgerEditor" class="river-field">
                  <span>左岸支流数量（条）</span>
                  <input v-model="riverForm.leftTributaries" :disabled="isReadonly" inputmode="numeric" placeholder="0" />
                </label>
                <label v-if="!isRiverLedgerEditor" class="river-field">
                  <span>右岸支流数量（条）</span>
                  <input v-model="riverForm.rightTributaries" :disabled="isReadonly" inputmode="numeric" placeholder="0" />
                </label>
                <label v-if="!isRiverSectionEditor" class="river-field">
                  <span>河流终止类型</span>
                  <select v-model="riverForm.terminationType" :disabled="isReadonly">
                    <option>汇入上一级河流</option>
                    <option>汇入湖泊</option>
                    <option>消失于沙漠</option>
                    <option>流入地下</option>
                    <option>流出兵团辖区</option>
                    <option>其他</option>
                  </select>
                </label>
                <label v-if="!isRiverLedgerEditor && !isRiverSectionEditor" class="river-field">
                  <span>河源类型</span>
                  <select v-model="riverForm.sourceType" :disabled="isReadonly">
                    <option>山区地表水</option>
                    <option>冰川融水</option>
                    <option>季节性积雪融水</option>
                    <option>地下水</option>
                    <option>湖泊沼泽汇流</option>
                    <option>其他</option>
                  </select>
                </label>
                <label v-if="!isRiverSectionEditor" class="river-field">
                  <span>河源经度</span>
                  <input v-model="riverForm.sourceLongitude" :disabled="isReadonly" inputmode="decimal" placeholder="0.0000" />
                </label>
                <label v-if="!isRiverSectionEditor" class="river-field">
                  <span>河源纬度</span>
                  <input v-model="riverForm.sourceLatitude" :disabled="isReadonly" inputmode="decimal" placeholder="0.0000" />
                </label>
                <label v-if="!isRiverLedgerEditor && !isRiverSectionEditor" class="river-field">
                  <span>河口经度</span>
                  <input v-model="riverForm.mouthLongitude" :disabled="isReadonly" inputmode="decimal" placeholder="0.0000" />
                </label>
                <label v-if="!isRiverLedgerEditor && !isRiverSectionEditor" class="river-field">
                  <span>河口纬度</span>
                  <input v-model="riverForm.mouthLatitude" :disabled="isReadonly" inputmode="decimal" placeholder="0.0000" />
                </label>
                <label v-if="!isRiverSectionEditor" class="river-field">
                  <span>填报单位</span>
                  <input v-model="riverForm.fillingUnit" :disabled="isReadonly" placeholder="请输入填报单位" />
                </label>
                <label v-if="!isRiverLedgerEditor && !isRiverSectionEditor" class="river-field">
                  <span>审核人</span>
                  <input v-model="riverForm.reviewer" :disabled="isReadonly" placeholder="请输入审核人" />
                </label>
                <label v-if="!isRiverLedgerEditor" class="river-field river-field-wide">
                  <span>治理目标</span>
                  <textarea
                    v-model="riverForm.treatmentTarget"
                    :disabled="isReadonly"
                    rows="2"
                    placeholder="请输入治理目标"
                  ></textarea>
                </label>
                <label v-if="!isRiverLedgerEditor" class="river-field river-field-wide">
                  <span>河流现状</span>
                  <textarea
                    v-model="riverForm.currentStatus"
                    :disabled="isReadonly"
                    rows="3"
                    placeholder="请输入河流现状"
                  ></textarea>
                </label>
                <label class="river-field river-field-wide-2">
                  <span>备注</span>
                  <textarea
                    v-model="riverForm.note"
                    :disabled="isReadonly"
                    rows="3"
                    :placeholder="`选填，记录${isRiverSectionEditor ? '河段' : '河流'}维护说明`"
                  ></textarea>
                </label>
                <div class="river-field river-field-wide-2">
                  <span>河段图片</span>
                  <div class="river-image-editor">
                    <img :src="riverForm.image || riverImageFallback" alt="河段图片预览" />
                    <div>
                      <strong>{{ riverImageFileName || '当前河段档案图片' }}</strong>
                      <small>支持 JPG、PNG，建议横向图片</small>
                      <label class="river-image-upload">
                        <ImageIcon />
                        选择图片
                        <input type="file" accept="image/*" :disabled="isReadonly" @change="handleRiverImageChange" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else-if="isRiverLedgerEditor" class="lake-reference-form">
                <section class="lake-reference-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <span class="lake-reference-card-badge">1</span>
                      <h3>河流名称及编码</h3>
                    </div>
                    <small>对应原表 1.1–1.6</small>
                  </header>

                  <div class="lake-reference-grid is-three">
                    <label class="lake-reference-field">
                      <span>1.1 河流名称 <b>*</b></span>
                      <input
                        v-model="riverForm.name"
                        :disabled="isReadonly"
                        placeholder="例如：玛纳斯河"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>1.2 河流编码 <b>*</b></span>
                      <input
                        v-model="riverForm.code"
                        :disabled="isReadonly"
                        placeholder="例如：BT-RV-659001"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>管理级别 <b>*</b></span>
                      <select
                        v-model="riverForm.classification"
                        :disabled="isReadonly"
                      >
                        <option>兵团级</option>
                        <option>师级</option>
                        <option>团级</option>
                        <option>连级</option>
                      </select>
                    </label>
                  </div>

                  <fieldset class="lake-reference-choice-group">
                    <legend>1.3 河流名称来源（单选）</legend>
                    <div class="lake-reference-options is-source">
                      <label
                        v-for="(option, index) in RIVER_NAME_SOURCE_OPTIONS"
                        :key="option"
                        class="lake-reference-option"
                        :class="{ 'is-other': option === '其他' }"
                      >
                        <input
                          v-model="riverForm.nameSource"
                          type="radio"
                          :value="option"
                          :disabled="isReadonly"
                        />
                        <i aria-hidden="true"></i>
                        <span>{{ index + 1 }}. {{ option }}</span>
                      </label>
                      <input
                        v-if="riverForm.nameSource === '其他'"
                        v-model="riverForm.nameSourceOther"
                        class="lake-reference-other-input"
                        :disabled="isReadonly"
                        placeholder="选择「8. 其他」时请补充来源依据"
                      />
                    </div>
                  </fieldset>

                  <div class="lake-reference-grid is-three">
                    <label class="lake-reference-field">
                      <span>1.4 区间河流名称</span>
                      <input
                        v-model="riverForm.intervalRiverName"
                        :disabled="isReadonly"
                        placeholder="分段/区间名称（选填）"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>1.5 河流其他名称</span>
                      <input
                        v-model="riverForm.alias"
                        :disabled="isReadonly"
                        placeholder="别名或历史名称（选填）"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>1.6 河流名称备注</span>
                      <input
                        v-model="riverForm.nameNote"
                        :disabled="isReadonly"
                        placeholder="名称变更说明（选填）"
                      />
                    </label>
                  </div>
                </section>

                <section class="lake-reference-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <span class="lake-reference-card-badge">2–6</span>
                      <h3>跨界类型、流经行政区、规模与流域水系</h3>
                    </div>
                  </header>

                  <fieldset class="lake-reference-choice-group">
                    <legend>2. 跨界类型（单选）</legend>
                    <div class="lake-reference-options is-compact">
                      <label
                        v-for="(option, index) in RIVER_CROSS_BOUNDARY_OPTIONS"
                        :key="option"
                        class="lake-reference-option"
                      >
                        <input
                          v-model="riverForm.crossBoundaryType"
                          type="radio"
                          :value="option"
                          :disabled="isReadonly"
                        />
                        <i aria-hidden="true"></i>
                        <span>{{ index + 1 }}. {{ option }}</span>
                      </label>
                    </div>
                  </fieldset>

                  <div class="lake-reference-grid is-three">
                    <label class="lake-reference-field">
                      <span>3. 流经行政区</span>
                      <AdministrativeDivisionMultiSelect
                        :model-value="riverRegionValues"
                        :regions="administrativeRegionValues"
                        :disabled="isReadonly"
                        placeholder="请选择流经行政区，可多选"
                        @update:model-value="applyRiverRegionsSelection"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>4. 河流长度</span>
                      <div class="lake-reference-unit-input">
                        <input
                          v-model="riverForm.length"
                          type="number"
                          min="0"
                          step="0.01"
                          inputmode="decimal"
                          :disabled="isReadonly"
                          placeholder="例如：132.70"
                        />
                        <span>km</span>
                      </div>
                    </label>
                    <label class="lake-reference-field">
                      <span>5. 流域面积</span>
                      <div class="lake-reference-unit-input">
                        <input
                          v-model="riverForm.basinArea"
                          type="number"
                          min="0"
                          step="0.01"
                          inputmode="decimal"
                          :disabled="isReadonly"
                          placeholder="例如：5156.00"
                        />
                        <span>km²</span>
                      </div>
                    </label>
                  </div>

                  <div class="river-reference-subsection">
                    <div class="lake-reference-grid is-three">
                      <label class="lake-reference-field">
                        <span>6.1 所在一级流域（区域）</span>
                        <input
                          v-model="riverForm.primaryBasin"
                          :disabled="isReadonly"
                          placeholder="例如：玛纳斯河流域"
                        />
                      </label>
                      <label class="lake-reference-field">
                        <span>6.2 所在水系</span>
                        <input
                          v-model="riverForm.waterSystem"
                          :disabled="isReadonly"
                          placeholder="例如：玛纳斯河水系"
                        />
                      </label>
                      <fieldset class="lake-reference-choice-group">
                        <legend>6.3 平原河网区河流</legend>
                        <div class="lake-reference-options is-compact">
                          <label
                            v-for="(option, index) in ['是', '否']"
                            :key="option"
                            class="lake-reference-option"
                          >
                            <input
                              v-model="riverForm.plainRiverNetwork"
                              type="radio"
                              :value="option"
                              :disabled="isReadonly"
                            />
                            <i aria-hidden="true"></i>
                            <span>{{ index + 1 }}. {{ option }}</span>
                          </label>
                        </div>
                      </fieldset>
                    </div>
                  </div>
                </section>

                <section class="lake-reference-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <span class="lake-reference-card-badge">7–9</span>
                      <h3>河流级别岸别与汇流关系</h3>
                    </div>
                  </header>

                  <div class="lake-reference-grid is-two">
                    <label class="lake-reference-field">
                      <span>7.1 河流级别</span>
                      <input
                        v-model="riverForm.grade"
                        :disabled="isReadonly"
                        placeholder="例如：干流、一级支流"
                      />
                    </label>
                    <fieldset class="lake-reference-choice-group">
                      <legend>7.2 岸别</legend>
                      <div class="lake-reference-options is-compact">
                        <label
                          v-for="(option, index) in RIVER_BANK_OPTIONS"
                          :key="option"
                          class="lake-reference-option"
                        >
                          <input
                            v-model="riverForm.riverBank"
                            type="radio"
                            :value="option"
                            :disabled="isReadonly"
                          />
                          <i aria-hidden="true"></i>
                          <span>{{ index === RIVER_BANK_OPTIONS.length - 1 ? 0 : index + 1 }}. {{ option }}</span>
                        </label>
                      </div>
                    </fieldset>
                  </div>

                  <div class="river-reference-subsection">
                    <div class="lake-reference-grid is-two">
                      <label class="lake-reference-field">
                        <span>8.1 上一级河流名称</span>
                        <input
                          v-model="riverForm.upperRiver"
                          :disabled="isReadonly"
                          placeholder="请输入上一级河流名称"
                        />
                      </label>
                      <label class="lake-reference-field">
                        <span>8.2 上一级河流编码</span>
                        <input
                          v-model="riverForm.upperRiverCode"
                          :disabled="isReadonly"
                          placeholder="请输入上一级河流编码"
                        />
                      </label>
                    </div>
                  </div>

                  <fieldset class="lake-reference-choice-group river-reference-subsection">
                    <legend>9. 河流终止类型（单选）</legend>
                    <div class="lake-reference-options is-compact">
                      <label
                        v-for="(option, index) in RIVER_TERMINATION_OPTIONS"
                        :key="option"
                        class="lake-reference-option"
                      >
                        <input
                          v-model="riverForm.terminationType"
                          type="radio"
                          :value="option"
                          :disabled="isReadonly"
                        />
                        <i aria-hidden="true"></i>
                        <span>{{ index + 1 }}. {{ option }}</span>
                      </label>
                      <label class="lake-reference-option">
                        <input
                          v-model="riverForm.terminationType"
                          type="radio"
                          value="其他"
                          :disabled="isReadonly"
                        />
                        <i aria-hidden="true"></i>
                        <span>7. 其他</span>
                      </label>
                    </div>
                    <input
                      v-if="riverForm.terminationType === '其他'"
                      v-model="riverForm.terminationTypeOther"
                      class="lake-reference-other-input"
                      :disabled="isReadonly"
                      placeholder="选择「7. 其他」时请补充说明"
                    />
                  </fieldset>
                </section>

                <section class="lake-reference-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <span class="lake-reference-card-badge">10–11</span>
                      <h3>河源位置与河口位置</h3>
                    </div>
                  </header>

                  <div class="river-reference-subsection">
                    <strong class="river-reference-subsection-title">10. 河源位置</strong>
                    <div class="lake-reference-grid is-two">
                      <label class="lake-reference-field">
                        <span>10.1 经度（度分秒）</span>
                        <input
                          v-model="riverForm.sourceLongitude"
                          :disabled="isReadonly"
                          placeholder="例如：86°01′04.80″"
                        />
                      </label>
                      <label class="lake-reference-field">
                        <span>10.2 纬度（度分秒）</span>
                        <input
                          v-model="riverForm.sourceLatitude"
                          :disabled="isReadonly"
                          placeholder="例如：43°39′14.40″"
                        />
                      </label>
                    </div>
                    <label class="lake-reference-field">
                      <span>10.3 河源地点</span>
                      <input
                        v-model="riverForm.sourceLocation"
                        :disabled="isReadonly"
                        placeholder="请填写行政区、地理实体或标志物"
                      />
                    </label>
                  </div>

                  <div class="river-reference-subsection">
                    <strong class="river-reference-subsection-title">11. 河口位置</strong>
                    <div class="lake-reference-grid is-two">
                      <label class="lake-reference-field">
                        <span>11.1 经度（度分秒）</span>
                        <input
                          v-model="riverForm.mouthLongitude"
                          :disabled="isReadonly"
                          placeholder="例如：86°07′15.60″"
                        />
                      </label>
                      <label class="lake-reference-field">
                        <span>11.2 纬度（度分秒）</span>
                        <input
                          v-model="riverForm.mouthLatitude"
                          :disabled="isReadonly"
                          placeholder="例如：45°49′44.40″"
                        />
                      </label>
                    </div>
                    <label class="lake-reference-field">
                      <span>11.3 河口地点</span>
                      <input
                        v-model="riverForm.mouthLocation"
                        :disabled="isReadonly"
                        placeholder="请填写行政区、地理实体或标志物"
                      />
                    </label>
                  </div>
                </section>

                <section class="lake-reference-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <span class="lake-reference-card-badge">12</span>
                      <h3>河流源头补给类型</h3>
                    </div>
                  </header>

                  <div class="lake-reference-options is-supply">
                    <label
                      v-for="(option, index) in RIVER_SOURCE_TYPE_OPTIONS"
                      :key="option"
                      class="lake-reference-option"
                    >
                      <input
                        type="checkbox"
                        :checked="riverForm.sourceType === option"
                        :disabled="isReadonly"
                        @change="toggleRiverSourceType(option, $event)"
                      />
                      <i aria-hidden="true"></i>
                      <span>{{ index + 1 }}. {{ option }}</span>
                    </label>
                    <label class="lake-reference-option">
                      <input
                        type="checkbox"
                        :checked="riverForm.sourceType === '其他'"
                        :disabled="isReadonly"
                        @change="toggleRiverSourceType('其他', $event)"
                      />
                      <i aria-hidden="true"></i>
                      <span>9. 其他</span>
                    </label>
                    <input
                      v-if="riverForm.sourceType === '其他'"
                      v-model="riverForm.sourceTypeOther"
                      class="lake-reference-other-input"
                      :disabled="isReadonly"
                      placeholder="选择「9. 其他」时请补充说明"
                    />
                  </div>
                </section>

                <section class="lake-reference-card lake-reference-signature-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <h3>填报、审核与报送单位签章信息</h3>
                    </div>
                    <small>填表日期 ≤ 审核日期 ≤ 报送日期</small>
                  </header>
                  <div class="lake-reference-grid is-four">
                    <label class="lake-reference-field">
                      <span>填表人</span>
                      <input v-model="riverForm.reporter" :disabled="isReadonly" placeholder="姓名" />
                    </label>
                    <label class="lake-reference-field">
                      <span>联系电话</span>
                      <input
                        v-model="riverForm.reporterPhone"
                        type="tel"
                        :disabled="isReadonly"
                        placeholder="手机号或区号-座机"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>工作单位</span>
                      <input
                        v-model="riverForm.reporterOrg"
                        :disabled="isReadonly"
                        placeholder="单位全称"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>填表日期</span>
                      <input v-model="riverForm.reportDate" type="date" :disabled="isReadonly" />
                    </label>
                    <label class="lake-reference-field">
                      <span>审核人</span>
                      <input v-model="riverForm.reviewer" :disabled="isReadonly" placeholder="姓名" />
                    </label>
                    <label class="lake-reference-field">
                      <span>联系电话</span>
                      <input
                        v-model="riverForm.reviewerPhone"
                        type="tel"
                        :disabled="isReadonly"
                        placeholder="手机号或区号-座机"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>工作单位</span>
                      <input
                        v-model="riverForm.reviewerOrg"
                        :disabled="isReadonly"
                        placeholder="单位全称"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>审核日期</span>
                      <input v-model="riverForm.reviewDate" type="date" :disabled="isReadonly" />
                    </label>
                    <label class="lake-reference-field is-span-three">
                      <span>报送单位负责人</span>
                      <input
                        v-model="riverForm.submitLeader"
                        :disabled="isReadonly"
                        placeholder="报送单位分管负责人姓名"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>报送日期</span>
                      <input v-model="riverForm.submitDate" type="date" :disabled="isReadonly" />
                    </label>
                  </div>
                </section>
              </div>

              <div v-else class="river-form-groups river-form-groups-numbered">
                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>1、河流名称及编码</strong>
                  </header>
                  <div class="river-form-group-grid">
                    <label class="river-field">
                      <span>河流名称</span>
                      <input v-model="riverForm.name" :disabled="isReadonly" placeholder="请输入河流名称" />
                    </label>
                    <label class="river-field">
                      <span>河流编码</span>
                      <input v-model="riverForm.code" :disabled="isReadonly" placeholder="请输入河流编码" />
                    </label>
                    <label class="river-field">
                      <span>河流名称来源</span>
                      <select v-model="riverForm.nameSource" :disabled="isReadonly">
                        <option>国家地名信息库</option>
                        <option>标准地名出版物</option>
                        <option>第一次全国水利普查</option>
                        <option>地方志</option>
                        <option>参照离河口最近乡镇或村庄名称命名</option>
                        <option>参照上一级河流名称命名</option>
                        <option>省级行政区简称加河流编码命名</option>
                        <option>其他</option>
                      </select>
                    </label>
                    <label class="river-field">
                      <span>区间河流名称</span>
                      <input v-model="riverForm.intervalRiverName" :disabled="isReadonly" placeholder="请输入区间河流名称" />
                    </label>
                    <label class="river-field">
                      <span>河流其他名称</span>
                      <input v-model="riverForm.alias" :disabled="isReadonly" placeholder="请输入河流其他名称" />
                    </label>
                    <label class="river-field">
                      <span>河流名称备注</span>
                      <input v-model="riverForm.nameNote" :disabled="isReadonly" placeholder="请输入河流名称备注" />
                    </label>
                  </div>
                </section>

                <div class="river-form-row">
                  <section class="river-form-group">
                    <header class="river-form-group-head">
                      <strong>2、跨界类型</strong>
                    </header>
                    <div class="river-form-group-grid">
                      <label class="river-field river-field-wide-2">
                        <span class="sr-only">跨界类型</span>
                        <select v-model="riverForm.crossBoundaryType" :disabled="isReadonly">
                          <option>跨国并跨省</option>
                          <option>跨国</option>
                          <option>跨省</option>
                          <option>跨地市</option>
                          <option>跨县</option>
                          <option>县界内</option>
                        </select>
                      </label>
                    </div>
                  </section>

                  <section class="river-form-group">
                    <header class="river-form-group-head">
                      <strong>3、流经行政区</strong>
                    </header>
                    <div class="river-form-group-grid">
                      <label class="river-field river-field-wide-2">
                        <span class="sr-only">流经行政区</span>
                        <input v-model="riverForm.region" :disabled="isReadonly" placeholder="兵团 / 师 / 团 / 连" />
                      </label>
                    </div>
                  </section>
                </div>

                <div class="river-form-row">
                  <section class="river-form-group">
                    <header class="river-form-group-head">
                      <strong>4、河流长度</strong>
                    </header>
                    <div class="river-form-group-grid">
                      <label class="river-field river-field-wide-2">
                        <span class="sr-only">河流长度（km）</span>
                        <input v-model="riverForm.length" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                      </label>
                    </div>
                  </section>

                  <section class="river-form-group">
                    <header class="river-form-group-head">
                      <strong>5、流域面积</strong>
                    </header>
                    <div class="river-form-group-grid">
                      <label class="river-field river-field-wide-2">
                        <span class="sr-only">流域面积（km²）</span>
                        <input v-model="riverForm.basinArea" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                      </label>
                    </div>
                  </section>
                </div>

                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>6、所在一级流域（区域）和水系</strong>
                  </header>
                  <div class="river-form-group-grid">
                    <label class="river-field">
                      <span>所在一级流域（区域）</span>
                      <input v-model="riverForm.primaryBasin" :disabled="isReadonly" placeholder="请输入一级流域或区域" />
                    </label>
                    <label class="river-field">
                      <span>所在水系</span>
                      <input v-model="riverForm.waterSystem" :disabled="isReadonly" placeholder="请输入所在水系" />
                    </label>
                    <label class="river-field">
                      <span>平原河网区河流</span>
                      <select v-model="riverForm.plainRiverNetwork" :disabled="isReadonly">
                        <option>是</option>
                        <option>否</option>
                      </select>
                    </label>
                  </div>
                </section>

                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>7、河流级别和岸别</strong>
                  </header>
                  <div class="river-form-group-grid">
                    <label class="river-field">
                      <span>河流级别</span>
                      <select v-model="riverForm.grade" :disabled="isReadonly">
                        <option>干流</option>
                        <option>一级河流</option>
                        <option>二级河流</option>
                        <option>三级河流</option>
                        <option>四级河流</option>
                        <option>五级河流</option>
                        <option>六级河流</option>
                        <option>平原区、区间河流</option>
                      </select>
                    </label>
                    <label class="river-field">
                      <span>岸别</span>
                      <select v-model="riverForm.riverBank" :disabled="isReadonly">
                        <option>左岸</option>
                        <option>右岸</option>
                        <option>无法确定</option>
                      </select>
                    </label>
                  </div>
                </section>

                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>8、上一级河流</strong>
                  </header>
                  <div class="river-form-group-grid">
                    <label class="river-field">
                      <span>河流名称</span>
                      <input v-model="riverForm.upperRiver" :disabled="isReadonly" placeholder="请输入上一级河流名称" />
                    </label>
                    <label class="river-field">
                      <span>河流编码</span>
                      <input v-model="riverForm.upperRiverCode" :disabled="isReadonly" placeholder="请输入上一级河流编码" />
                    </label>
                  </div>
                </section>

                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>9、河流终止类型</strong>
                  </header>
                  <div class="river-form-group-grid is-half-field-grid">
                    <label class="river-field">
                      <span class="sr-only">终止类型</span>
                      <select v-model="riverForm.terminationType" :disabled="isReadonly">
                        <option>入海</option>
                        <option>汇入湖泊</option>
                        <option>消亡于沙漠</option>
                        <option>汇入上一级河流</option>
                        <option>流入地下</option>
                        <option>流出国境</option>
                        <option>其他</option>
                      </select>
                    </label>
                  </div>
                </section>

                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>10、河源位置</strong>
                  </header>
                  <div class="river-form-group-grid">
                    <label class="river-field">
                      <span>河源经度（°）</span>
                      <input
                        v-model="riverForm.sourceLongitude"
                        :disabled="isReadonly"
                        type="number"
                        min="73.5"
                        max="96"
                        step="0.0001"
                        placeholder="0.0000"
                      />
                    </label>
                    <label class="river-field">
                      <span>河源纬度（°）</span>
                      <input
                        v-model="riverForm.sourceLatitude"
                        :disabled="isReadonly"
                        type="number"
                        min="34.7"
                        max="48.4"
                        step="0.0001"
                        placeholder="0.0000"
                      />
                    </label>
                    <label class="river-field river-field-wide">
                      <span>河源地点</span>
                      <input
                        v-model="riverForm.sourceLocation"
                        :disabled="isReadonly"
                        placeholder="行政区、地理实体或标志物"
                      />
                    </label>
                  </div>
                </section>

                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>11、河口位置</strong>
                  </header>
                  <div class="river-form-group-grid">
                    <label class="river-field">
                      <span>河口经度（°）</span>
                      <input
                        v-model="riverForm.mouthLongitude"
                        :disabled="isReadonly"
                        type="number"
                        min="73.5"
                        max="96"
                        step="0.0001"
                        placeholder="0.0000"
                      />
                    </label>
                    <label class="river-field">
                      <span>河口纬度（°）</span>
                      <input
                        v-model="riverForm.mouthLatitude"
                        :disabled="isReadonly"
                        type="number"
                        min="34.7"
                        max="48.4"
                        step="0.0001"
                        placeholder="0.0000"
                      />
                    </label>
                    <label class="river-field river-field-wide">
                      <span>河口地点</span>
                      <input
                        v-model="riverForm.mouthLocation"
                        :disabled="isReadonly"
                        placeholder="行政区、地理实体或标志物"
                      />
                    </label>
                  </div>
                </section>

                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>12、河流源头补给类型</strong>
                  </header>
                  <div class="river-form-group-grid">
                    <label class="river-field river-field-wide-2">
                      <span class="sr-only">补给类型</span>
                      <select v-model="riverForm.sourceType" :disabled="isReadonly">
                        <option>冰川融水</option>
                        <option>季节性积雪融水</option>
                        <option>地下水</option>
                        <option>湖泊沼泽汇流</option>
                        <option>山区地表水</option>
                        <option>冻土冻融</option>
                        <option>工程汇流</option>
                        <option>流入国境</option>
                        <option>其他</option>
                      </select>
                    </label>
                    <div class="river-field river-field-wide-2">
                      <span>附件上传</span>
                      <div class="river-attachment-row">
                        <label class="river-image-upload">
                          <UploadIcon />
                          选择附件
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                            :disabled="isReadonly"
                            @change="handleRiverAttachmentChange"
                          />
                        </label>
                        <span>{{ riverForm.sourceAttachmentName || '未选择附件' }}</span>
                      </div>
                    </div>
                  </div>
                </section>

              </div>
            </section>

            <section v-show="riverStep === 2" class="river-map-step">
              <div
                class="river-map-canvas"
                :class="{ 'is-readonly': isReadonly }"
              >
                <img
                  :src="satelliteImage"
                  :alt="`${isRiverSectionEditor ? '河段' : '河流'}位置标绘卫星底图`"
                />
                <div class="river-map-grid"></div>
                <svg class="river-map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <polyline
                    v-if="riverPreviewPoints.length > 1"
                    :points="riverPolylinePoints"
                    fill="none"
                    vector-effect="non-scaling-stroke"
                  />
                </svg>
                <span
                  v-for="point in riverPreviewPoints"
                  :key="point.id"
                  class="river-map-point"
                  :style="{ left: `${point.x}%`, top: `${point.y}%` }"
                  :title="`E ${formatCoordinate(point.longitude)}° / N ${formatCoordinate(point.latitude)}°`"
                ></span>
                <div class="river-map-tools" @click.stop>
                  <button type="button" title="清空坐标点" :disabled="!riverPoints.length" @click="clearRiverPoints">
                    <DeleteIcon />
                  </button>
                </div>
                <div class="river-map-tip">
                  <LocationIcon />
                  坐标输入后实时预览
                </div>
                <div class="river-map-status">CGCS2000 · 新疆生产建设兵团</div>
              </div>

              <aside class="river-point-panel">
                <header>
                  <div>
                    <span>{{ isRiverSectionEditor ? '河段坐标点' : '河流坐标点' }}</span>
                    <small>沿河流或河段走向依次标记</small>
                  </div>
                  <div class="river-point-header-actions">
                    <strong>{{ riverPoints.length }}</strong>
                    <button type="button" title="新增坐标点" @click="addRiverPointManually">
                      <AddIcon />
                    </button>
                  </div>
                </header>
                <div v-if="riverPoints.length" class="river-point-list">
                  <div v-for="point in riverPoints" :key="point.id" class="river-point-row">
                    <div class="river-point-inputs">
                      <label>
                        <span>经度</span>
                        <input
                          v-model.number="point.longitude"
                          type="number"
                          min="73.5"
                          max="96"
                          step="0.0001"
                          aria-label="经度"
                          @input="syncRiverPointFromCoordinates(point)"
                        />
                      </label>
                      <label>
                        <span>纬度</span>
                        <input
                          v-model.number="point.latitude"
                          type="number"
                          min="34.7"
                          max="48.4"
                          step="0.0001"
                          aria-label="纬度"
                          @input="syncRiverPointFromCoordinates(point)"
                        />
                      </label>
                    </div>
                    <button type="button" title="删除该坐标点" @click="removeRiverPoint(point.id)">
                      <CloseIcon />
                    </button>
                  </div>
                </div>
                <div v-else class="river-point-empty">
                  <LocationIcon />
                  <span>暂无{{ isRiverSectionEditor ? '河段' : '河流' }}坐标点</span>
                </div>
                <footer>
                  <button type="button" :disabled="!riverPoints.length" @click="clearRiverPoints">
                    <DeleteIcon />
                    清空
                  </button>
                </footer>
              </aside>
            </section>
          </div>
        </template>

        <template v-else-if="isLakeEditor">
          <div
            class="river-editor-body"
            :class="{ 'lake-reference-body': isLakeLedgerEditor }"
          >
            <section
              v-show="lakeStep === 1"
              class="river-basic-step lake-basic-step"
              :class="{ 'lake-reference-basic-step': isLakeLedgerEditor }"
            >
              <div v-if="!isLakeLedgerEditor" class="river-form-section-head">
                <span>必填项已标记</span>
              </div>

              <div v-if="isLakeSectionEditor" class="lake-section-editor-form">
                <div class="river-form-grid">
                                    <div class="river-field">
                    <span>所属湖泊 <b>*</b></span>
                    <div class="river-picker" @focusout="closeLakePickerOnFocusOut">
                      <button
                        type="button"
                        class="river-picker-trigger"
                        :class="{ 'is-placeholder': !lakeForm.name }"
                        :disabled="isReadonly"
                        @click="openLakePicker"
                      >
                        <SearchIcon />
                        <span>{{ lakeForm.name || '搜索并选择湖泊' }}</span>
                        <ChevronDownIcon />
                      </button>
                      <div v-if="lakePickerOpen" class="river-picker-menu">
                        <label class="river-picker-search">
                          <SearchIcon />
                          <input v-model="lakePickerSearch" placeholder="搜索湖泊名称或编码" />
                        </label>
                        <div v-if="filteredLakeSectionLakeOptions.length" class="river-picker-options">
                          <button
                            v-for="option in filteredLakeSectionLakeOptions"
                            :key="option.code"
                            type="button"
                            :class="{ 'is-selected': option.name === lakeForm.name }"
                            @click="selectLakeSectionLake(option)"
                          >
                            <span>{{ option.name }}</span>
                            <small>{{ option.code }}</small>
                          </button>
                        </div>
                        <p v-else>未找到匹配湖泊</p>
                      </div>
                    </div>
                  </div>
                  <label class="river-field">
                    <span>湖泊编码 <b>*</b></span>
                    <input
                      v-model="lakeForm.code"
                      :disabled="isReadonly || modalMode === 'edit'"
                      placeholder="请输入湖泊编码"
                    />
                  </label>
                  <label class="river-field">
                    <span>最高管理级别</span>
                    <select
                      v-model="lakeForm.classification"
                      disabled
                    >
                      <option>兵团级</option>
                      <option>师级</option>
                      <option>团级</option>
                      <option>连级</option>
                    </select>
                  </label>
                  <label class="river-field">
                    <span>湖片名称 <b>*</b></span>
                    <input
                      v-model="lakeForm.sectionName"
                      :disabled="isReadonly || modalMode === 'edit'"
                      placeholder="请输入湖片名称"
                    />
                  </label>
                  <label class="river-field">
                    <span>湖片编号 <b>*</b></span>
                    <input
                      v-model="lakeForm.sectionCode"
                      :disabled="isReadonly || modalMode === 'edit'"
                      placeholder="请输入湖片编号"
                    />
                  </label>
                  <label class="river-field">
                    <span>行政区划 <b>*</b></span>
                    <input
                      v-model="lakeForm.region"
                      :disabled="isReadonly || modalMode === 'edit'"
                      placeholder="兵团 / 师 / 团 / 连"
                    />
                  </label>
                  <label class="river-field">
                    <span>湖泊等级</span>
                    <select v-model="lakeForm.grade" :disabled="isReadonly">
                      <option>大型</option>
                      <option>小型</option>
                    </select>
                  </label>
                  <label class="river-field">
                    <span>所在水系</span>
                    <input v-model="lakeForm.waterSystem" :disabled="isReadonly" placeholder="请输入所在水系" />
                  </label>
                  <div class="river-field river-field-wide-2">
                    <span>中心位置</span>
                    <div class="lake-coordinate-editor">
                      <label>
                        <span>经度</span>
                        <input
                          v-model="lakeForm.centerLongitude"
                          type="number"
                          min="73.5"
                          max="96"
                          step="0.0001"
                          :disabled="isReadonly"
                        />
                      </label>
                      <label>
                        <span>纬度</span>
                        <input
                          v-model="lakeForm.centerLatitude"
                          type="number"
                          min="34.7"
                          max="48.4"
                          step="0.0001"
                          :disabled="isReadonly"
                        />
                      </label>
                      <button type="button" :disabled="isReadonly" @click="goToLakeStep(2)">
                        <LocationIcon />
                        选择位置
                      </button>
                    </div>
                  </div>
                  <label class="river-field">
                    <span>正常蓄水位（m）</span>
                    <input v-model="lakeForm.normalLevel" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                  </label>
                  <label class="river-field">
                    <span>最低调蓄水位（m）</span>
                    <input v-model="lakeForm.minimumLevel" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                  </label>
                  <label class="river-field">
                    <span>集水面积（km²）</span>
                    <input v-model="lakeForm.catchmentArea" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                  </label>
                  <label class="river-field">
                    <span>湖片面积（km²）</span>
                    <input v-model="lakeForm.waterArea" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                  </label>
                  <label class="river-field">
                    <span>平均水深（m）</span>
                    <input v-model="lakeForm.averageDepth" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                  </label>
                  <label class="river-field">
                    <span>最大水深（m）</span>
                    <input v-model="lakeForm.maximumDepth" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                  </label>
                  <label class="river-field">
                    <span>湖片容积（万 m³）</span>
                    <input v-model="lakeForm.volume" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                  </label>
                  <label class="river-field">
                    <span>是否跨界</span>
                    <select v-model="lakeForm.crossBoundary" :disabled="isReadonly">
                      <option>否</option>
                      <option>是</option>
                    </select>
                  </label>
                  <label class="river-field river-field-wide">
                    <span>治理目标</span>
                    <textarea
                      v-model="lakeForm.treatmentTarget"
                      :disabled="isReadonly"
                      rows="2"
                      placeholder="请输入治理目标"
                    ></textarea>
                  </label>
                  <label class="river-field river-field-wide">
                    <span>湖泊现状</span>
                    <textarea
                      v-model="lakeForm.currentStatus"
                      :disabled="isReadonly"
                      rows="3"
                      placeholder="请输入湖泊现状"
                    ></textarea>
                  </label>
                  <label class="river-field river-field-wide-2">
                    <span>备注</span>
                    <textarea
                      v-model="lakeForm.note"
                      :disabled="isReadonly"
                      rows="3"
                      placeholder="选填，记录湖片档案维护说明"
                    ></textarea>
                  </label>
                  <div class="river-field river-field-wide-2">
                    <span>湖片图片</span>
                    <div class="lake-image-editor">
                      <div class="lake-image-grid">
                        <figure v-for="(image, index) in lakeForm.images" :key="`${image.slice(0, 24)}-${index}`">
                          <img :src="image" alt="湖片图片预览" />
                          <button type="button" title="删除图片" @click="removeLakeImage(index)">
                            <CloseIcon />
                          </button>
                        </figure>
                      </div>
                      <label class="river-image-upload">
                        <ImageIcon />
                        上传图片
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          :disabled="isReadonly"
                          @change="handleLakeImagesChange"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <section class="lake-river-section">
                  <header>
                    <div>
                      <strong>主要出入湖河流</strong>
                      <small>维护与湖片存在水力联系的入湖、出湖河流</small>
                    </div>
                    <button type="button" :disabled="isReadonly" @click="addLakeRiverEntry">
                      <AddIcon />
                      新增一行
                    </button>
                  </header>
                  <div class="lake-river-table-wrap">
                    <table class="lake-river-table">
                      <thead>
                        <tr>
                          <th>河流名称</th>
                          <th>类型</th>
                          <th>河流编码</th>
                          <th>交会位置经度</th>
                          <th>交会位置纬度</th>
                          <th>多年平均入湖/出湖水量（万 m³）</th>
                          <th>操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="entry in lakeRiverEntries" :key="entry.id">
                          <td><input v-model="entry.name" :disabled="isReadonly" placeholder="请输入河流名称" /></td>
                          <td>
                            <select v-model="entry.type" :disabled="isReadonly">
                              <option>入湖</option>
                              <option>出湖</option>
                            </select>
                          </td>
                          <td><input v-model="entry.code" :disabled="isReadonly" placeholder="请输入河流编码" /></td>
                          <td><input v-model="entry.longitude" :disabled="isReadonly" inputmode="decimal" placeholder="0.0000" /></td>
                          <td><input v-model="entry.latitude" :disabled="isReadonly" inputmode="decimal" placeholder="0.0000" /></td>
                          <td><input v-model="entry.volume" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" /></td>
                          <td>
                            <button
                              type="button"
                              class="lake-river-remove"
                              title="删除该行"
                              :disabled="isReadonly"
                              @click="removeLakeRiverEntry(entry.id)"
                            >
                              <DeleteIcon />
                            </button>
                          </td>
                        </tr>
                        <tr v-if="!lakeRiverEntries.length">
                          <td colspan="7" class="lake-river-empty">暂无主要出入湖河流，请点击“新增一行”添加</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>

              <div v-else class="lake-reference-form">
                <section class="lake-reference-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <span class="lake-reference-card-badge">1</span>
                      <h3>湖泊名称及编码</h3>
                    </div>
                    <small>对应原表 1.1–1.5</small>
                  </header>

                  <div class="lake-reference-grid is-three">
                    <label class="lake-reference-field">
                      <span>1.1 湖泊名称 <b>*</b></span>
                      <input
                        v-model="lakeForm.name"
                        :disabled="isReadonly"
                        placeholder="例如：太湖"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>1.2 湖泊编码 <b>*</b></span>
                      <input
                        v-model="lakeForm.code"
                        :disabled="isReadonly"
                        placeholder="12位编码，例如：F32000000001"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>管理级别 <b>*</b></span>
                      <select v-model="lakeForm.classification" :disabled="isReadonly">
                        <option v-for="level in USER_LEVEL_OPTIONS" :key="level" :value="level">
                          {{ level }}
                        </option>
                      </select>
                    </label>
                  </div>

                  <fieldset class="lake-reference-choice-group">
                    <legend>1.3 湖泊名称来源（单选） <b>*</b></legend>
                    <div class="lake-reference-options is-source">
                      <label
                        v-for="(option, index) in LAKE_NAME_SOURCE_OPTIONS"
                        :key="option"
                        class="lake-reference-option"
                        :class="{ 'is-other': option === '其他' }"
                      >
                        <input
                          v-model="lakeForm.nameSource"
                          type="radio"
                          :value="option"
                          :disabled="isReadonly"
                        />
                        <i aria-hidden="true"></i>
                        <span>{{ index + 1 }}. {{ option }}</span>
                      </label>
                      <input
                        v-if="lakeForm.nameSource === '其他'"
                        v-model="lakeForm.nameSourceOther"
                        class="lake-reference-other-input"
                        :disabled="isReadonly"
                        placeholder="请补充来源依据"
                      />
                    </div>
                  </fieldset>

                  <div class="lake-reference-grid is-two">
                    <label class="lake-reference-field">
                      <span>1.4 湖泊其他名称</span>
                      <input
                        v-model="lakeForm.alias"
                        :disabled="isReadonly"
                        placeholder="如：震泽、笠泽（选填）"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>1.5 湖泊名称备注</span>
                      <input
                        v-model="lakeForm.nameNote"
                        :disabled="isReadonly"
                        placeholder="名称变更或地方习惯称呼说明（选填）"
                      />
                    </label>
                  </div>
                </section>

                <section class="lake-reference-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <span class="lake-reference-card-badge">2–4</span>
                      <h3>跨界类型、行政区与水面面积</h3>
                    </div>
                  </header>

                  <fieldset class="lake-reference-choice-group">
                    <legend>2. 跨界类型（单选） <b>*</b></legend>
                    <div class="lake-reference-options is-compact">
                      <label
                        v-for="(option, index) in LAKE_CROSS_BOUNDARY_OPTIONS"
                        :key="option"
                        class="lake-reference-option"
                      >
                        <input
                          v-model="lakeForm.crossBoundaryType"
                          type="radio"
                          :value="option"
                          :disabled="isReadonly"
                        />
                        <i aria-hidden="true"></i>
                        <span>{{ index + 1 }}. {{ option }}</span>
                      </label>
                    </div>
                  </fieldset>

                  <div class="lake-reference-grid is-two">
                    <div class="lake-reference-field">
                      <span>3. 所属行政区 <b>*</b></span>
                      <AdministrativeDivisionTreeSelect
                        :model-value="lakeDivision"
                        :regions="administrativeRegionValues"
                        :disabled="isReadonly"
                        placeholder="请选择兵团、师、团、连行政区划"
                        @update:model-value="applyLakeDivisionSelection"
                      />
                    </div>
                    <label class="lake-reference-field">
                      <span>4. 常年水面面积 <b>*</b></span>
                      <div class="lake-reference-unit-input">
                        <input
                          v-model="lakeForm.waterArea"
                          type="number"
                          min="0"
                          step="0.01"
                          inputmode="decimal"
                          :disabled="isReadonly"
                          placeholder="例如：2338.10"
                        />
                        <span>km²</span>
                      </div>
                    </label>
                  </div>
                </section>

                <section class="lake-reference-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <span class="lake-reference-card-badge">5–7</span>
                      <h3>流域水系、咸淡水与冰湖属性</h3>
                    </div>
                  </header>

                  <div class="lake-reference-grid is-two">
                    <label class="lake-reference-field">
                      <span>5.1 所在一级流域（区域） <b>*</b></span>
                      <input
                        v-model="lakeForm.primaryBasin"
                        :disabled="isReadonly"
                        placeholder="例如：长江流域"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>5.2 所在水系 <b>*</b></span>
                      <input
                        v-model="lakeForm.waterSystem"
                        :disabled="isReadonly"
                        placeholder="例如：太湖水系"
                      />
                    </label>
                  </div>

                  <div class="lake-reference-grid is-two is-property-row">
                    <fieldset class="lake-reference-choice-group">
                      <legend>6. 咸淡水属性 <b>*</b></legend>
                      <div class="lake-reference-options is-compact">
                        <label
                          v-for="(option, index) in LAKE_WATER_TASTE_OPTIONS"
                          :key="option"
                          class="lake-reference-option"
                        >
                          <input
                            v-model="lakeForm.waterTaste"
                            type="radio"
                            :value="option"
                            :disabled="isReadonly"
                          />
                          <i aria-hidden="true"></i>
                          <span>{{ index + 1 }}. {{ option }}</span>
                        </label>
                      </div>
                    </fieldset>

                    <div class="lake-reference-glacial-block">
                      <fieldset class="lake-reference-choice-group">
                        <legend>7.1 是否为冰湖 <b>*</b></legend>
                        <div class="lake-reference-options is-compact">
                          <label
                            v-for="(option, index) in LAKE_GLACIAL_OPTIONS"
                            :key="option"
                            class="lake-reference-option"
                          >
                            <input
                              v-model="lakeForm.iceLake"
                              type="radio"
                              :value="option"
                              :disabled="isReadonly"
                            />
                            <i aria-hidden="true"></i>
                            <span>{{ index + 1 }}. {{ option }}</span>
                          </label>
                        </div>
                      </fieldset>
                      <fieldset
                        class="lake-reference-choice-group is-subgroup"
                        :class="{ 'is-disabled': lakeForm.iceLake !== '是' }"
                      >
                        <legend>7.2 冰湖类型（仅 7.1 选“是”时可选）</legend>
                        <div class="lake-reference-options is-compact">
                          <label
                            v-for="(option, index) in LAKE_GLACIAL_TYPE_OPTIONS"
                            :key="option"
                            class="lake-reference-option"
                          >
                            <input
                              v-model="lakeForm.iceType"
                              type="radio"
                              :value="option"
                              :disabled="isReadonly || lakeForm.iceLake !== '是'"
                            />
                            <i aria-hidden="true"></i>
                            <span>{{ index + 1 }}. {{ option }}</span>
                          </label>
                        </div>
                      </fieldset>
                    </div>
                  </div>
                </section>

                <section class="lake-reference-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <span class="lake-reference-card-badge">8–9</span>
                      <h3>入湖河流与出湖河流</h3>
                    </div>
                  </header>
                  <div class="lake-reference-grid is-two">
                    <label class="lake-reference-field">
                      <span>8.1 入湖河流名称</span>
                      <input
                        v-model="lakeForm.inflowRiverName"
                        :disabled="isReadonly"
                        placeholder="多条河流用顿号分隔"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>8.2 入湖河流编码</span>
                      <input
                        v-model="lakeForm.inflowRiverCode"
                        :disabled="isReadonly"
                        placeholder="与名称顺序对应"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>9.1 出湖河流名称</span>
                      <input
                        v-model="lakeForm.outflowRiverName"
                        :disabled="isReadonly"
                        placeholder="无出湖河流请填“无”"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>9.2 出湖河流编码</span>
                      <input
                        v-model="lakeForm.outflowRiverCode"
                        :disabled="isReadonly"
                        placeholder="与名称顺序对应"
                      />
                    </label>
                  </div>
                </section>

                <section class="lake-reference-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <span class="lake-reference-card-badge">10–12</span>
                      <h3>湖泊特征位置、水深与容积</h3>
                    </div>
                  </header>
                  <div class="lake-reference-grid is-two">
                    <label class="lake-reference-field">
                      <span>10.1 经度（度分秒） <b>*</b></span>
                      <input
                        v-model="lakeForm.longitudeText"
                        :disabled="isReadonly"
                        placeholder="例如：120°08′45.12″"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>10.2 纬度（度分秒） <b>*</b></span>
                      <input
                        v-model="lakeForm.latitudeText"
                        :disabled="isReadonly"
                        placeholder="例如：31°12′18.30″"
                      />
                    </label>
                  </div>
                  <div class="lake-reference-grid is-three">
                    <label class="lake-reference-field">
                      <span>11.1 平均水深 <b>*</b></span>
                      <div class="lake-reference-unit-input">
                        <input
                          v-model="lakeForm.averageDepth"
                          type="number"
                          min="0"
                          step="0.01"
                          inputmode="decimal"
                          :disabled="isReadonly"
                          placeholder="1.89"
                        />
                        <span>m</span>
                      </div>
                    </label>
                    <label class="lake-reference-field">
                      <span>11.2 最大水深 <b>*</b></span>
                      <div class="lake-reference-unit-input">
                        <input
                          v-model="lakeForm.maximumDepth"
                          type="number"
                          min="0"
                          step="0.01"
                          inputmode="decimal"
                          :disabled="isReadonly"
                          placeholder="3.34"
                        />
                        <span>m</span>
                      </div>
                    </label>
                    <label class="lake-reference-field">
                      <span>12. 湖泊容积 <b>*</b></span>
                      <div class="lake-reference-unit-input">
                        <input
                          v-model="lakeForm.volume"
                          type="number"
                          min="0"
                          step="0.01"
                          inputmode="decimal"
                          :disabled="isReadonly"
                          placeholder="442800.00"
                        />
                        <span>万 m³</span>
                      </div>
                    </label>
                  </div>
                </section>

                <section class="lake-reference-card lake-reference-signature-card">
                  <header class="lake-reference-card-head">
                    <div>
                      <h3>填报、审核与报送单位签章信息</h3>
                    </div>
                    <small>填表日期 ≤ 审核日期 ≤ 报送日期</small>
                  </header>
                  <div class="lake-reference-grid is-four">
                    <label class="lake-reference-field">
                      <span>填表人 <b>*</b></span>
                      <input
                        v-model="lakeForm.reporter"
                        :disabled="isReadonly"
                        placeholder="姓名"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>联系电话 <b>*</b></span>
                      <input
                        v-model="lakeForm.reporterPhone"
                        type="tel"
                        :disabled="isReadonly"
                        placeholder="手机号或区号-座机"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>工作单位 <b>*</b></span>
                      <input
                        v-model="lakeForm.reporterOrg"
                        :disabled="isReadonly"
                        placeholder="单位全称"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>填表日期 <b>*</b></span>
                      <input
                        v-model="lakeForm.reportDate"
                        type="date"
                        :disabled="isReadonly"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>审核人 <b>*</b></span>
                      <input
                        v-model="lakeForm.reviewer"
                        :disabled="isReadonly"
                        placeholder="姓名"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>联系电话 <b>*</b></span>
                      <input
                        v-model="lakeForm.reviewerPhone"
                        type="tel"
                        :disabled="isReadonly"
                        placeholder="手机号或区号-座机"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>工作单位 <b>*</b></span>
                      <input
                        v-model="lakeForm.reviewerOrg"
                        :disabled="isReadonly"
                        placeholder="单位全称"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>审核日期 <b>*</b></span>
                      <input
                        v-model="lakeForm.reviewDate"
                        type="date"
                        :disabled="isReadonly"
                      />
                    </label>
                    <label class="lake-reference-field is-span-three">
                      <span>报送单位负责人 <b>*</b></span>
                      <input
                        v-model="lakeForm.submitLeader"
                        :disabled="isReadonly"
                        placeholder="报送单位分管负责人姓名"
                      />
                    </label>
                    <label class="lake-reference-field">
                      <span>报送日期 <b>*</b></span>
                      <input
                        v-model="lakeForm.submitDate"
                        type="date"
                        :disabled="isReadonly"
                      />
                    </label>
                  </div>
                </section>
              </div>
            </section>

            <section v-show="lakeStep === 2" class="river-map-step">
              <div
                class="river-map-canvas"
                :class="{ 'is-readonly': isReadonly }"
                @click="addLakePoint"
              >
                <img
                  :src="satelliteImage"
                  :alt="`${isLakeSectionEditor ? '湖片' : '湖泊'}位置标绘卫星底图`"
                />
                <div class="river-map-grid"></div>
                <svg class="river-map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <polygon
                    v-if="lakePoints.length > 2"
                    :points="lakePolylinePoints"
                    fill="none"
                    vector-effect="non-scaling-stroke"
                  />
                  <polyline
                    v-else-if="lakePoints.length > 1"
                    :points="lakePolylinePoints"
                    fill="none"
                    vector-effect="non-scaling-stroke"
                  />
                </svg>
                <button
                  v-for="point in lakePoints"
                  :key="point.id"
                  type="button"
                  class="river-map-point"
                  :style="{ left: `${point.x}%`, top: `${point.y}%` }"
                  :title="`E ${formatCoordinate(point.longitude)}° / N ${formatCoordinate(point.latitude)}°`"
                  aria-label="删除该湖泊边界点"
                  @click.stop="removeLakePoint(point.id)"
                ></button>
                <div class="river-map-tools" @click.stop>
                  <button type="button" title="撤销上一个坐标点" :disabled="!lakePoints.length" @click="undoLakePoint">
                    <RollbackIcon />
                  </button>
                  <button type="button" title="清空坐标点" :disabled="!lakePoints.length" @click="clearLakePoints">
                    <DeleteIcon />
                  </button>
                </div>
                <div class="river-map-tip">
                  <LocationIcon />
                  点击底图添加{{ isLakeSectionEditor ? '湖片' : '湖泊' }}边界点
                </div>
                <div class="river-map-status">CGCS2000 · 新疆生产建设兵团</div>
              </div>

              <aside class="river-point-panel">
                <header>
                  <div>
                    <span>{{ isLakeSectionEditor ? '湖片边界坐标点' : '湖泊边界坐标点' }}</span>
                    <small>至少标记 3 个点形成{{ isLakeSectionEditor ? '湖片' : '湖泊' }}范围</small>
                  </div>
                  <div class="river-point-header-actions">
                    <strong>{{ lakePoints.length }}</strong>
                    <button type="button" title="新增坐标点" @click="addLakePointManually">
                      <AddIcon />
                    </button>
                  </div>
                </header>
                <div v-if="lakePoints.length" class="river-point-list">
                  <div v-for="point in lakePoints" :key="point.id" class="river-point-row">
                    <div class="river-point-inputs">
                      <label>
                        <span>经度</span>
                        <input
                          v-model.number="point.longitude"
                          type="number"
                          min="73.5"
                          max="96"
                          step="0.0001"
                          aria-label="经度"
                          @input="syncRiverPointFromCoordinates(point)"
                        />
                      </label>
                      <label>
                        <span>纬度</span>
                        <input
                          v-model.number="point.latitude"
                          type="number"
                          min="34.7"
                          max="48.4"
                          step="0.0001"
                          aria-label="纬度"
                          @input="syncRiverPointFromCoordinates(point)"
                        />
                      </label>
                    </div>
                    <button type="button" title="删除该坐标点" @click="removeLakePoint(point.id)">
                      <CloseIcon />
                    </button>
                  </div>
                </div>
                <div v-else class="river-point-empty">
                  <LocationIcon />
                  <span>暂无{{ isLakeSectionEditor ? '湖片' : '湖泊' }}边界坐标点</span>
                </div>
                <footer>
                  <button type="button" :disabled="!lakePoints.length" @click="undoLakePoint">
                    <RollbackIcon />
                    撤销
                  </button>
                  <button type="button" :disabled="!lakePoints.length" @click="clearLakePoints">
                    <DeleteIcon />
                    清空
                  </button>
                </footer>
              </aside>
            </section>
          </div>
        </template>

        <template v-else-if="isReservoirEditor">
          <div class="river-editor-body">
            <section v-show="reservoirStep === 1" class="river-basic-step">
              <div class="river-form-section-head">
                <div>
                  <strong>水库基础档案</strong>
                </div>
                <span>必填项已标记</span>
              </div>

              <div class="river-form-groups reservoir-editor-form">
                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>注册与工程属性</strong>
                  </header>
                  <div class="river-form-group-grid">
                    <label class="river-field">
                      <span>水库名称 <b>*</b></span>
                      <input v-model="reservoirForm.name" :disabled="isReadonly" placeholder="请输入水库名称" />
                    </label>
                    <label class="river-field">
                      <span>注册登记号 <b>*</b></span>
                      <input
                        v-model="reservoirForm.registrationNo"
                        :disabled="isReadonly"
                        placeholder="请输入注册登记号"
                      />
                    </label>
                                        <div class="river-field">
                      <span>行政区划 <b>*</b></span>
                      <AdministrativeDivisionTreeSelect
                        :model-value="reservoirDivision"
                        :regions="administrativeRegionValues"
                        :disabled="isReadonly"
                        @update:model-value="applyReservoirDivisionSelection"
                      />
                    </div>
                    <label class="river-field">
                      <span>水库类型 <b>*</b></span>
                      <select v-model="reservoirForm.reservoirType" :disabled="isReadonly">
                        <option>山区水库</option>
                        <option>平原水库</option>
                      </select>
                    </label>
                    <label class="river-field">
                      <span>关联河流</span>
                      <select v-model="reservoirForm.relatedRiver" :disabled="isReadonly">
                        <option value="">请选择关联河流</option>
                        <option v-for="river in reservoirRiverOptions" :key="river" :value="river">
                          {{ river }}
                        </option>
                      </select>
                    </label>
                    <label class="river-field river-field-wide">
                      <span>水库地址</span>
                      <input v-model="reservoirForm.address" :disabled="isReadonly" placeholder="请输入水库地址" />
                    </label>
                    <label class="river-field">
                      <span>建成年月</span>
                      <input v-model="reservoirForm.builtAt" type="month" :disabled="isReadonly" />
                    </label>
                    <label class="river-field">
                      <span>工程规模</span>
                      <select v-model="reservoirForm.scale" :disabled="isReadonly">
                        <option>大（一）型</option>
                        <option>大（二）型</option>
                        <option>中型</option>
                        <option>小（一）型</option>
                        <option>小（二）型</option>
                      </select>
                    </label>
                    <label class="river-field">
                      <span>管理级别 <b>*</b></span>
                      <select v-model="reservoirForm.classification" :disabled="isReadonly">
                        <option>兵团级</option>
                        <option>师级</option>
                        <option>团级</option>
                        <option>连级</option>
                      </select>
                    </label>
                    <label class="river-field">
                      <span>是否跨界</span>
                      <select v-model="reservoirForm.crossBoundary" :disabled="isReadonly">
                        <option>否</option>
                        <option>是</option>
                      </select>
                    </label>
                    <label class="river-field">
                      <span>是否具备防洪任务 <b>*</b></span>
                      <select v-model="reservoirForm.floodControl" :disabled="isReadonly">
                        <option>是</option>
                        <option>否</option>
                      </select>
                    </label>
                  </div>
                </section>

                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>水位、库容与调度</strong>
                  </header>
                  <div class="river-form-group-grid">
                    <label class="river-field">
                      <span>设计洪水位（m）</span>
                      <input v-model="reservoirForm.designFloodLevel" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" />
                    </label>
                    <label class="river-field">
                      <span>校核洪水位（m）</span>
                      <input v-model="reservoirForm.checkFloodLevel" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" />
                    </label>
                    <label class="river-field">
                      <span>总库容（万 m³）</span>
                      <input v-model="reservoirForm.totalCapacity" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" />
                    </label>
                    <label class="river-field">
                      <span>调洪库容（万 m³）</span>
                      <input v-model="reservoirForm.floodCapacity" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" />
                    </label>
                    <label class="river-field">
                      <span>正常蓄水位（m）</span>
                      <input v-model="reservoirForm.normalLevel" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" />
                    </label>
                    <label class="river-field">
                      <span>兴利库容（万 m³）</span>
                      <input v-model="reservoirForm.benefitCapacity" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" />
                    </label>
                    <label class="river-field">
                      <span>死水位（m）</span>
                      <input v-model="reservoirForm.deadLevel" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" />
                    </label>
                    <label class="river-field">
                      <span>死库容（万 m³）</span>
                      <input v-model="reservoirForm.deadCapacity" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" />
                    </label>
                    <label class="river-field">
                      <span>水库调节方式</span>
                      <select v-model="reservoirForm.regulationMode" :disabled="isReadonly">
                        <option>拦河式水库</option>
                        <option>引水注入式</option>
                        <option>平原水库</option>
                        <option>其他</option>
                      </select>
                    </label>
                    <label class="river-field">
                      <span>最小下泄流量（m³/s）</span>
                      <input v-model="reservoirForm.minimumDischarge" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" />
                    </label>
                    <label class="river-field">
                      <span>集水面积（km²）</span>
                      <input v-model="reservoirForm.catchmentArea" :disabled="isReadonly" inputmode="decimal" placeholder="0.00" />
                    </label>
                  </div>
                </section>

                <section class="river-form-group">
                  <header class="river-form-group-head">
                    <strong>运行管理与补充档案</strong>
                  </header>
                  <div class="river-form-group-grid">
                    <label class="river-field river-field-wide">
                      <span>管理单位</span>
                      <input v-model="reservoirForm.managementUnit" :disabled="isReadonly" placeholder="请输入管理单位" />
                    </label>
                    <label class="river-field">
                      <span>运行状况</span>
                      <select v-model="reservoirForm.operationStatus" :disabled="isReadonly">
                        <option>良好</option>
                        <option>正常</option>
                        <option>待维修</option>
                        <option>停用</option>
                      </select>
                    </label>
                    <label class="river-field river-field-wide-2">
                      <span>供水范围</span>
                      <input v-model="reservoirForm.supplyRange" :disabled="isReadonly" placeholder="请输入供水范围" />
                    </label>
                    <label class="river-field river-field-wide">
                      <span>治理目标</span>
                      <textarea
                        v-model="reservoirForm.treatmentTarget"
                        :disabled="isReadonly"
                        rows="3"
                        placeholder="请输入治理目标"
                      ></textarea>
                    </label>
                    <label class="river-field river-field-wide">
                      <span>水库现状</span>
                      <textarea
                        v-model="reservoirForm.currentStatus"
                        :disabled="isReadonly"
                        rows="3"
                        placeholder="请输入水库现状"
                      ></textarea>
                    </label>
                    <label class="river-field river-field-wide-2">
                      <span>备注</span>
                      <textarea
                        v-model="reservoirForm.note"
                        :disabled="isReadonly"
                        rows="3"
                        placeholder="选填，记录水库档案维护说明"
                      ></textarea>
                    </label>
                    <div class="river-field river-field-wide-2">
                      <span>水库图片</span>
                      <div class="river-image-editor">
                        <img :src="reservoirForm.image || riverImageFallback" alt="水库图片预览" />
                        <div>
                          <strong>{{ reservoirImageFileName || '当前水库档案图片' }}</strong>
                          <small>支持 JPG、PNG，建议横向图片</small>
                          <label class="river-image-upload">
                            <ImageIcon />
                            选择图片
                            <input
                              type="file"
                              accept="image/*"
                              :disabled="isReadonly"
                              @change="handleReservoirImageChange"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </section>

            <section v-show="reservoirStep === 2" class="river-map-step">
              <div
                class="river-map-canvas"
                :class="{ 'is-readonly': isReadonly }"
                @click="addReservoirPoint"
              >
                <img :src="satelliteImage" alt="水库位置标绘卫星底图" />
                <div class="river-map-grid"></div>
                <svg class="river-map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <polygon
                    v-if="reservoirPoints.length > 2"
                    :points="reservoirPolylinePoints"
                    fill="none"
                    vector-effect="non-scaling-stroke"
                  />
                  <polyline
                    v-else-if="reservoirPoints.length > 1"
                    :points="reservoirPolylinePoints"
                    fill="none"
                    vector-effect="non-scaling-stroke"
                  />
                </svg>
                <button
                  v-for="point in reservoirPoints"
                  :key="point.id"
                  type="button"
                  class="river-map-point"
                  :style="{ left: `${point.x}%`, top: `${point.y}%` }"
                  :title="`E ${formatCoordinate(point.longitude)}° / N ${formatCoordinate(point.latitude)}°`"
                  aria-label="删除该水库边界点"
                  @click.stop="removeReservoirPoint(point.id)"
                ></button>
                <div class="river-map-tools" @click.stop>
                  <button type="button" title="撤销上一个坐标点" :disabled="!reservoirPoints.length" @click="undoReservoirPoint">
                    <RollbackIcon />
                  </button>
                  <button type="button" title="清空坐标点" :disabled="!reservoirPoints.length" @click="clearReservoirPoints">
                    <DeleteIcon />
                  </button>
                </div>
                <div class="river-map-tip">
                  <LocationIcon />
                  点击底图添加水库边界点
                </div>
                <div class="river-map-status">CGCS2000 · 新疆生产建设兵团</div>
              </div>

              <aside class="river-point-panel">
                <header>
                  <div>
                    <span>水库边界坐标点</span>
                    <small>至少标记 3 个点形成水库范围</small>
                  </div>
                  <div class="river-point-header-actions">
                    <strong>{{ reservoirPoints.length }}</strong>
                    <button type="button" title="新增坐标点" :disabled="isReadonly" @click="addReservoirPointManually">
                      <AddIcon />
                    </button>
                  </div>
                </header>
                <div v-if="reservoirPoints.length" class="river-point-list">
                  <div v-for="point in reservoirPoints" :key="point.id" class="river-point-row">
                    <div class="river-point-inputs">
                      <label>
                        <span>经度</span>
                        <input
                          v-model.number="point.longitude"
                          type="number"
                          min="73.5"
                          max="96"
                          step="0.0001"
                          aria-label="经度"
                          @input="syncRiverPointFromCoordinates(point)"
                        />
                      </label>
                      <label>
                        <span>纬度</span>
                        <input
                          v-model.number="point.latitude"
                          type="number"
                          min="34.7"
                          max="48.4"
                          step="0.0001"
                          aria-label="纬度"
                          @input="syncRiverPointFromCoordinates(point)"
                        />
                      </label>
                    </div>
                    <button type="button" title="删除该坐标点" @click="removeReservoirPoint(point.id)">
                      <CloseIcon />
                    </button>
                  </div>
                </div>
                <div v-else class="river-point-empty">
                  <LocationIcon />
                  <span>暂无水库边界坐标点</span>
                </div>
                <footer>
                  <button type="button" :disabled="!reservoirPoints.length" @click="undoReservoirPoint">
                    <RollbackIcon />
                    撤销
                  </button>
                  <button type="button" :disabled="!reservoirPoints.length" @click="clearReservoirPoints">
                    <DeleteIcon />
                    清空
                  </button>
                </footer>
              </aside>
            </section>
          </div>
        </template>

        <div v-else-if="isRoleEditor" class="role-editor-form">
          <section class="role-editor-basics">
            <div class="role-editor-grid">
              <label class="role-editor-field">
                <span>角色名称 <b>*</b></span>
                <input
                  v-model="form.name"
                  :disabled="isReadonly"
                  placeholder="请输入角色名称"
                />
              </label>
              <label class="role-editor-field">
                <span>角色编码 <b>*</b></span>
                <input
                  v-model="form.code"
                  :disabled="isReadonly"
                  placeholder="请输入角色编码"
                />
              </label>
              <label class="role-editor-field">
                <span>数据范围</span>
                <select v-model="roleForm.dataScope" :disabled="isReadonly">
                  <option v-for="option in ROLE_DATA_SCOPE_OPTIONS" :key="option">
                    {{ option }}
                  </option>
                </select>
              </label>
              <label class="role-editor-field">
                <span>角色状态</span>
                <select v-model="form.status" :disabled="isReadonly">
                  <option>启用</option>
                  <option>停用</option>
                </select>
              </label>
              <label class="role-editor-field full-field">
                <span>备注</span>
                <textarea
                  v-model="form.note"
                  :disabled="isReadonly"
                  rows="2"
                  placeholder="请输入角色职责或使用说明"
                ></textarea>
              </label>
            </div>
          </section>

          <section class="role-permission-panel">
            <header class="role-permission-head">
              <div>
                <strong>菜单权限 <b>*</b></strong>
                <small>按业务菜单配置角色可访问的功能范围</small>
              </div>
              <span>已选 {{ rolePermissionCount }} 项权限</span>
            </header>

            <div class="role-permission-tree">
              <article
                v-for="group in ROLE_PERMISSION_GROUPS"
                :key="group.id"
                class="role-permission-group"
              >
                <div class="role-permission-group-row">
                  <button
                    type="button"
                    class="role-permission-expand"
                    :aria-label="
                      `${rolePermissionExpanded.includes(group.id) ? '收起' : '展开'}${group.label}`
                    "
                    :aria-expanded="rolePermissionExpanded.includes(group.id)"
                    @click="toggleRolePermissionExpanded(group.id)"
                  >
                    <ChevronDownIcon
                      :class="{ 'is-collapsed': !rolePermissionExpanded.includes(group.id) }"
                    />
                  </button>
                  <label
                    class="role-tree-check"
                    :class="{
                      'is-checked': isRolePermissionGroupChecked(group),
                      'is-indeterminate': isRolePermissionGroupIndeterminate(group),
                    }"
                  >
                    <input
                      type="checkbox"
                      :checked="isRolePermissionGroupChecked(group)"
                      :indeterminate="isRolePermissionGroupIndeterminate(group)"
                      :disabled="isReadonly"
                      :aria-label="`选择${group.label}`"
                      @change="toggleRolePermissionGroup(group)"
                    />
                    <i aria-hidden="true"></i>
                  </label>
                  <button
                    type="button"
                    class="role-permission-group-label"
                    @click="toggleRolePermissionExpanded(group.id)"
                  >
                    <strong>{{ group.label }}</strong>
                    <small>
                      {{
                        group.children.filter((item) =>
                          rolePermissionSelection.includes(item.id),
                        ).length
                      }}
                      / {{ group.children.length }}
                    </small>
                  </button>
                </div>

                <div
                  v-if="rolePermissionExpanded.includes(group.id)"
                  class="role-permission-children"
                >
                  <label
                    v-for="item in group.children"
                    :key="item.id"
                    class="role-permission-child"
                    :class="{ 'is-selected': rolePermissionSelection.includes(item.id) }"
                  >
                    <span
                      class="role-tree-check"
                      :class="{ 'is-checked': rolePermissionSelection.includes(item.id) }"
                    >
                      <input
                        type="checkbox"
                        :checked="rolePermissionSelection.includes(item.id)"
                        :disabled="isReadonly"
                        :aria-label="`选择${item.label}`"
                        @change="toggleRolePermissionNode(item.id)"
                      />
                      <i aria-hidden="true"></i>
                    </span>
                    <span>{{ item.label }}</span>
                  </label>
                </div>
              </article>
            </div>
          </section>
        </div>

        <div v-else class="dialog-form">
          <label>
            <span>{{ config.singular }}名称 <b>*</b></span>
            <input
              v-model="form.name"
              :disabled="isReadonly"
              :placeholder="`请输入${config.singular}名称`"
            />
          </label>
          <label>
            <span>{{ config.singular }}编码 <b>*</b></span>
            <input
              v-model="form.code"
              :disabled="isReadonly"
              :placeholder="`请输入${config.singular}编码`"
            />
          </label>
          <label>
            <span>状态</span>
            <select v-model="form.status" :disabled="isReadonly">
              <option>启用</option>
              <option>停用</option>
              <option>锁定</option>
            </select>
          </label>
          <label class="full-field">
            <span>备注</span>
            <textarea
              v-model="form.note"
              :disabled="isReadonly"
              rows="3"
              placeholder="选填，记录维护说明"
            ></textarea>
          </label>
        </div>

        <footer
          v-if="isLakeLedgerEditor || isRiverLedgerEditor"
          class="dialog-foot lake-reference-footer"
        >
          <div class="lake-reference-footer-actions">
            <button
              v-if="isReadonly"
              type="button"
              class="lake-reference-footer-button is-secondary"
              @click="modalOpen = false"
            >
              关闭
            </button>
            <template v-else>
              <button
                type="button"
                class="lake-reference-footer-button is-secondary"
                @click="modalOpen = false"
              >
                取消
              </button>
              <button
                type="button"
                class="lake-reference-footer-button is-draft"
                @click="saveReferenceDraft"
              >
                <SaveIcon />
                暂存
              </button>
              <button type="submit" class="lake-reference-footer-button is-primary">
                <CheckCircleIcon />
                保存
              </button>
            </template>
          </div>
        </footer>

        <footer v-else class="dialog-foot">
          <span
            v-if="isReviewWorkflowModule && !isStructuredEditor"
            class="dialog-review-hint"
          >
            提交后进入数据审核流程
          </span>
          <button type="button" class="secondary-action" @click="modalOpen = false">
            {{ isReadonly ? '关闭' : '取消' }}
          </button>
          <template v-if="!isReadonly && isStructuredEditor">
            <button type="button" class="secondary-action" @click="saveReferenceDraft">
              <SaveIcon />
              暂存
            </button>
            <button type="submit" class="primary-action">
              <CheckCircleIcon />
              保存
            </button>
          </template>
          <button v-else-if="!isReadonly" type="submit" class="primary-action">
            {{ isReviewWorkflowModule ? '提交审核' : '保存' }}
          </button>
        </footer>
      </form>
    </div>

    <div v-if="personnelOpen" class="dialog-backdrop" @click.self="personnelOpen = false">
      <form class="admin-dialog personnel-dialog app-dialog" @submit.prevent="savePersonnelBinding">
        <header class="dialog-head personnel-dialog-head">
          <div class="personnel-title">
            <span class="personnel-title-icon"><UsergroupIcon /></span>
            <h2>管理人员</h2>
          </div>
          <button type="button" aria-label="关闭" @click="personnelOpen = false">
            <CloseIcon />
          </button>
        </header>

        <div class="personnel-body">
          <section class="personnel-patrol-section personnel-chief-section" aria-label="河湖长绑定">
            <header class="personnel-patrol-head">
              <div class="personnel-section-title">
                <UsergroupIcon />
                <strong>河湖长（按人员手动绑定）</strong>
              </div>
              <span>从右侧人员列表中手动添加或解除河湖责任人</span>
            </header>

            <div class="personnel-patrol-grid">
              <section class="personnel-bound-panel" aria-label="已绑定河湖长">
                <header class="personnel-panel-head">
                  <strong>已绑定河湖长</strong>
                  <span>共 {{ selectedChiefUsers.length }} 人</span>
                </header>
                <div class="personnel-selected-list">
                  <article
                    v-for="user in selectedChiefUsers"
                    :key="user.id"
                    class="personnel-selected-row"
                  >
                    <span class="personnel-avatar">{{ String(user.name).slice(0, 1) }}</span>
                    <span class="personnel-user-copy">
                      <strong>{{ user.name }}</strong>
                      <small>{{ user.organization }} · {{ user.role }}</small>
                    </span>
                    <button
                      type="button"
                      class="personnel-remove-action"
                      @click="removePersonnelBinding(String(user.id), 'chief')"
                    >
                      解除
                    </button>
                  </article>
                  <div v-if="!selectedChiefUsers.length" class="personnel-group-empty">
                    暂未绑定河湖长
                  </div>
                </div>
              </section>

              <section class="personnel-add-panel" aria-label="选择河湖长人员">
                <header class="personnel-panel-head">
                  <strong>选择河湖长人员</strong>
                  <span>{{ personnelAvailableChiefUsers.length }} 人可选</span>
                </header>

                <div class="personnel-toolbar has-level-filter">
                  <label>
                    <SearchIcon />
                    <input
                      v-model="personnelChiefSearch"
                      type="search"
                      placeholder="搜索人员姓名、账号、所属单位..."
                    />
                  </label>
                  <select
                    v-model="personnelChiefLevelFilter"
                    class="personnel-level-select"
                    aria-label="按河湖长级别筛选"
                  >
                    <option value="全部级别">全部级别</option>
                    <option v-for="level in USER_LEVEL_OPTIONS" :key="level" :value="level">
                      {{ level }}
                    </option>
                  </select>
                </div>

                <div class="personnel-user-list">
                  <article
                    v-for="user in personnelAvailableChiefUsers"
                    :key="user.id"
                    class="personnel-user-option"
                  >
                    <span class="personnel-avatar">{{ String(user.name).slice(0, 1) }}</span>
                    <span class="personnel-user-copy">
                      <span class="personnel-user-title">
                        <strong>{{ user.name }}</strong>
                        <em class="personnel-level-tag">{{ user.level }}</em>
                      </span>
                      <small>{{ user.organization }} · {{ user.role }}</small>
                    </span>
                    <button
                      type="button"
                      class="personnel-bind-action"
                      @click="addPersonnelBinding(String(user.id), 'chief')"
                    >
                      绑定河湖长
                    </button>
                  </article>
                  <div v-if="!personnelAvailableChiefUsers.length" class="personnel-empty">
                    {{
                      personnelChiefSearch || personnelChiefLevelFilter !== '全部级别'
                        ? '当前筛选条件下暂无可添加人员'
                        : '暂无可绑定河湖长人员'
                    }}
                  </div>
                </div>
              </section>
            </div>
          </section>

          <section class="personnel-patrol-section" aria-label="巡河员绑定">
            <header class="personnel-patrol-head">
              <div class="personnel-section-title">
                <LocationIcon />
                <strong>巡河员（按人员手动绑定）</strong>
              </div>
              <span>从右侧人员列表中手动添加或解除巡河责任人</span>
            </header>

            <div class="personnel-patrol-grid">
              <section class="personnel-bound-panel" aria-label="已绑定巡河员">
                <header class="personnel-panel-head">
                  <strong>已绑定巡河员</strong>
                  <span>共 {{ selectedPatrolUsers.length }} 人</span>
                </header>
                <div class="personnel-selected-list">
                  <article
                    v-for="user in selectedPatrolUsers"
                    :key="user.id"
                    class="personnel-selected-row"
                  >
                    <span class="personnel-avatar">{{ String(user.name).slice(0, 1) }}</span>
                    <span class="personnel-user-copy">
                      <strong>{{ user.name }}</strong>
                      <small>{{ user.organization }} · {{ user.role }}</small>
                    </span>
                    <button
                      type="button"
                      class="personnel-remove-action"
                      @click="removePersonnelBinding(String(user.id), 'patrol')"
                    >
                      解除
                    </button>
                  </article>
                  <div v-if="!selectedPatrolUsers.length" class="personnel-group-empty">
                    暂未绑定巡河员
                  </div>
                </div>
              </section>

              <section class="personnel-add-panel" aria-label="选择巡河人员">
                <header class="personnel-panel-head">
                  <strong>选择巡河人员</strong>
                  <span>{{ personnelAvailablePatrolUsers.length }} 人可选</span>
                </header>

                <div class="personnel-toolbar">
                  <label>
                    <SearchIcon />
                    <input
                      v-model="personnelPatrolSearch"
                      type="search"
                      placeholder="搜索人员姓名、账号、所属单位..."
                    />
                  </label>
                </div>

                <div class="personnel-user-list">
                  <article
                    v-for="user in personnelAvailablePatrolUsers"
                    :key="user.id"
                    class="personnel-user-option"
                  >
                    <span class="personnel-avatar">{{ String(user.name).slice(0, 1) }}</span>
                    <span class="personnel-user-copy">
                      <strong>{{ user.name }}</strong>
                      <small>{{ user.organization }} · {{ user.role }}</small>
                    </span>
                    <button
                      type="button"
                      class="personnel-bind-action"
                      @click="addPersonnelBinding(String(user.id), 'patrol')"
                    >
                      绑定巡河员
                    </button>
                  </article>
                  <div v-if="!personnelAvailablePatrolUsers.length" class="personnel-empty">
                    {{ personnelPatrolSearch ? '未找到匹配的可添加人员' : '暂无可绑定巡河人员' }}
                  </div>
                </div>
              </section>
            </div>
          </section>
        </div>

        <footer class="dialog-foot personnel-foot">
          <div>
            <button type="button" class="secondary-action" @click="personnelOpen = false">取消</button>
            <button type="submit" class="primary-action">保存绑定</button>
          </div>
        </footer>
      </form>
    </div>

    <div v-if="publicSignOpen" class="dialog-backdrop" @click.self="publicSignOpen = false">
      <form class="admin-dialog public-sign-dialog app-dialog" @submit.prevent="savePublicSign">
        <header class="dialog-head">
          <div>
            <h2>公示牌设置</h2>
          </div>
          <button type="button" aria-label="关闭" @click="publicSignOpen = false">
            <CloseIcon />
          </button>
        </header>

        <div class="public-sign-context">
          <FlagIcon />
          <div>
            <strong>{{ managementTargetName(publicSignRiver) }}</strong>
            <small>
              {{ managementTargetType(publicSignRiver) }} ·
              {{ managementTargetCode(publicSignRiver) }}
            </small>
          </div>
        </div>

        <div class="public-sign-body">
          <section class="public-sign-form-section">
            <div class="public-sign-form">
              <label>
                <span>公示牌编码 <b>*</b></span>
                <input v-model="publicSignForm.code" placeholder="请输入公示牌编码" />
              </label>
              <label>
                <span>公示牌名称 <b>*</b></span>
                <input v-model="publicSignForm.name" placeholder="请输入公示牌名称" />
              </label>
              <div class="public-sign-region">
                <span>行政区划 <b>*</b></span>
                <AdministrativeDivisionTreeSelect
                  :model-value="publicSignDivision"
                  :regions="administrativeRegionValues"
                  @update:model-value="applyPublicSignDivisionSelection"
                />
              </div>
              <label>
                <span>经度 <b>*</b></span>
                <input
                  v-model="publicSignForm.longitude"
                  type="number"
                  min="73.5"
                  max="96"
                  step="0.0001"
                  placeholder="0.0000"
                  @input="syncPublicSignPointFromForm"
                />
              </label>
              <label>
                <span>纬度 <b>*</b></span>
                <input
                  v-model="publicSignForm.latitude"
                  type="number"
                  min="34.7"
                  max="48.4"
                  step="0.0001"
                  placeholder="0.0000"
                  @input="syncPublicSignPointFromForm"
                />
              </label>
              <label class="is-wide">
                <span>管理单位 <b>*</b></span>
                <input v-model="publicSignForm.managementUnit" placeholder="请输入管理单位" />
              </label>
              <label>
                <span>联系人 <b>*</b></span>
                <input v-model="publicSignForm.contact" placeholder="请输入联系人" />
              </label>
              <label>
                <span>联系方式 <b>*</b></span>
                <input v-model="publicSignForm.phone" placeholder="请输入联系方式" />
              </label>
            </div>

            <div class="public-sign-image">
              <img :src="publicSignForm.image || riverImageFallback" alt="公示牌图片预览" />
              <div>
                <strong>{{ publicSignImageName || '公示牌现场图片' }}</strong>
                <small>仅支持上传 1 张 JPG、PNG 图片，重新选择将替换当前图片</small>
                <label class="river-image-upload">
                  <ImageIcon />
                  上传图片
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    @change="handlePublicSignImageChange"
                  />
                </label>
              </div>
            </div>
          </section>

          <aside class="public-sign-map">
            <header>
              <div>
                <strong>选择公示牌位置</strong>
                <small>点击地图可同步经纬度</small>
              </div>
              <span>E {{ formatCoordinate(publicSignPoint.longitude) }}° / N {{ formatCoordinate(publicSignPoint.latitude) }}°</span>
            </header>
            <div class="public-sign-map-canvas" @click="addPublicSignPoint">
              <img :src="satelliteImage" alt="公示牌位置选择地图" />
              <div class="river-map-grid"></div>
              <span
                class="public-sign-map-point"
                :style="{ left: `${publicSignPoint.x}%`, top: `${publicSignPoint.y}%` }"
              >
                <FlagIcon />
              </span>
              <div class="river-map-tip">
                <LocationIcon />
                点击底图选择公示牌位置
              </div>
            </div>
          </aside>
        </div>

        <footer class="dialog-foot">
          <button type="button" class="secondary-action" @click="publicSignOpen = false">取消</button>
          <button type="submit" class="primary-action">保存设置</button>
        </footer>
      </form>
    </div>

    <div v-if="roleBindingOpen" class="dialog-backdrop" @click.self="roleBindingOpen = false">
      <form class="admin-dialog user-action-dialog app-dialog" @submit.prevent="saveRoleBinding">
        <header class="dialog-head">
          <div>
            <h2>角色分配</h2>
          </div>
          <button type="button" aria-label="关闭" @click="roleBindingOpen = false">
            <CloseIcon />
          </button>
        </header>

        <div class="role-assignment-list">
          <table class="role-assignment-table">
            <thead>
              <tr>
                <th class="role-assignment-check" aria-label="选择角色"></th>
                <th>角色名称</th>
                <th>编码</th>
                <th>备注</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="role in rows.roles"
                :key="role.id"
                :class="{ 'is-selected': roleBindingSelection.includes(String(role.id)) }"
                @click="toggleRoleBinding(String(role.id))"
              >
                <td class="role-assignment-check">
                  <input
                    type="checkbox"
                    :checked="roleBindingSelection.includes(String(role.id))"
                    :aria-label="`选择${role.roleName}`"
                    @click.stop
                    @change="toggleRoleBinding(String(role.id))"
                  />
                </td>
                <td>
                  <strong>{{ role.roleName }}</strong>
                </td>
                <td>
                  <code>{{ role.roleCode }}</code>
                </td>
                <td>{{ role.remark }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer class="dialog-foot role-assignment-footer">
          <span aria-live="polite">已选 {{ roleBindingSelection.length }} 个角色</span>
          <button type="button" class="secondary-action" @click="roleBindingOpen = false">
            取消
          </button>
          <button type="submit" class="primary-action">保存角色</button>
        </footer>
      </form>
    </div>

    <div v-if="resetPasswordOpen" class="dialog-backdrop" @click.self="resetPasswordOpen = false">
      <form class="admin-dialog user-action-dialog app-dialog" @submit.prevent="saveResetPassword">
        <header class="dialog-head">
          <div>
            <span>账号安全</span>
            <h2>重置密码</h2>
          </div>
          <button type="button" aria-label="关闭" @click="resetPasswordOpen = false">
            <CloseIcon />
          </button>
        </header>

        <div class="user-action-context">
          <div>
            <strong>{{ resetPasswordUser?.name }}</strong>
            <small>{{ resetPasswordUser?.code }} · {{ resetPasswordUser?.account }}</small>
          </div>
          <span>重置后立即生效</span>
        </div>

        <div class="dialog-form reset-password-form">
          <label>
            <span>新密码 <b>*</b></span>
            <input
              v-model="resetPasswordForm.password"
              type="password"
              autocomplete="new-password"
              placeholder="请输入新密码"
            />
          </label>
          <label>
            <span>确认密码 <b>*</b></span>
            <input
              v-model="resetPasswordForm.confirmPassword"
              type="password"
              autocomplete="new-password"
              placeholder="请再次输入新密码"
            />
          </label>
        </div>

        <footer class="dialog-foot">
          <button type="button" class="secondary-action" @click="resetPasswordOpen = false">
            取消
          </button>
          <button type="submit" class="primary-action">确认重置</button>
        </footer>
      </form>
    </div>

    <div v-if="toastText" class="toast-message">{{ toastText }}</div>
  </section>
</template>

<style scoped>
.admin-page {
  position: relative;
  min-height: 100%;
  padding: 18px 20px 20px;
}

.admin-list-layout.with-division-tree {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  align-items: start;
  gap: 12px;
}

.admin-division-tree {
  position: sticky;
  top: 0;
  height: calc(100vh - 128px);
  min-height: 470px;
  max-height: 900px;
}

.admin-list-layout.with-division-tree .data-list-card {
  min-width: 0;
  min-height: calc(100vh - 128px);
}

.primary-action,
.secondary-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.primary-action {
  border: 1px solid var(--water-primary);
  color: #fff;
  background: var(--water-primary);
  box-shadow: 0 5px 12px rgba(0, 103, 125, 0.14);
}

.primary-action:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.secondary-action {
  border: 1px solid var(--water-line);
  color: #41535a;
  background: #fff;
}

.secondary-action:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #f8fcfd;
}

.river-list-table {
  min-width: 1540px;
}

.river-ledger-list-table {
  min-width: 1120px;
}

.user-list-table {
  min-width: 1600px;
}

.user-import-input {
  display: none;
}

.river-action-column {
  width: 290px !important;
  min-width: 290px !important;
}

.river-ledger-action-column {
  width: 108px !important;
  min-width: 108px !important;
}

.user-action-column {
  width: 250px !important;
  min-width: 250px !important;
}

.river-row-actions {
  justify-content: flex-start;
  gap: 4px;
}

.river-ledger-row-actions {
  justify-content: center;
  gap: 2px;
}

.user-row-actions {
  justify-content: flex-start;
  gap: 2px;
}

.user-row-actions .data-list-row-action {
  padding: 0 6px;
  font-size: 12px;
}

.river-row-actions .data-list-row-action {
  padding: 0 7px;
}

.data-list-row-action.is-utility {
  color: #2d6f95;
}

.data-list-row-action.is-utility:hover {
  border-color: #bfd9e8;
  background: #eff7fc;
}

.data-list-row-action.is-sign {
  color: #8a691d;
}

.data-list-row-action.is-sign:hover {
  border-color: #e4d3a9;
  background: #fbf7eb;
}

.data-list-row-action.is-password {
  color: #8a5722;
}

.data-list-row-action.is-password:hover {
  border-color: #e5cfb2;
  background: #fbf5ed;
}

.data-list-row-action.is-delete {
  color: #b33d3d;
}

.data-list-row-action.is-delete:hover {
  border-color: #edc5c5;
  background: #fdf1f1;
}

.user-action-dialog {
  width: min(720px, calc(100vw - 36px));
}

.review-list-card {
  min-height: calc(100vh - 270px);
}

.review-table {
  min-width: 1080px;
  table-layout: fixed;
}

.review-table th:nth-child(1) {
  width: 54px;
}

.review-table th:nth-child(2) {
  width: 112px;
}

.review-table th:nth-child(3) {
  width: 210px;
}

.review-table th:nth-child(4) {
  width: 170px;
}

.review-table th:nth-child(5) {
  width: 108px;
}

.review-table th:nth-child(6) {
  width: 160px;
}

.review-table th:nth-child(7) {
  width: 138px;
}

.review-table th:nth-child(8) {
  width: 120px;
}

.review-table .data-list-time {
  font-size: 10px;
  white-space: nowrap;
}

.review-action-column {
  width: 120px !important;
  min-width: 120px !important;
}

.review-row-actions {
  justify-content: flex-start;
}

.review-action-label,
.review-module-label {
  display: inline-flex;
  height: 26px;
  align-items: center;
  justify-content: center;
  padding: 0 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.review-action-label.is-create {
  color: #2b6f53;
  background: #eaf6f0;
}

.review-action-label.is-edit {
  color: #2e668a;
  background: #eaf3f9;
}

.review-action-label.is-delete {
  color: #a43f3f;
  background: #fbecec;
}

.review-module-label {
  min-width: 54px;
  color: #596e76;
  background: #eef4f6;
}

.data-list-row-action:disabled {
  border-color: transparent;
  color: #9aa8ad;
  background: transparent;
  cursor: not-allowed;
}

.data-list-row-action.is-review {
  color: #1f7655;
  background: #edf8f2;
}

.data-list-row-action.is-review:hover {
  border-color: #b9ddcb;
  background: #e4f4eb;
}

.admin-dialog.review-detail-dialog {
  width: min(1080px, calc(100vw - 40px));
  max-height: calc(100vh - 42px);
}

.review-detail-dialog-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  align-items: start;
  gap: 14px;
  min-height: 0;
  overflow: auto;
  padding: 16px 18px 18px;
  background: #f5fafb;
}

.review-detail-page-head {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 16px 18px;
  border: 1px solid #dce8eb;
  border-radius: 6px;
  background: #fff;
}

.review-detail-page-head > div {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

.review-detail-page-head > div > span {
  color: #7c8e94;
  font-size: 11px;
}

.review-detail-page-head h1 {
  margin: 0;
  color: #223d45;
  font-size: 20px;
}

.review-detail-back {
  display: inline-flex;
  height: 32px;
  align-items: center;
  gap: 4px;
  padding: 0 10px;
  border: 1px solid #d8e5e9;
  border-radius: 4px;
  color: #42616a;
  background: #fff;
  cursor: pointer;
}

.review-detail-back:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.review-detail-back svg {
  width: 16px;
  height: 16px;
}

.review-detail-page-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  align-items: start;
  gap: 14px;
}

.review-detail-page-basic {
  min-height: 280px;
}

.review-detail-page-history {
  min-height: 280px;
}

.review-detail-missing {
  display: flex;
  min-height: 280px;
  flex-direction: column;
  align-items: flex-start;
  gap: 18px;
  padding: 18px;
  border: 1px solid #dce8eb;
  border-radius: 6px;
  color: #6d8087;
  background: #fff;
}

.review-detail-missing p {
  margin: 0;
}

.admin-dialog.review-dialog {
  width: min(1160px, calc(100vw - 40px));
  max-height: calc(100vh - 42px);
}

.review-dialog-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  align-items: start;
  gap: 14px;
  min-height: 0;
  overflow: auto;
  padding: 16px 18px 18px;
  background: #f5fafb;
}

.review-main-column,
.review-side-column {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 12px;
}

.review-context {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  overflow: hidden;
  border: 1px solid #dce8eb;
  border-radius: 4px;
  background: #dce8eb;
}

.review-context > div {
  display: flex;
  min-height: 76px;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  padding: 10px 13px;
  background: #fff;
}

.review-context small {
  color: #7d8d93;
  font-size: 10px;
}

.review-context strong {
  overflow: hidden;
  color: #203b44;
  font-size: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.review-context code {
  color: #536a72;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
}

.review-context span {
  color: #40575f;
  font-size: 12px;
  line-height: 1.5;
}

.review-context .data-list-status {
  align-self: flex-start;
}

.review-basic-section {
  padding: 0 16px 14px;
  border: 1px solid #dce8eb;
  border-radius: 6px;
  background: #fff;
}

.review-basic-title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 2px;
}

.review-basic-title > span {
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: var(--water-primary);
}

.review-basic-title h3 {
  margin: 0;
  color: #243d44;
  font-size: 14px;
  font-weight: 700;
}

.review-basic-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
  border: 0;
}

.review-basic-grid > div {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  min-height: 34px;
  border: 0;
  border-bottom: 1px dashed #d5e1e5;
}

.review-basic-grid > div.wide {
  grid-column: 1 / -1;
}

.review-basic-grid dt,
.review-basic-grid dd {
  display: flex;
  align-items: center;
  margin: 0;
  padding: 7px 9px;
  font-size: 13px;
  line-height: 21px;
  word-break: break-all;
}

.review-basic-grid dt {
  justify-content: flex-end;
  color: #74858b;
  white-space: nowrap;
}

.review-basic-grid dd {
  color: #2b4249;
}

.review-basic-grid .data-list-status {
  align-self: center;
}

.review-detail-section {
  border: 1px solid #dce8eb;
  border-radius: 4px;
  background: #fff;
}

.review-detail-section > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
  padding: 9px 14px;
  border-bottom: 1px solid #e4edef;
  background: #f9fcfc;
}

.review-detail-section > header > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.review-detail-section > header strong {
  color: #29444c;
  font-size: 13px;
}

.review-detail-section > header small {
  color: #839299;
  font-size: 10px;
}

.review-compare-table {
  max-height: 320px;
  overflow: auto;
}

.review-compare-row {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr) minmax(0, 1fr);
  min-height: 40px;
  border-bottom: 1px solid #edf2f4;
  color: #465b63;
  font-size: 12px;
}

.review-compare-row:last-child {
  border-bottom: 0;
}

.review-compare-row > span {
  display: flex;
  min-width: 0;
  align-items: center;
  padding: 8px 12px;
  border-right: 1px solid #edf2f4;
  overflow-wrap: anywhere;
}

.review-compare-row > span:first-child {
  color: #61757d;
  background: #fafcfd;
  font-weight: 600;
}

.review-compare-row > span:last-child {
  border-right: 0;
}

.review-compare-row.is-head {
  position: sticky;
  top: 0;
  z-index: 1;
  min-height: 34px;
  color: #5f737b;
  background: #edf6f8;
  font-size: 11px;
  font-weight: 600;
}

.review-compare-row.is-head > span {
  background: #edf6f8;
}

.review-compare-row.is-create {
  grid-template-columns: 180px minmax(0, 1fr);
}

.review-compare-row.is-create > span:nth-child(2) {
  border-right: 0;
}

.review-compare-row .is-original {
  color: #8a979c;
  text-decoration: line-through;
}

.review-compare-row .is-updated {
  color: #176c4d;
  background: #f1faf6;
  font-weight: 600;
}

.review-compare-row .is-delete-result {
  color: #a43f3f;
  background: #fdf1f1;
  font-weight: 600;
}

.review-no-change {
  padding: 28px 16px;
  color: #8a999f;
  font-size: 12px;
  text-align: center;
}

.review-comment-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 0;
}

.review-comment-field > span {
  color: #40575f;
  font-size: 12px;
  font-weight: 650;
}

.review-comment-field > span::before {
  margin-right: 3px;
  color: #b64c4c;
  content: "*";
}

.review-comment-field textarea {
  width: 100%;
  min-height: 132px;
  padding: 9px 10px;
  border: 1px solid #d5e2e6;
  border-radius: 4px;
  outline: 0;
  color: #334950;
  background: #fbfdfe;
  font: inherit;
  font-size: 12px;
  line-height: 1.6;
  resize: vertical;
}

.review-comment-field > small {
  align-self: flex-end;
  color: #8a999f;
  font-size: 10px;
}

.review-comment-field textarea:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
}

.review-side-card {
  overflow: hidden;
  border: 1px solid #dce8eb;
  border-radius: 4px;
  background: #fff;
}

.review-side-head {
  display: flex;
  min-height: 52px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 13px;
  border-bottom: 1px solid #e4edef;
  background: #f9fcfc;
}

.review-side-head > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.review-side-head strong {
  color: #29444c;
  font-size: 13px;
}

.review-side-head small {
  color: #839299;
  font-size: 10px;
}

.review-side-head > span {
  flex: 0 0 auto;
  padding: 3px 7px;
  border-radius: 10px;
  color: var(--water-primary);
  background: #eaf4f7;
  font-size: 10px;
  font-weight: 650;
}

.review-decision-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 14px;
}

.review-status-field {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin: 0;
  padding: 0;
  border: 0;
}

.review-status-field legend {
  padding: 0;
  color: #40575f;
  font-size: 12px;
  font-weight: 650;
}

.review-status-field legend em {
  margin-right: 3px;
  color: #b64c4c;
  font-style: normal;
}

.review-radio-row {
  display: flex;
  align-items: center;
  gap: 24px;
  min-height: 38px;
}

.review-radio-row label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #4d6269;
  font-size: 12px;
  cursor: pointer;
}

.review-radio-row input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--water-primary);
}

.review-radio-row label.is-active > span {
  color: #1f5964;
  font-weight: 650;
}

.review-result-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 14px;
}

.review-result-summary > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #edf2f4;
}

.review-result-summary > div span {
  color: #6f8188;
  font-size: 11px;
}

.review-result-summary > div strong {
  color: #1d7652;
  font-size: 13px;
}

.review-result-summary > div strong.is-rejected {
  color: #aa3f3f;
}

.review-result-summary p {
  margin: 0;
  color: #40575f;
  font-size: 12px;
  line-height: 1.7;
  white-space: pre-wrap;
}

.review-result-summary > small {
  color: #89979c;
  font-size: 10px;
  text-align: right;
}

.review-history-list {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 16px 14px 16px 34px;
  list-style: none;
}

.review-history-list li {
  position: relative;
  min-height: 80px;
  padding: 0 0 16px 22px;
  border-left: 1px solid #d8e6ea;
}

.review-history-list li:last-child {
  min-height: 0;
  padding-bottom: 0;
  border-left-color: transparent;
}

.review-history-list li > i {
  position: absolute;
  top: 2px;
  left: -6px;
  width: 11px;
  height: 11px;
  border: 2px solid #83aab3;
  border-radius: 50%;
  background: #fff;
}

.review-history-list li.is-approved > i {
  border-color: #2d936a;
  background: #dff3e9;
}

.review-history-list li.is-rejected > i {
  border-color: #c16a65;
  background: #f8e5e3;
}

.review-history-list li > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.review-history-list header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.review-history-list header strong {
  color: #334d55;
  font-size: 12px;
}

.review-history-list li.is-approved header strong {
  color: #1e7654;
}

.review-history-list li.is-rejected header strong {
  color: #a74444;
}

.review-history-list time {
  flex: 0 0 auto;
  color: #89979c;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
}

.review-history-list li > div > span {
  color: #71838a;
  font-size: 10px;
}

.review-history-list p {
  margin: 0;
  color: #536970;
  font-size: 11px;
  line-height: 1.55;
}

.review-dialog-foot {
  align-items: center;
}

.review-foot-hint,
.dialog-review-hint {
  margin-right: auto;
  color: #7b8d94;
  font-size: 10px;
}

.review-reject-action {
  height: 34px;
  padding: 0 12px;
  border: 1px solid #d9a6a6;
  border-radius: 4px;
  color: #a53a3a;
  background: #fff8f8;
  font-size: 12px;
  font-weight: 600;
}

.review-reject-action:hover {
  border-color: #bf7777;
  background: #fceeee;
}

.user-action-context {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 18px;
  border-bottom: 1px solid #e4edef;
  background: #f7fbfc;
}

.user-action-context > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.user-action-context strong {
  color: #29464e;
  font-size: 13px;
}

.user-action-context small,
.user-action-context > span {
  overflow: hidden;
  color: #7a8b91;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-action-context > span {
  flex: 0 0 auto;
  padding: 4px 8px;
  border-radius: 11px;
  color: #52727c;
  background: #e7f1f4;
}

.role-assignment-list {
  max-height: min(460px, calc(100vh - 190px));
  overflow: auto;
  background: #fff;
}

.role-assignment-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.role-assignment-table th {
  height: 42px;
  padding: 0 12px;
  border-bottom: 1px solid #dfe9ec;
  color: #687c83;
  background: #f5fafb;
  font-size: 10px;
  font-weight: 650;
  text-align: left;
}

.role-assignment-table th:nth-child(2) {
  width: 150px;
}

.role-assignment-table th:nth-child(3) {
  width: 178px;
}

.role-assignment-table td {
  height: 48px;
  padding: 8px 12px;
  border-bottom: 1px solid #edf2f4;
  color: #536970;
  font-size: 11px;
  line-height: 1.5;
}

.role-assignment-table tbody tr {
  cursor: pointer;
}

.role-assignment-table tbody tr:hover,
.role-assignment-table tbody tr.is-selected {
  background: #f1f8fa;
}

.role-assignment-table tbody tr:last-child td {
  border-bottom: 0;
}

.role-assignment-table strong {
  color: #29464e;
  font-size: 11px;
  font-weight: 650;
}

.role-assignment-table code {
  color: #426a77;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
}

.role-assignment-check {
  width: 44px;
  padding-right: 4px !important;
  text-align: center !important;
}

.role-assignment-check input {
  width: 15px;
  height: 15px;
  accent-color: var(--water-primary);
}

.role-assignment-footer {
  align-items: center;
}

.role-assignment-footer > span {
  margin-right: auto;
  color: #74878e;
  font-size: 10px;
}

.reset-password-form {
  padding-top: 16px;
  padding-bottom: 16px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.stat-card {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 3px 12px;
  min-width: 0;
  min-height: 86px;
  overflow: hidden;
  padding: 14px 15px;
  border: 1px solid #dce9ed;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 5px 16px rgba(31, 64, 76, 0.035);
}

.stat-line {
  position: absolute;
  top: 14px;
  left: 0;
  width: 3px;
  height: 30px;
  border-radius: 0 2px 2px 0;
  background: currentColor;
}

.stat-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.stat-copy small {
  color: #6b7b82;
  font-size: 10px;
}

.stat-copy strong {
  overflow: hidden;
  color: currentColor;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 24px;
  font-weight: 650;
  line-height: 28px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat-note {
  grid-column: 1 / -1;
  overflow: hidden;
  color: #849197;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tone-teal {
  color: #00677d;
}

.tone-blue {
  color: #247aaf;
}

.tone-green {
  color: #27875a;
}

.tone-amber {
  color: #aa7419;
}

.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(12, 30, 36, 0.28);
  backdrop-filter: blur(2px);
}

.admin-dialog {
  width: min(570px, 100%);
  overflow: hidden;
  border: 1px solid #cfdee2;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 24px 60px rgba(18, 41, 49, 0.22);
}

.user-editor-dialog {
  width: min(760px, calc(100vw - 36px));
}

.role-editor-dialog {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  width: min(820px, calc(100vw - 36px));
  max-height: calc(100vh - 36px);
}

.role-editor-form {
  display: flex;
  min-height: 0;
  flex-direction: column;
  gap: 14px;
  overflow: auto;
  padding: 16px 18px 18px;
  background: #f6fafb;
}

.role-editor-basics,
.role-permission-panel {
  overflow: hidden;
  border: 1px solid #dce8eb;
  border-radius: 5px;
  background: #fff;
}

.role-editor-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px 16px;
  padding: 16px;
}

.role-editor-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.role-editor-field > span {
  color: #53666d;
  font-size: 10px;
  font-weight: 600;
}

.role-editor-field > span b,
.role-permission-head b {
  color: var(--water-danger);
}

.role-editor-field > input,
.role-editor-field > textarea,
.role-editor-field > select {
  width: 100%;
  border: 1px solid #c8d5da;
  border-radius: 4px;
  outline: 0;
  color: #2b424a;
  background: #fff;
  font-size: 11px;
}

.role-editor-field > input,
.role-editor-field > select {
  height: 35px;
  padding: 0 10px;
}

.role-editor-field > textarea {
  min-height: 62px;
  padding: 9px 10px;
  resize: vertical;
}

.role-editor-field > input:focus,
.role-editor-field > textarea:focus,
.role-editor-field > select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.07);
}

.role-editor-field > input:disabled,
.role-editor-field > textarea:disabled,
.role-editor-field > select:disabled {
  color: #728188;
  background: #f5f8f9;
}

.role-permission-head {
  display: flex;
  min-height: 46px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 9px 15px;
  border-bottom: 1px solid #e3ebee;
  background: #fbfdfe;
}

.role-permission-head > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.role-permission-head strong {
  color: #314a51;
  font-size: 11px;
  font-weight: 650;
}

.role-permission-head small,
.role-permission-head > span {
  color: #829298;
  font-size: 9px;
}

.role-permission-head > span {
  flex: 0 0 auto;
  padding: 3px 8px;
  border-radius: 10px;
  color: var(--water-primary);
  background: #edf7f9;
  font-weight: 600;
}

.role-permission-tree {
  padding: 2px 14px 12px;
}

.role-permission-group {
  border-bottom: 1px solid #e8eff1;
}

.role-permission-group:last-child {
  border-bottom: 0;
}

.role-permission-group-row {
  display: grid;
  grid-template-columns: 24px 20px minmax(0, 1fr);
  min-height: 40px;
  align-items: center;
  gap: 5px;
}

.role-permission-expand {
  display: grid;
  width: 24px;
  height: 28px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #667b82;
  background: transparent;
}

.role-permission-expand:hover {
  color: var(--water-primary);
  background: #eff7f9;
}

.role-permission-expand svg {
  font-size: 13px;
  transition: transform 0.16s ease;
}

.role-permission-expand svg.is-collapsed {
  transform: rotate(-90deg);
}

.role-tree-check {
  position: relative;
  display: grid;
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  place-items: center;
  cursor: pointer;
}

.role-tree-check input {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.role-tree-check i {
  position: relative;
  display: block;
  width: 14px;
  height: 14px;
  border: 1px solid #afc1c6;
  border-radius: 3px;
  background: #fff;
}

.role-tree-check.is-checked i,
.role-tree-check.is-indeterminate i {
  border-color: var(--water-primary);
  background: var(--water-primary);
}

.role-tree-check.is-checked i::after {
  position: absolute;
  top: 1px;
  left: 4px;
  width: 3px;
  height: 6px;
  border: solid #fff;
  border-width: 0 1.5px 1.5px 0;
  content: "";
  transform: rotate(45deg);
}

.role-tree-check.is-indeterminate i::after {
  position: absolute;
  top: 5px;
  left: 3px;
  width: 6px;
  height: 2px;
  border-radius: 1px;
  background: #fff;
  content: "";
}

.role-tree-check input:disabled {
  cursor: not-allowed;
}

.role-tree-check:has(input:disabled) {
  opacity: 0.6;
  cursor: not-allowed;
}

.role-permission-group-label {
  display: flex;
  width: 100%;
  min-width: 0;
  height: 34px;
  align-items: center;
  gap: 8px;
  padding: 0 5px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  text-align: left;
}

.role-permission-group-label:hover {
  background: #f5fafb;
}

.role-permission-group-label strong {
  color: #304950;
  font-size: 11px;
  font-weight: 650;
}

.role-permission-group-label small {
  color: #8b999e;
  font-size: 9px;
}

.role-permission-children {
  display: grid;
  gap: 2px;
  margin: 0 0 8px 49px;
  padding-left: 8px;
  border-left: 1px solid #dce8eb;
}

.role-permission-child {
  display: flex;
  min-height: 30px;
  align-items: center;
  gap: 7px;
  padding: 2px 7px;
  border-radius: 4px;
  color: #536970;
  font-size: 10px;
  cursor: pointer;
}

.role-permission-child:hover,
.role-permission-child.is-selected {
  color: var(--water-primary);
  background: #eff7f9;
}

.role-permission-child > span:last-child {
  font-weight: 550;
}

.user-form-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.user-form-field > span {
  color: #53666d;
  font-size: 10px;
  font-weight: 600;
}

.user-form-field > span b {
  color: var(--water-danger);
}

.user-category-field {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.user-category-field > legend {
  margin-bottom: 6px;
  padding: 0;
  color: #53666d;
  font-size: 10px;
  font-weight: 600;
}

.user-category-field > legend b {
  color: var(--water-danger);
}

.user-category-options {
  display: flex;
  min-height: 38px;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 28px;
}

.dialog-form .user-category-options label {
  display: inline-flex;
  min-height: 24px;
  align-items: center;
  flex-direction: row;
  gap: 7px;
  padding: 0;
  border: 0;
  color: #536970;
  background: transparent;
  cursor: pointer;
}

.dialog-form .user-category-options label:hover,
.dialog-form .user-category-options label.is-selected {
  color: var(--water-primary);
  background: transparent;
}

.dialog-form .user-category-options input[type="radio"] {
  width: 15px;
  height: 15px;
  flex: 0 0 15px;
  margin: 0;
  padding: 0;
  accent-color: var(--water-primary);
}

.dialog-form .user-category-options label > span {
  color: inherit;
  font-size: 11px;
  font-weight: 600;
}

.user-type-options {
  display: flex;
  min-height: 36px;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 5px 6px;
  border: 1px solid #d9e4e8;
  border-radius: 4px;
  background: #fbfdfe;
}

.dialog-form .user-type-option {
  display: inline-flex;
  min-height: 25px;
  align-items: center;
  gap: 5px;
  padding: 0 9px;
  border: 1px solid #d5e1e5;
  border-radius: 13px;
  color: #5d7178;
  background: #fff;
  font-size: 10px;
  cursor: pointer;
}

.dialog-form .user-type-option:hover,
.dialog-form .user-type-option.is-selected {
  border-color: #91bdcb;
  color: var(--water-primary);
  background: #eff7f9;
}

.dialog-form .user-type-option svg {
  flex: 0 0 13px;
  color: var(--water-primary);
  font-size: 13px;
}

.dialog-form .user-type-option > span {
  color: inherit;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
}

.user-role-multiselect {
  border: 1px solid #c8d5da;
  border-radius: 4px;
  background: #fff;
}

.user-role-multiselect summary {
  display: flex;
  height: 35px;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 10px;
  color: #2b424a;
  font-size: 11px;
  cursor: pointer;
  list-style: none;
}

.user-role-multiselect summary::-webkit-details-marker {
  display: none;
}

.user-role-multiselect summary > span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-role-multiselect summary > span.is-placeholder {
  color: #8a9aa0;
}

.user-role-multiselect summary > svg {
  flex: 0 0 14px;
  color: #6c858d;
  transition: transform 0.16s ease;
}

.user-role-multiselect[open] {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.07);
}

.user-role-multiselect[open] summary > svg {
  transform: rotate(180deg);
}

.user-role-menu {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 7px;
  border-top: 1px solid #e2ebee;
  background: #f8fbfc;
}

.dialog-form .user-role-menu label {
  display: flex;
  min-height: 30px;
  align-items: center;
  flex-direction: row;
  gap: 7px;
  padding: 0 8px;
  border-radius: 4px;
  color: #546970;
  background: #fff;
  font-size: 10px;
  cursor: pointer;
}

.dialog-form .user-role-menu label:hover,
.dialog-form .user-role-menu label.is-selected {
  color: var(--water-primary);
  background: #edf7f9;
}

.dialog-form .user-role-menu input[type="checkbox"] {
  width: 14px;
  height: 14px;
  flex: 0 0 14px;
  margin: 0;
  padding: 0;
  accent-color: var(--water-primary);
}

.dialog-form .user-role-menu label > span {
  color: inherit;
  font-size: 10px;
  font-weight: 600;
}

.river-editor-dialog {
  display: flex;
  width: min(1180px, calc(100vw - 36px));
  max-height: calc(100vh - 36px);
  flex-direction: column;
}

.river-editor-dialog .dialog-head {
  flex: 0 0 auto;
}

.dialog-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 17px 18px 14px;
  border-bottom: 1px solid #e1ecef;
  background: linear-gradient(90deg, #edf8fa, #fff 70%);
}

.dialog-head span {
  color: var(--water-primary);
  font-size: 9px;
}

.dialog-head h2 {
  margin: 4px 0 0;
  color: #20383f;
  font-size: 18px;
  font-weight: 650;
}

.dialog-head button {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #718188;
  background: transparent;
  font-size: 18px;
}

.dialog-head button:hover {
  color: var(--water-primary);
  background: #e9f5f8;
}

.river-steps {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  padding: 11px 22px;
  border-bottom: 1px solid #e1ecef;
  background: #fbfdfe;
}

.river-steps > button {
  display: flex;
  width: 300px;
  flex: 0 1 300px;
  min-width: 0;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 4px;
  text-align: left;
  background: transparent;
}

.river-steps > button:hover {
  border-color: #d6e6ea;
  background: #f5fafb;
}

.river-steps > button > span {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid #b9cdd3;
  border-radius: 50%;
  color: #6f838a;
  background: #fff;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 12px;
  font-weight: 700;
}

.river-steps > button > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.river-steps > button strong {
  color: #52666d;
  font-size: 11px;
  font-weight: 650;
}

.river-steps > button small {
  overflow: hidden;
  color: #8a999e;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-steps > button.is-active {
  border-color: #cde2e7;
  background: #edf7f9;
}

.river-steps > button.is-active > span,
.river-steps > button.is-complete > span {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.river-steps > button.is-active strong {
  color: var(--water-primary);
}

.river-steps > i {
  width: 34px;
  flex: 0 0 34px;
  height: 1px;
  background: linear-gradient(90deg, #b9d6dc, #dce8eb);
}

.river-editor-body {
  min-height: 0;
  flex: 1 1 auto;
  overflow: auto;
  padding: 16px 18px 18px;
  background:
    linear-gradient(rgba(0, 103, 125, 0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 103, 125, 0.025) 1px, transparent 1px),
    #f7fafb;
  background-size: 28px 28px;
}

.river-basic-step {
  border: 1px solid #dce8eb;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.96);
}

.river-form-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 15px;
  border-bottom: 1px solid #e3ecef;
  background: #fbfdfe;
}

.river-form-section-head > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.river-form-section-head strong {
  color: #314a51;
  font-size: 12px;
  font-weight: 650;
}

.river-form-section-head small,
.river-form-section-head > span {
  color: #849399;
  font-size: 9px;
}

.river-form-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px 14px;
  padding: 15px;
}

.river-form-groups {
  padding: 0 15px 15px;
}

.river-form-group {
  padding: 14px 0;
  border-top: 1px solid #e4edef;
}

.river-form-group:first-child {
  padding-top: 15px;
  border-top: 0;
}

.river-form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  padding: 14px 0;
  border-top: 1px solid #e4edef;
}

.river-form-row > .river-form-group,
.river-form-row > .river-form-group:first-child {
  padding: 0;
  border-top: 0;
}

.river-form-group-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 9px;
}

.river-form-group-head.is-stacked {
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.river-form-group-head strong {
  color: #314a51;
  font-size: 11px;
  font-weight: 650;
}

.river-form-group-head span {
  color: #85949a;
  font-size: 9px;
}

.river-form-group-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px 14px;
}

.river-form-group-grid.lake-inline-field-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.river-form-group-grid.lake-river-basic-grid {
  padding-bottom: 12px;
}

.river-form-group-grid.is-half-field-grid {
  display: block;
}

.river-form-group-grid.is-half-field-grid > .river-field {
  width: calc(50% - 7px);
}

.river-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.river-field > span {
  min-height: 15px;
  color: #53666d;
  font-size: 10px;
  font-weight: 600;
}

.river-field b {
  color: var(--water-danger);
}

.river-field input,
.river-field select,
.river-field textarea {
  width: 100%;
  border: 1px solid #c8d5da;
  border-radius: 4px;
  outline: 0;
  color: #2b424a;
  background: #fff;
  font-size: 11px;
}

.river-field input,
.river-field select {
  height: 34px;
  padding: 0 9px;
}

.river-field select {
  padding-right: 26px;
}

.river-field textarea {
  min-height: 56px;
  padding: 8px 9px;
  line-height: 1.55;
  resize: vertical;
}

.river-field input:focus,
.river-field select:focus,
.river-field textarea:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.07);
}

.river-field input:disabled,
.river-field select:disabled,
.river-field textarea:disabled {
  color: #71838a;
  background: #f2f6f7;
  cursor: not-allowed;
}

.river-field input[readonly] {
  color: #5d7077;
  background: #f2f6f7;
  cursor: default;
}

.river-field-wide,
.river-field-wide-2 {
  grid-column: span 2;
}

.river-division-cascade {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.river-division-cascade > label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.river-division-cascade > label > span {
  color: #788a90;
  font-size: 9px;
}

.river-picker {
  position: relative;
  min-width: 0;
}

.river-picker-trigger {
  display: grid;
  width: 100%;
  height: 34px;
  grid-template-columns: 14px minmax(0, 1fr) 14px;
  align-items: center;
  gap: 6px;
  padding: 0 9px;
  border: 1px solid #c8d5da;
  border-radius: 4px;
  color: #2b424a;
  background: #fff;
  font-size: 11px;
  text-align: left;
  cursor: pointer;
}

.river-picker-trigger > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-picker-trigger > svg {
  width: 13px;
  height: 13px;
  color: #699097;
}

.river-picker-trigger > svg:last-child {
  transition: transform 160ms ease;
}

.river-picker-trigger.is-placeholder {
  color: #9aa7ab;
}

.river-picker-trigger:focus-visible {
  border-color: var(--water-primary);
  outline: 0;
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.07);
}

.river-picker-trigger:disabled {
  color: #71838a;
  background: #f2f6f7;
  cursor: not-allowed;
}

.river-picker-menu {
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  left: 0;
  z-index: 24;
  padding: 7px;
  border: 1px solid #cbdadd;
  border-radius: 5px;
  background: #fff;
  box-shadow: 0 12px 28px rgba(35, 66, 75, 0.16);
}

.river-picker-search {
  display: flex;
  height: 31px;
  align-items: center;
  gap: 6px;
  padding: 0 8px;
  border: 1px solid #d6e1e4;
  border-radius: 4px;
  background: #f8fbfc;
}

.river-picker-search svg {
  width: 13px;
  height: 13px;
  flex: 0 0 auto;
  color: #799097;
}

.river-picker-search input {
  min-width: 0;
  height: 28px;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
}

.river-picker-search input:focus {
  border: 0;
  box-shadow: none;
}

.river-picker-options {
  display: grid;
  max-height: 208px;
  gap: 2px;
  margin-top: 5px;
  overflow: auto;
}

.river-picker-options button {
  display: flex;
  min-height: 34px;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 8px;
  border: 0;
  border-radius: 3px;
  color: #385159;
  background: transparent;
  font-size: 10px;
  text-align: left;
  cursor: pointer;
}

.river-picker-options button:hover,
.river-picker-options button.is-selected {
  color: var(--water-primary);
  background: #eef7f8;
}

.river-picker-options small {
  flex: 0 0 auto;
  color: #85959a;
  font-size: 9px;
}

.river-picker-menu > p {
  margin: 12px 6px 6px;
  color: #8a999e;
  font-size: 10px;
  text-align: center;
}

.river-image-editor {
  display: grid;
  min-height: 88px;
  grid-template-columns: 126px minmax(0, 1fr);
  gap: 12px;
  padding: 8px;
  border: 1px dashed #c6d8dd;
  border-radius: 4px;
  background: #f8fbfc;
}

.river-image-editor > img {
  width: 126px;
  height: 72px;
  object-fit: cover;
  border-radius: 3px;
  background: #dfeaec;
}

.river-image-editor > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 4px;
}

.river-image-editor strong {
  max-width: 100%;
  overflow: hidden;
  color: #40565e;
  font-size: 10px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-image-editor small {
  color: #8b999e;
  font-size: 9px;
}

.river-image-upload {
  display: inline-flex;
  height: 27px;
  align-items: center;
  gap: 5px;
  margin-top: 3px;
  padding: 0 9px;
  border: 1px solid #bcd1d7;
  border-radius: 4px;
  color: var(--water-primary);
  background: #fff;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
}

.river-image-upload:hover {
  border-color: var(--water-primary);
}

.river-image-upload input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}

.river-attachment-row {
  display: flex;
  min-height: 34px;
  align-items: center;
  gap: 10px;
}

.river-attachment-row > span {
  min-width: 0;
  overflow: hidden;
  color: #75878d;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lake-coordinate-editor {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  align-items: end;
  gap: 8px;
}

.lake-coordinate-editor label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.lake-coordinate-editor label > span {
  color: #788a90;
  font-size: 9px;
}

.lake-coordinate-editor input {
  width: 100%;
  height: 34px;
  padding: 0 9px;
  border: 1px solid #c8d5da;
  border-radius: 4px;
  outline: 0;
  color: #2b424a;
  background: #fff;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
}

.lake-coordinate-editor input:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.07);
}

.lake-coordinate-editor > button {
  display: inline-flex;
  height: 34px;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 0 10px;
  border: 1px solid #bcd4da;
  border-radius: 4px;
  color: var(--water-primary);
  background: #f5fbfc;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
}

.lake-coordinate-editor > button:hover:not(:disabled) {
  border-color: var(--water-primary);
  background: #eaf6f8;
}

.lake-image-editor {
  display: flex;
  min-height: 88px;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  padding: 9px;
  border: 1px dashed #c6d8dd;
  border-radius: 4px;
  background: #f8fbfc;
}

.lake-image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.lake-image-grid figure {
  position: relative;
  width: 88px;
  height: 64px;
  overflow: hidden;
  margin: 0;
  border: 1px solid #d4e1e4;
  border-radius: 4px;
  background: #e5eef0;
}

.lake-image-grid figure img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.lake-image-grid figure button {
  position: absolute;
  top: 3px;
  right: 3px;
  display: grid;
  width: 20px;
  height: 20px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.55);
  border-radius: 3px;
  color: #fff;
  background: rgba(32, 52, 58, 0.7);
  font-size: 11px;
}

.lake-image-grid figure button:hover {
  background: rgba(151, 54, 49, 0.88);
}

.lake-image-editor .river-image-upload {
  margin-top: 0;
}

.lake-river-section {
  border-top: 1px solid #e3ecef;
}

.lake-river-section > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 11px 15px;
  background: #fbfdfe;
}

.lake-river-section > header > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.lake-river-section > header strong {
  color: #314a51;
  font-size: 12px;
  font-weight: 650;
}

.lake-river-section > header small {
  color: #849399;
  font-size: 9px;
}

.lake-river-section > header button {
  display: inline-flex;
  height: 30px;
  align-items: center;
  gap: 4px;
  padding: 0 9px;
  border: 1px solid #bcd4da;
  border-radius: 4px;
  color: var(--water-primary);
  background: #fff;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
}

.lake-river-section > header button:hover:not(:disabled) {
  border-color: var(--water-primary);
  background: #eef8fa;
}

.lake-river-table-wrap {
  overflow: auto;
  padding: 0 15px 15px;
}

.lake-river-table {
  width: 100%;
  min-width: 980px;
  border-collapse: collapse;
  table-layout: fixed;
}

.lake-river-table th {
  height: 38px;
  padding: 6px 7px;
  border: 1px solid #dce7ea;
  color: #5d7077;
  background: #edf6f8;
  font-size: 9px;
  font-weight: 650;
  line-height: 1.35;
  text-align: left;
}

.lake-river-table th:nth-child(1) {
  width: 155px;
}

.lake-river-table th:nth-child(2) {
  width: 86px;
}

.lake-river-table th:nth-child(3) {
  width: 145px;
}

.lake-river-table th:nth-child(4),
.lake-river-table th:nth-child(5) {
  width: 125px;
}

.lake-river-table th:nth-child(6) {
  width: 205px;
}

.lake-river-table th:nth-child(7) {
  width: 62px;
  text-align: center;
}

.lake-river-table td {
  padding: 6px;
  border: 1px solid #e1eaed;
  background: #fff;
}

.lake-river-table input,
.lake-river-table select {
  width: 100%;
  height: 31px;
  padding: 0 7px;
  border: 1px solid #cddadd;
  border-radius: 3px;
  outline: 0;
  color: #385058;
  background: #fbfdfe;
  font-size: 10px;
}

.lake-river-table input:focus,
.lake-river-table select:focus {
  border-color: var(--water-primary);
  background: #fff;
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.06);
}

.lake-river-table input:disabled,
.lake-river-table select:disabled {
  color: #71838a;
  background: #f2f6f7;
}

.lake-river-remove {
  display: grid;
  width: 28px;
  height: 28px;
  margin: 0 auto;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #a65a52;
  background: #fbefee;
}

.lake-river-remove:hover:not(:disabled) {
  color: #fff;
  background: #a65a52;
}

.lake-river-empty {
  height: 72px !important;
  color: #8b9a9f !important;
  text-align: center !important;
}

.river-map-step {
  display: grid;
  height: min(570px, calc(100vh - 250px));
  min-height: 470px;
  grid-template-columns: minmax(0, 1fr) 276px;
  gap: 12px;
}

.river-map-canvas {
  position: relative;
  min-width: 0;
  overflow: hidden;
  border: 1px solid #c5d9de;
  border-radius: 5px;
  background: #dce8e9;
  cursor: default;
  isolation: isolate;
}

.river-map-canvas > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.86) contrast(0.98);
}

.river-map-canvas::after {
  position: absolute;
  inset: 0;
  content: "";
  background:
    linear-gradient(90deg, rgba(238, 247, 249, 0.2), transparent 22%, transparent 78%, rgba(238, 247, 249, 0.2)),
    linear-gradient(0deg, rgba(19, 52, 61, 0.18), transparent 28%);
  pointer-events: none;
}

.river-map-grid {
  position: absolute;
  z-index: 1;
  inset: 0;
  opacity: 0.25;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.48) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.48) 1px, transparent 1px);
  background-size: 42px 42px;
  pointer-events: none;
}

.river-map-path {
  position: absolute;
  z-index: 2;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.river-map-path polyline,
.river-map-path polygon {
  stroke: #ffcf58;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 1px 2px rgba(10, 45, 54, 0.7));
}

.river-map-point {
  position: absolute;
  z-index: 4;
  display: grid;
  width: 18px;
  height: 18px;
  place-items: center;
  border: 2px solid #fff;
  border-radius: 50%;
  background: #dff2f5;
  box-shadow:
    0 0 0 3px rgba(124, 194, 204, 0.24),
    0 3px 8px rgba(14, 41, 49, 0.18);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.river-map-point::after {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  content: "";
  background: #86c5cf;
}

.river-map-tools {
  position: absolute;
  z-index: 5;
  top: 12px;
  right: 12px;
  display: flex;
  gap: 6px;
}

.river-map-tools button {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid rgba(195, 218, 223, 0.86);
  border-radius: 4px;
  color: #3d5961;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 10px rgba(23, 54, 63, 0.12);
}

.river-map-tools button:hover:not(:disabled) {
  color: var(--water-primary);
  border-color: var(--water-primary);
}

.river-map-tools button:disabled {
  opacity: 0.46;
}

.river-map-tip,
.river-map-status {
  position: absolute;
  z-index: 3;
  bottom: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid rgba(202, 219, 223, 0.86);
  border-radius: 4px;
  color: #50676f;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(22, 50, 58, 0.1);
  font-size: 9px;
  pointer-events: none;
}

.river-map-tip {
  left: 12px;
  padding: 6px 9px;
}

.river-map-tip svg {
  color: var(--water-primary);
}

.river-map-status {
  right: 12px;
  padding: 5px 8px;
  font-family: "Cascadia Mono", "Consolas", monospace;
}

.river-point-panel {
  display: flex;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #d6e5e8;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.97);
}

.river-point-panel > header {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  padding: 13px 14px;
  border-bottom: 1px solid #e4edef;
  background: #fbfdfe;
}

.river-point-panel > header > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.river-point-panel > header span {
  color: #314a51;
  font-size: 11px;
  font-weight: 650;
}

.river-point-panel > header small {
  color: #8a989d;
  font-size: 9px;
}

.river-point-header-actions {
  flex-direction: row !important;
  align-items: center;
  gap: 7px !important;
}

.river-point-header-actions strong {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 22px;
}

.river-point-header-actions button {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 1px solid #bcd6dc;
  border-radius: 4px;
  color: var(--water-primary);
  background: #f2fafb;
}

.river-point-header-actions button:hover {
  border-color: var(--water-primary);
  background: #e8f5f8;
}

.river-point-list {
  min-height: 0;
  flex: 1 1 auto;
  overflow: auto;
  padding: 7px;
}

.river-point-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 26px;
  align-items: end;
  gap: 8px;
  padding: 10px 7px;
  border-bottom: 1px solid #edf2f3;
}

.river-point-inputs {
  display: grid;
  min-width: 0;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}

.river-point-inputs label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.river-point-inputs label > span {
  color: #70858c;
  font-size: 9px;
}

.river-point-inputs input {
  min-width: 0;
  width: 100%;
  height: 29px;
  padding: 0 6px;
  border: 1px solid #d0dee2;
  border-radius: 3px;
  outline: 0;
  color: #3a535b;
  background: #fbfdfe;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
}

.river-point-inputs input:focus {
  border-color: var(--water-primary);
  background: #fff;
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.06);
}

.river-point-inputs input::-webkit-inner-spin-button,
.river-point-inputs input::-webkit-outer-spin-button {
  margin: 0;
  appearance: none;
}

.river-point-row > button {
  display: grid;
  width: 25px;
  height: 25px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #8a9a9f;
  background: transparent;
}

.river-point-row > button:hover {
  color: #a64d45;
  background: #fbefee;
}

.river-point-empty {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  color: #8d9da2;
  font-size: 10px;
}

.river-point-empty svg {
  color: #b5c6ca;
  font-size: 28px;
}

.river-point-panel > footer {
  display: flex;
  flex: 0 0 auto;
  gap: 7px;
  padding: 9px;
  border-top: 1px solid #e4edef;
  background: #fbfdfe;
}

.river-point-panel > footer button {
  display: inline-flex;
  height: 29px;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 1px solid #cadadd;
  border-radius: 4px;
  color: #4c6268;
  background: #fff;
  font-size: 10px;
}

.river-point-panel > footer button:hover:not(:disabled) {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.river-point-panel > footer button:disabled {
  opacity: 0.45;
}

.personnel-dialog {
  display: grid;
  width: min(1180px, calc(100vw - 36px));
  max-height: calc(100vh - 36px);
  grid-template-rows: auto minmax(0, 1fr) auto;
}

.personnel-dialog-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  padding: 24px 28px 20px;
  border-bottom: 1px solid #e1edf2;
  background: #fff;
}

.personnel-title {
  display: flex;
  align-items: center;
  gap: 14px;
}

.personnel-title-icon {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  place-items: center;
  border-radius: 8px;
  color: #fff;
  background: var(--water-primary);
  font-size: 22px !important;
}

.personnel-title-icon svg {
  width: 22px;
  height: 22px;
  color: #fff;
}

.personnel-dialog .personnel-title h2 {
  margin: 0;
  color: #1c333a;
  font-size: 22px !important;
  font-weight: 650;
}

.personnel-dialog-head > button {
  width: 36px;
  height: 36px;
}

.personnel-body {
  display: block;
  flex: 1 1 auto;
  min-height: 0;
  padding: 24px 28px;
  overflow: auto;
  background: #fff;
}

.personnel-duty-card {
  padding: 0 22px 22px;
  border: 1px solid #d8e4ea;
  border-radius: 8px;
  background: #fff;
}

.personnel-duty-head,
.personnel-patrol-head {
  display: flex;
  min-height: 62px;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.personnel-duty-head {
  margin-bottom: 4px;
  border-bottom: 1px solid #e4edf1;
}

.personnel-section-title {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #2d4850;
}

.personnel-section-title svg {
  flex: 0 0 18px;
  color: var(--water-primary);
  font-size: 18px;
}

.personnel-section-title strong {
  font-weight: 650;
}

.personnel-duty-head > span,
.personnel-patrol-head > span {
  color: #50656d;
}

.personnel-duty-head > span {
  padding: 6px 16px;
  border-radius: 16px;
  background: #dff1f8;
  white-space: nowrap;
}

.personnel-duty-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 32px;
  padding-top: 18px;
}

.personnel-duty-field,
.personnel-duty-linked {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 10px;
}

.personnel-duty-field > span:first-child,
.personnel-duty-linked > span:first-child {
  color: #344c54;
  font-weight: 600;
}

.personnel-duty-field b {
  color: var(--water-danger);
}

.personnel-duty-select {
  position: relative;
  display: flex;
  align-items: center;
}

.personnel-duty-select select {
  width: 100%;
  height: 46px;
  padding: 0 42px 0 14px;
  border: 1px solid #cbd9df;
  border-radius: 6px;
  outline: 0;
  color: #2f474f;
  background: #fff;
  appearance: none;
}

.personnel-duty-select select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
}

.personnel-duty-select > svg {
  position: absolute;
  right: 14px;
  color: #647980;
  pointer-events: none;
}

.personnel-duty-person {
  display: grid;
  min-height: 66px;
  grid-template-columns: 42px minmax(0, 1fr) auto;
  align-items: center;
  gap: 13px;
  padding: 11px 14px;
  border: 1px solid #d8e2ec;
  border-radius: 8px;
  background: #edf3fb;
}

.personnel-linked-tag {
  padding: 6px 14px;
  border-radius: 15px;
  color: #176d7f;
  background: #dceff5;
  font-weight: 600;
  white-space: nowrap;
}

.personnel-duty-empty {
  display: grid;
  min-height: 66px;
  place-items: center;
  border: 1px dashed #cbd9df;
  border-radius: 8px;
  color: #7c8d93;
  background: #f8fbfc;
}

.personnel-patrol-section {
  margin-top: 26px;
}

.personnel-patrol-section.personnel-chief-section {
  margin-top: 0;
}

.personnel-patrol-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px;
}

.personnel-bound-panel,
.personnel-add-panel {
  display: flex;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  flex-direction: column;
  border: 1px solid #d6e2e8;
  border-radius: 8px;
  background: #fff;
}

.personnel-bound-panel {
  min-height: 330px;
}

.personnel-add-panel {
  min-height: 360px;
}

.personnel-panel-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
  border-bottom: 1px solid #e3ecef;
  background: #fff;
}

.personnel-panel-head strong {
  color: #2b444c;
  font-weight: 650;
}

.personnel-panel-head > span {
  flex: 0 0 auto;
  padding: 5px 12px;
  border-radius: 15px;
  color: #176d7f;
  background: #dff1f8;
  white-space: nowrap;
}

.personnel-selected-list {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  overflow: auto;
}

.personnel-selected-row {
  display: grid;
  min-height: 76px;
  grid-template-columns: 48px minmax(0, 1fr) auto;
  align-items: center;
  gap: 13px;
  padding: 12px 14px;
  border: 1px solid #d7e1ea;
  border-radius: 8px;
  background: #eff4fb;
}

.personnel-remove-action {
  height: 34px;
  padding: 0 13px;
  border: 1px solid #e5cccc;
  border-radius: 6px;
  color: #a34848;
  background: #fff8f8;
  font-weight: 600;
  white-space: nowrap;
}

.personnel-remove-action:hover {
  border-color: #ca8c8c;
  background: #fff1f1;
}

.personnel-group-empty {
  display: grid;
  min-height: 140px;
  place-items: center;
  color: #89999f;
  background: #fbfdfe;
}

.personnel-toolbar {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
}

.personnel-toolbar.has-level-filter {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 116px;
}

.personnel-toolbar label {
  display: flex;
  width: 100%;
  height: 42px;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border: 1px solid #ccdade;
  border-radius: 6px;
  color: #74868c;
  background: #f6f9fb;
}

.personnel-toolbar input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  color: #30484f;
  background: transparent;
}

.personnel-level-select {
  width: 100%;
  height: 42px;
  padding: 0 32px 0 12px;
  border: 1px solid #ccdade;
  border-radius: 6px;
  outline: 0;
  color: #30484f;
  background-color: #f6f9fb;
  cursor: pointer;
}

.personnel-level-select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 3px rgba(25, 127, 145, 0.1);
}

.personnel-user-list {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  flex-direction: column;
  gap: 10px;
  overflow: auto;
  margin: 0 18px 18px;
}

.personnel-user-option {
  display: grid;
  min-height: 72px;
  flex: 0 0 auto;
  grid-template-columns: 48px minmax(0, 1fr) auto;
  align-items: center;
  gap: 13px;
  padding: 11px 14px;
  border: 1px solid #d8e4ea;
  border-radius: 8px;
  background: #fff;
}

.personnel-user-option:hover {
  border-color: #bad6df;
  background: #f8fbfc;
}

.personnel-avatar {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border: 1px solid #c5dde2;
  border-radius: 50%;
  color: var(--water-primary);
  background: #e9f5f8;
  font-size: 14px !important;
  font-weight: 650;
}

.personnel-avatar.is-large {
  width: 42px;
  height: 42px;
}

.personnel-user-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.personnel-user-title {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.personnel-user-copy strong {
  color: #243d45;
  font-weight: 650;
}

.personnel-level-tag {
  flex: 0 0 auto;
  padding: 1px 7px;
  border: 1px solid #cfe2e8;
  border-radius: 10px;
  color: #4c7883;
  background: #f1f8fa;
  font-size: 11px;
  font-style: normal;
  line-height: 18px;
}

.personnel-user-copy small {
  overflow: hidden;
  color: #7b8c92;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.personnel-bind-action {
  height: 34px;
  padding: 0 14px;
  border: 1px solid #c6dce8;
  border-radius: 17px;
  color: #176d7f;
  background: #e7f2f8;
  font-weight: 600;
  white-space: nowrap;
}

.personnel-bind-action:hover {
  border-color: #8dc0ce;
  background: #dcedf4;
}

.personnel-empty {
  display: grid;
  min-height: 160px;
  place-items: center;
  color: #88989e;
}

.personnel-foot {
  align-items: center;
  justify-content: flex-end;
  padding: 18px 28px;
  background: #fff;
}

.personnel-foot > div {
  display: flex;
  gap: 14px;
}

.personnel-foot button {
  min-width: 116px;
  height: 44px;
  border-radius: 6px;
}

.public-sign-dialog {
  display: flex;
  width: min(1040px, calc(100vw - 36px));
  max-height: calc(100vh - 36px);
  flex-direction: column;
}

.public-sign-context {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 9px;
  padding: 10px 18px;
  border-bottom: 1px solid #e4edef;
  color: var(--water-primary);
  background: #f7fbfc;
}

.public-sign-context > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.public-sign-context strong {
  color: #29464e;
  font-size: 12px;
}

.public-sign-context small {
  color: #7b8c92;
  font-size: 9px;
}

.public-sign-body {
  display: grid;
  min-height: 0;
  flex: 1 1 auto;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 14px;
  overflow: auto;
  padding: 15px 18px;
  background: #f7fafb;
}

.public-sign-form-section {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 13px;
}

.public-sign-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding: 14px;
  border: 1px solid #dce8eb;
  border-radius: 5px;
  background: #fff;
}

.public-sign-form label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.public-sign-form label.is-wide {
  grid-column: 1 / -1;
}

.public-sign-form label > span {
  color: #53666d;
  font-size: 10px;
  font-weight: 600;
}

.public-sign-region {
  display: flex;
  min-width: 0;
  grid-column: 1 / -1;
  flex-direction: column;
  gap: 5px;
}

.public-sign-region > span {
  color: #53666d;
  font-size: 10px;
  font-weight: 600;
}

.public-sign-form b {
  color: var(--water-danger);
}

.public-sign-form input,
.public-sign-form select {
  width: 100%;
  height: 34px;
  padding: 0 9px;
  border: 1px solid #c8d5da;
  border-radius: 4px;
  outline: 0;
  color: #2b424a;
  background: #fff;
  font-size: 11px;
}

.public-sign-form input:focus,
.public-sign-form select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.07);
}

.public-sign-form select:disabled {
  color: #5f747b;
  background: #edf5f7;
  opacity: 1;
}

.public-sign-image {
  display: grid;
  grid-template-columns: 136px minmax(0, 1fr);
  gap: 12px;
  padding: 9px;
  border: 1px dashed #c6d8dd;
  border-radius: 4px;
  background: #fff;
}

.public-sign-image > img {
  width: 136px;
  height: 86px;
  object-fit: cover;
  border-radius: 4px;
  background: #e3ecee;
}

.public-sign-image > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 4px;
}

.public-sign-image strong {
  max-width: 100%;
  overflow: hidden;
  color: #40565e;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.public-sign-image small {
  color: #8b999e;
  font-size: 9px;
}

.public-sign-map {
  display: flex;
  min-height: 420px;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #d6e5e8;
  border-radius: 5px;
  background: #fff;
}

.public-sign-map > header {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 12px;
  border-bottom: 1px solid #e5edef;
}

.public-sign-map > header > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.public-sign-map > header strong {
  color: #314a51;
  font-size: 11px;
}

.public-sign-map > header small,
.public-sign-map > header span {
  color: #819197;
  font-size: 8px;
}

.public-sign-map > header span {
  font-family: "Cascadia Mono", "Consolas", monospace;
  white-space: nowrap;
}

.public-sign-map-canvas {
  position: relative;
  min-height: 0;
  flex: 1 1 auto;
  overflow: hidden;
  background: #dce8e9;
  cursor: crosshair;
}

.public-sign-map-canvas > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.86) contrast(0.98);
}

.public-sign-map-point {
  position: absolute;
  z-index: 4;
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 2px solid #fff;
  border-radius: 50% 50% 50% 4px;
  color: #fff;
  background: var(--water-primary);
  box-shadow: 0 5px 12px rgba(18, 47, 55, 0.3);
  transform: translate(-50%, -70%) rotate(-45deg);
}

.public-sign-map-point svg {
  transform: rotate(45deg);
}

.dialog-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
  padding: 18px;
}

.dialog-form label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.dialog-form label > span {
  color: #53666d;
  font-size: 10px;
  font-weight: 600;
}

.dialog-form label b {
  color: var(--water-danger);
}

.dialog-form input,
.dialog-form textarea,
.dialog-form select {
  width: 100%;
  border: 1px solid #c8d5da;
  border-radius: 4px;
  outline: 0;
  color: #2b424a;
  background: #fff;
  font-size: 11px;
}

.dialog-form input {
  height: 35px;
  padding: 0 10px;
}

.dialog-form select {
  height: 35px;
}

.dialog-form textarea {
  min-height: 72px;
  padding: 9px 10px;
  resize: vertical;
}

.dialog-form input:focus,
.dialog-form textarea:focus,
.dialog-form select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.07);
}

.dialog-form input:disabled,
.dialog-form textarea:disabled,
.dialog-form select:disabled {
  color: #728188;
  background: #f5f8f9;
}

.full-field {
  grid-column: 1 / -1;
}

.lake-reference-dialog {
  --lake-reference-border: #c6d5d7;
  --lake-reference-divider: #e0e9ea;
  --lake-reference-surface: #f0f7f6;
  --lake-reference-muted: #e8f2f1;
  display: flex;
  width: min(1120px, calc(100vw - 36px));
  max-height: calc(100vh - 36px);
  flex-direction: column;
  border-color: var(--lake-reference-border);
  border-radius: 12px;
}

.lake-reference-dialog .lake-reference-head {
  align-items: center;
  padding: 16px 20px;
  border-bottom-color: var(--lake-reference-divider);
  background: #fff;
}

.lake-reference-heading {
  display: flex;
  align-items: center;
  gap: 14px;
}

.lake-reference-head-icon {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  place-items: center;
  border-radius: 8px;
  color: #fff;
  background: var(--water-primary);
}

.lake-reference-head-icon svg {
  width: 20px;
  height: 20px;
}

.lake-reference-heading h2 {
  margin: 0;
  color: #181c21;
  font-size: 18px;
  font-weight: 650;
}

.lake-reference-dialog .lake-reference-head > button {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: #404751;
}

.lake-reference-dialog .lake-reference-head > button:hover {
  color: var(--water-primary);
  background: var(--lake-reference-muted);
}

.lake-reference-body {
  padding: 20px;
  background: var(--lake-reference-surface);
}

.lake-reference-basic-step {
  border: 0;
  border-radius: 0;
  background: transparent;
}

.lake-reference-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.lake-reference-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--lake-reference-border);
  border-radius: 8px;
  background: #fff;
}

.lake-reference-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--lake-reference-divider);
}

.lake-reference-card-head > div {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.lake-reference-card-badge {
  display: inline-flex;
  min-width: 24px;
  height: 24px;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
  border-radius: 999px;
  color: var(--water-primary);
  background: rgba(0, 103, 125, 0.1);
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
}

.lake-reference-card-head h3 {
  margin: 0;
  color: #181c21;
  font-size: 14px;
  font-weight: 650;
}

.lake-reference-card-head small {
  color: #717782;
  font-size: 10px;
}

.lake-reference-grid {
  display: grid;
  gap: 14px 16px;
}

.lake-reference-grid.is-two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.lake-reference-grid.is-three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.lake-reference-grid.is-four {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.lake-reference-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.lake-reference-field > span,
.lake-reference-choice-group > legend {
  color: #303741;
  font-size: 11px;
  font-weight: 600;
}

.lake-reference-field b,
.lake-reference-choice-group b {
  color: #ba1a1a;
}

.lake-reference-field > input,
.lake-reference-field > select,
.lake-reference-other-input,
.lake-reference-unit-input input {
  width: 100%;
  height: 37px;
  padding: 0 11px;
  border: 1px solid var(--lake-reference-border);
  border-radius: 4px;
  outline: 0;
  color: #181c21;
  background: #fff;
  font-size: 11px;
}

.lake-reference-field > input:focus,
.lake-reference-field > select:focus,
.lake-reference-other-input:focus,
.lake-reference-unit-input input:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
}

.lake-reference-field > input:disabled,
.lake-reference-field > select:disabled,
.lake-reference-other-input:disabled,
.lake-reference-unit-input input:disabled {
  color: #717782;
  background: var(--lake-reference-muted);
}

.lake-reference-unit-input {
  display: flex;
  min-width: 0;
}

.lake-reference-unit-input input {
  border-radius: 4px 0 0 4px;
}

.lake-reference-unit-input > span {
  display: inline-flex;
  min-width: 48px;
  align-items: center;
  justify-content: center;
  padding: 0 10px;
  border: 1px solid var(--lake-reference-border);
  border-left: 0;
  border-radius: 0 4px 4px 0;
  color: #56606c;
  background: var(--lake-reference-muted);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
  white-space: nowrap;
}

.lake-reference-choice-group {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.lake-reference-choice-group > legend {
  margin-bottom: 8px;
}

.lake-reference-options {
  display: grid;
  gap: 7px 12px;
}

.lake-reference-options.is-source {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.lake-reference-options.is-compact {
  display: flex;
  flex-wrap: wrap;
  gap: 7px 18px;
}

.lake-reference-options.is-supply {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.river-reference-subsection {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 14px;
  border-top: 1px solid var(--lake-reference-divider);
}

.river-reference-subsection-title {
  color: var(--water-primary);
  font-size: 11px;
  font-weight: 650;
}

.lake-reference-option {
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 30px;
  align-items: center;
  gap: 8px;
  padding: 4px 6px;
  border-radius: 4px;
  color: #303741;
  font-size: 11px;
  cursor: pointer;
}

.lake-reference-option:hover {
  background: var(--lake-reference-muted);
}

.lake-reference-option input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.lake-reference-option i {
  position: relative;
  width: 14px;
  height: 14px;
  flex: 0 0 14px;
  border: 1px solid #717782;
  border-radius: 50%;
  background: #fff;
}

.lake-reference-option input:checked + i {
  border: 4px solid var(--water-primary);
}

.lake-reference-option input[type="checkbox"] + i {
  border-radius: 3px;
}

.lake-reference-option input[type="checkbox"]:checked + i {
  border: 3px solid var(--water-primary);
  background: var(--water-primary);
}

.lake-reference-option input:focus-visible + i {
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.2);
}

.lake-reference-option input:disabled + i,
.lake-reference-option input:disabled ~ span {
  opacity: 0.48;
}

.lake-reference-option:has(input:disabled) {
  cursor: not-allowed;
}

.lake-reference-other-input {
  grid-column: 1 / -1;
  max-width: 420px;
}

.lake-reference-glacial-block {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 10px;
}

.lake-reference-choice-group.is-subgroup {
  padding: 9px 11px;
  border-radius: 4px;
  background: var(--lake-reference-muted);
}

.lake-reference-choice-group.is-subgroup > legend {
  color: #717782;
  font-size: 9px;
}

.lake-reference-choice-group.is-subgroup.is-disabled {
  opacity: 0.65;
}

.lake-reference-signature-card {
  border-color: var(--lake-reference-border);
  background: var(--lake-reference-muted);
}

.lake-reference-signature-card .lake-reference-field > input {
  background: #fff;
}

.lake-reference-field.is-span-three {
  grid-column: span 3;
}

.lake-reference-footer {
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  padding: 14px 20px;
  border-top-color: var(--lake-reference-divider);
  background: #fff;
}

.lake-reference-footer-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.lake-reference-footer-button {
  display: inline-flex;
  min-height: 36px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

.lake-reference-footer-button svg {
  width: 14px;
  height: 14px;
}

.lake-reference-footer-button.is-secondary,
.lake-reference-footer-button.is-draft {
  border-color: var(--lake-reference-border);
  color: var(--water-primary);
  background: #fff;
}

.lake-reference-footer-button.is-primary {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.lake-reference-footer-button:hover:not(:disabled) {
  border-color: var(--water-primary);
  background: var(--lake-reference-muted);
}

.lake-reference-footer-button.is-primary:hover:not(:disabled) {
  border-color: var(--water-primary-hover);
  color: #fff;
  background: var(--water-primary-hover);
}

.lake-reference-footer-button:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.dialog-foot {
  display: flex;
  flex: 0 0 auto;
  justify-content: flex-end;
  gap: 8px;
  padding: 11px 18px;
  border-top: 1px solid #e1ecef;
  background: #fbfdfe;
}

.river-back-action svg {
  margin-left: -3px;
}

.toast-message {
  position: fixed;
  bottom: 48px;
  left: 50%;
  z-index: 100;
  padding: 9px 15px;
  border: 1px solid #abd4df;
  border-radius: 4px;
  color: #fff;
  background: rgba(0, 103, 125, 0.94);
  box-shadow: 0 10px 25px rgba(26, 55, 65, 0.2);
  font-size: 11px;
  transform: translateX(-50%);
}

@media (max-width: 1180px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .river-form-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .river-form-group-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lake-reference-grid.is-four {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lake-reference-field.is-span-three {
    grid-column: span 2;
  }
}

@media (max-width: 900px) {
  .admin-list-layout.with-division-tree {
    grid-template-columns: 1fr;
  }

  .admin-division-tree {
    position: static;
    height: min(360px, 48vh);
    min-height: 300px;
    max-height: none;
  }

  .admin-list-layout.with-division-tree .data-list-card {
    min-height: 470px;
  }

  .public-sign-body {
    grid-template-columns: 1fr;
  }

  .public-sign-map {
    min-height: 340px;
  }

  .personnel-duty-grid,
  .personnel-patrol-grid {
    grid-template-columns: 1fr;
  }

  .personnel-bound-panel {
    min-height: 300px;
  }

  .personnel-add-panel {
    min-height: 430px;
  }

  .personnel-user-option {
    grid-template-columns: 42px minmax(0, 1fr) auto;
  }

  .lake-reference-options.is-source {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lake-reference-options.is-supply {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .admin-page {
    padding: 14px 12px 16px;
  }

  .stats-grid {
    gap: 8px;
  }

  .stat-card {
    min-height: 80px;
    padding: 12px;
  }

  .stat-copy strong {
    font-size: 20px;
  }

  .dialog-form {
    grid-template-columns: 1fr;
  }

  .user-role-menu {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .user-editor-dialog {
    width: calc(100vw - 20px);
  }

  .role-editor-dialog {
    width: calc(100vw - 20px);
    max-height: calc(100vh - 20px);
  }

  .role-editor-grid {
    grid-template-columns: 1fr;
    padding: 13px;
  }

  .role-editor-form {
    padding: 12px;
  }

  .role-permission-head {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }

  .role-permission-children {
    margin-left: 34px;
  }

  .full-field {
    grid-column: auto;
  }

  .river-editor-dialog {
    width: calc(100vw - 20px);
    max-height: calc(100vh - 20px);
  }

  .lake-reference-dialog {
    width: calc(100vw - 20px);
    max-height: calc(100vh - 20px);
  }

  .lake-reference-dialog .lake-reference-head {
    padding: 13px 14px;
  }

  .lake-reference-heading {
    gap: 10px;
  }

  .lake-reference-head-icon {
    width: 36px;
    height: 36px;
    flex-basis: 36px;
  }

  .lake-reference-heading h2 {
    font-size: 16px;
  }

  .lake-reference-body {
    padding: 11px;
  }

  .lake-reference-form {
    gap: 11px;
  }

  .lake-reference-card {
    gap: 13px;
    padding: 12px;
  }

  .lake-reference-card-head {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .lake-reference-grid.is-two,
  .lake-reference-grid.is-three,
  .lake-reference-grid.is-four,
  .lake-reference-options.is-source {
    grid-template-columns: 1fr;
  }

  .lake-reference-options.is-supply {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lake-reference-field.is-span-three {
    grid-column: auto;
  }

  .lake-reference-other-input {
    max-width: none;
  }

  .lake-reference-footer {
    align-items: stretch;
    flex-direction: column;
    padding: 12px;
  }

  .lake-reference-footer-actions {
    width: 100%;
  }

  .lake-reference-footer-actions:last-child {
    justify-content: flex-end;
  }

  .river-steps {
    gap: 5px;
    padding: 9px 10px;
  }

  .river-steps > button {
    width: auto;
    flex: 1 1 0;
    gap: 7px;
    padding: 6px;
  }

  .river-steps > i {
    width: 18px;
    flex-basis: 18px;
  }

  .river-steps > button small {
    display: none;
  }

  .river-editor-body {
    padding: 11px;
  }

  .river-form-section-head {
    align-items: flex-start;
  }

  .river-form-section-head > span {
    display: none;
  }

  .river-form-grid {
    grid-template-columns: 1fr;
    padding: 12px;
  }

  .river-form-groups {
    padding: 0 12px 12px;
  }

  .river-form-row {
    grid-template-columns: 1fr;
  }

  .river-form-row > .river-form-group + .river-form-group {
    padding-top: 12px;
    border-top: 1px solid #e4edef;
  }

  .river-form-group-grid {
    grid-template-columns: 1fr;
  }

  .river-form-group-grid.lake-inline-field-grid,
  .river-form-group-grid.lake-river-basic-grid {
    grid-template-columns: 1fr;
  }

  .river-form-group-grid.is-half-field-grid > .river-field {
    width: 100%;
  }

  .river-field-wide,
  .river-field-wide-2 {
    grid-column: auto;
  }

  .river-map-step {
    height: auto;
    min-height: 0;
    grid-template-columns: 1fr;
  }

  .river-map-canvas {
    min-height: 430px;
  }

  .river-point-panel {
    max-height: 250px;
  }

  .river-image-editor {
    grid-template-columns: 100px minmax(0, 1fr);
  }

  .river-image-editor > img {
    width: 100px;
  }

  .lake-coordinate-editor {
    grid-template-columns: 1fr;
  }

  .lake-coordinate-editor > button {
    width: 100%;
  }

  .lake-river-section > header {
    align-items: flex-start;
    flex-direction: column;
  }

  .lake-river-table-wrap {
    padding: 0 11px 12px;
  }

  .lake-image-grid figure {
    width: 72px;
    height: 54px;
  }

  .personnel-dialog,
  .public-sign-dialog,
  .user-action-dialog {
    width: calc(100vw - 20px);
    max-height: calc(100vh - 20px);
  }

  .user-action-context {
    align-items: flex-start;
    flex-direction: column;
    gap: 6px;
  }

  .user-action-context > span {
    max-width: 100%;
  }

  .personnel-dialog-head {
    padding: 18px;
  }

  .personnel-title {
    gap: 10px;
  }

  .personnel-title-icon {
    width: 36px;
    height: 36px;
    flex-basis: 36px;
    font-size: 18px !important;
  }

  .personnel-dialog .personnel-title h2 {
    font-size: 18px !important;
  }

  .personnel-duty-head,
  .personnel-patrol-head {
    align-items: flex-start;
    flex-direction: column;
    justify-content: center;
    gap: 7px;
    padding: 14px 0;
  }

  .personnel-duty-head > span,
  .personnel-patrol-head > span {
    padding-left: 27px;
  }

  .personnel-body {
    padding: 12px;
  }

  .personnel-duty-card {
    padding: 0 14px 16px;
  }

  .personnel-duty-grid {
    gap: 18px;
    padding-top: 14px;
  }

  .personnel-patrol-section {
    margin-top: 20px;
  }

  .personnel-patrol-grid {
    gap: 16px;
  }

  .personnel-panel-head {
    padding: 14px;
  }

  .personnel-toolbar {
    padding: 12px;
  }

  .personnel-toolbar.has-level-filter {
    grid-template-columns: 1fr;
  }

  .personnel-toolbar label {
    width: 100%;
  }

  .personnel-user-list {
    margin-right: 12px;
    margin-bottom: 12px;
    margin-left: 12px;
  }

  .personnel-user-option {
    grid-template-columns: 38px minmax(0, 1fr);
    padding: 10px 12px;
  }

  .personnel-bind-action {
    grid-column: 2;
    justify-self: start;
  }

  .personnel-selected-row {
    grid-template-columns: 38px minmax(0, 1fr) auto;
    padding: 10px 12px;
  }

  .personnel-duty-person {
    grid-template-columns: 38px minmax(0, 1fr);
  }

  .personnel-linked-tag {
    grid-column: 2;
    justify-self: start;
  }

  .personnel-foot {
    padding: 14px 12px;
  }

  .personnel-foot > div {
    justify-content: flex-end;
  }

  .personnel-foot button {
    min-width: 104px;
  }

  .public-sign-body {
    padding: 11px;
  }

  .public-sign-form {
    grid-template-columns: 1fr;
  }

  .public-sign-form label.is-wide {
    grid-column: auto;
  }

  .public-sign-image {
    grid-template-columns: 100px minmax(0, 1fr);
  }

  .public-sign-image > img {
    width: 100px;
  }

  .public-sign-map {
    min-height: 310px;
  }
}

@media (max-width: 900px) {
  .review-dialog-body,
  .review-detail-dialog-body,
  .review-detail-page-layout {
    grid-template-columns: 1fr;
  }

  .review-context {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .review-compare-row,
  .review-compare-row.is-create {
    grid-template-columns: 150px minmax(0, 1fr) minmax(0, 1fr);
  }

  .review-compare-row.is-create {
    grid-template-columns: 150px minmax(0, 1fr);
  }
}

@media (max-width: 760px) {
  .review-detail-page-head {
    flex-wrap: wrap;
  }

  .review-detail-page-head > .data-list-status {
    margin-left: auto;
  }

  .review-context {
    grid-template-columns: 1fr;
  }

  .review-context > div {
    min-height: 62px;
  }

  .review-compare-table {
    max-height: 360px;
    overflow: auto;
  }

  .review-compare-row,
  .review-compare-row.is-create {
    min-width: 650px;
  }

  .review-dialog-foot {
    flex-wrap: wrap;
  }

  .review-foot-hint {
    width: 100%;
    margin-right: 0;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    grid-template-columns: 1fr auto;
  }

  .lake-reference-footer-actions {
    flex-direction: column;
  }

  .lake-reference-footer-button {
    width: 100%;
  }

  .lake-reference-options.is-supply {
    grid-template-columns: 1fr;
  }
}
</style>
