<script setup lang="ts">
import { computed, reactive, ref, watch, type Component } from 'vue'
import { useRoute } from 'vue-router'
import {
  AddIcon,
  BookOpenIcon,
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
  SearchIcon,
  SystemLogIcon,
  UserIcon,
  UsergroupIcon,
} from 'tdesign-icons-vue-next'
import riverImageFallback from '@/assets/rivers/river-manas.jpg'
import satelliteImage from '@/assets/xinjiang-satellite.png'
import {
  BINGTUAN_CORPS,
  formatAdministrativeDivision,
  parseAdministrativeDivision,
  type AdministrativeDivision,
} from '@/utils/administrativeDivision'

type AdminModule =
  | 'users'
  | 'roles'
  | 'organizations'
  | 'dictionaries'
  | 'login-logs'
  | 'operation-logs'
  | 'menus'
  | 'rivers'
  | 'lakes'
  | 'reservoirs'

type CellKind = 'name' | 'mono' | 'status' | 'time' | 'plain'
type RowValue = string | number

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
  note: string
  image: string
}

interface LakeFormState {
  name: string
  code: string
  classification: string
  region: string
  grade: string
  centerLongitude: string
  centerLatitude: string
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
  note: string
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

const route = useRoute()

const moduleConfigs: Record<AdminModule, AdminModuleConfig> = {
  users: {
    title: '用户管理',
    singular: '用户',
    eyebrow: '系统管理 / 用户管理',
    description: '维护平台登录账号、所属机构、角色权限与账号状态。',
    icon: UserIcon,
    nameKey: 'name',
    codeKey: 'account',
    searchPlaceholder: '搜索姓名、账号、机构或角色...',
    filters: [
      { key: 'status', label: '账号状态', options: ['全部状态', '启用', '锁定', '停用'] },
    ],
    columns: [
      { key: 'name', label: '用户姓名', kind: 'name', minWidth: 150 },
      { key: 'account', label: '登录账号', kind: 'mono', minWidth: 130 },
      { key: 'organization', label: '所属机构', minWidth: 150 },
      { key: 'role', label: '角色', minWidth: 120 },
      { key: 'phone', label: '手机号', minWidth: 120 },
      { key: 'status', label: '状态', kind: 'status', minWidth: 88 },
      { key: 'lastLogin', label: '最近登录', kind: 'time', minWidth: 144 },
    ],
    stats: [
      { label: '用户总数', value: '28', note: '覆盖兵团、师、团三级', tone: 'teal' },
      { label: '启用账号', value: '25', note: '当前可正常登录', tone: 'green' },
      { label: '锁定账号', value: '2', note: '等待管理员解锁', tone: 'amber' },
      { label: '今日登录', value: '11', note: '较昨日增加 3 次', tone: 'blue' },
    ],
    rows: [
      { id: 'u-001', name: '陈志远', account: 'chenzhiyuan', organization: '兵团河长办', role: '超级管理员', phone: '138****0001', status: '启用', lastLogin: '2026-12-09 16:38' },
      { id: 'u-002', name: '李建军', account: 'lijianjun', organization: '第一师河长办', role: '业务管理员', phone: '139****2618', status: '启用', lastLogin: '2026-12-09 15:22' },
      { id: 'u-003', name: '王海涛', account: 'wanghaitao', organization: '第二师河长办', role: '数据维护员', phone: '136****7805', status: '启用', lastLogin: '2026-12-09 14:16' },
      { id: 'u-004', name: '张晓明', account: 'zhangxiaoming', organization: '第六师河长办', role: '数据维护员', phone: '135****4921', status: '锁定', lastLogin: '2026-12-08 18:03' },
      { id: 'u-005', name: '周立强', account: 'zhouliqiang', organization: '第八师河长办', role: '业务管理员', phone: '137****6537', status: '启用', lastLogin: '2026-12-08 17:42' },
      { id: 'u-006', name: '赵刚', account: 'zhaogang', organization: '第二师22团', role: '基层填报员', phone: '158****3209', status: '停用', lastLogin: '2026-11-26 09:31' },
      { id: 'u-007', name: '马晓燕', account: 'maxiaoyan', organization: '第十师河长办', role: '数据维护员', phone: '186****1076', status: '启用', lastLogin: '2026-12-09 11:05' },
    ],
  },
  roles: {
    title: '角色管理',
    singular: '角色',
    eyebrow: '系统管理 / 角色管理',
    description: '配置管理角色、数据范围及菜单功能权限。',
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
      { id: 'r-001', roleName: '超级管理员', roleCode: 'SUPER_ADMIN', dataScope: '全部数据', userCount: 1, permissionCount: 48, status: '启用', updateTime: '2026-12-08 10:20' },
      { id: 'r-002', roleName: '业务管理员', roleCode: 'BUSINESS_ADMIN', dataScope: '本师及下属团连', userCount: 6, permissionCount: 36, status: '启用', updateTime: '2026-12-06 16:45' },
      { id: 'r-003', roleName: '数据维护员', roleCode: 'DATA_EDITOR', dataScope: '授权行政区划', userCount: 12, permissionCount: 24, status: '启用', updateTime: '2026-12-05 09:12' },
      { id: 'r-004', roleName: '基层填报员', roleCode: 'BASE_REPORTER', dataScope: '本人所属团连', userCount: 8, permissionCount: 13, status: '启用', updateTime: '2026-12-03 15:36' },
      { id: 'r-005', roleName: '只读审计员', roleCode: 'READONLY_AUDITOR', dataScope: '全部数据', userCount: 2, permissionCount: 9, status: '启用', updateTime: '2026-11-29 11:08' },
      { id: 'r-006', roleName: '临时协作员', roleCode: 'TEMP_COOPERATOR', dataScope: '指定河湖', userCount: 0, permissionCount: 5, status: '停用', updateTime: '2026-11-21 14:50' },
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
      { label: '菜单节点', value: '31', note: '目录、菜单、按钮合计', tone: 'teal' },
      { label: '一级目录', value: '3', note: '系统、基础、采砂', tone: 'blue' },
      { label: '页面菜单', value: '12', note: '当前可访问业务页面', tone: 'green' },
      { label: '禁用节点', value: '2', note: '预留功能暂不展示', tone: 'amber' },
    ],
    rows: [
      { id: 'm-001', menuName: '系统管理', type: '目录', path: '/admin/system', permission: 'system', sort: 1, status: '启用', updateTime: '2026-12-08 10:20' },
      { id: 'm-002', menuName: '用户管理', type: '菜单', path: '/admin/system/users', permission: 'system:user:list', sort: 1, status: '启用', updateTime: '2026-12-08 10:22' },
      { id: 'm-003', menuName: '角色管理', type: '菜单', path: '/admin/system/roles', permission: 'system:role:list', sort: 2, status: '启用', updateTime: '2026-12-08 10:24' },
      { id: 'm-004', menuName: '日志管理', type: '目录', path: '/admin/system/logs', permission: 'system:log', sort: 5, status: '启用', updateTime: '2026-12-08 10:30' },
      { id: 'm-005', menuName: '登录日志', type: '菜单', path: '/admin/system/login-logs', permission: 'system:login-log:list', sort: 5, status: '启用', updateTime: '2026-12-08 10:32' },
      { id: 'm-006', menuName: '采砂管理', type: '菜单', path: '/admin/sand-mining', permission: 'sand:mining', sort: 3, status: '启用', updateTime: '2026-12-09 09:18' },
    ],
  },
  rivers: {
    title: '河流管理',
    singular: '河流',
    eyebrow: '基础信息 / 河流管理',
    description: '维护河流档案、河流编码、管理级别、河段与河长信息。',
    icon: MapIcon,
    nameKey: 'name',
    codeKey: 'code',
    searchPlaceholder: '搜索河流、河段名称、编码、河长或行政区划...',
    listSummary: '河流 35 条 · 河段 996 段',
    filters: [
      { key: 'level', label: '管理级别', options: ['全部级别', '兵团级', '师级', '团级', '连级'] },
    ],
    columns: [
      { key: 'name', label: '河流名称', kind: 'name', minWidth: 150 },
      { key: 'code', label: '河流编码', kind: 'mono', minWidth: 150 },
      { key: 'sectionName', label: '河段名称', minWidth: 180 },
      { key: 'sectionCode', label: '河段编码', kind: 'mono', minWidth: 150 },
      { key: 'length', label: '河段长度', minWidth: 105 },
      { key: 'chief', label: '河流（段）长', minWidth: 120 },
      { key: 'division', label: '行政区划', minWidth: 170 },
      { key: 'level', label: '管理级别', kind: 'status', minWidth: 100 },
    ],
    stats: [
      { label: '河流总数', value: '35', note: '共划分 996 段河段', tone: 'teal' },
      { label: '兵团级河流', value: '0', note: '按河段责任体系管理', tone: 'blue' },
      { label: '师级河段', value: '51', note: '覆盖 4 条重点河流', tone: 'green' },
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
    title: '湖泊管理',
    singular: '湖泊',
    eyebrow: '基础信息 / 湖泊管理',
    description: '维护湖泊、湖片、面积、最高管理级别和湖长责任信息。',
    icon: EarthIcon,
    nameKey: 'name',
    codeKey: 'code',
    searchPlaceholder: '搜索湖泊名称、湖片、编码或湖长...',
    listSummary: '湖泊 5 个 · 湖片 6 个',
    filters: [
      { key: 'level', label: '管理级别', options: ['全部级别', '兵团级', '师级', '团级', '连级'] },
    ],
    columns: [
      { key: 'name', label: '湖泊名称', kind: 'name', minWidth: 150 },
      { key: 'code', label: '湖泊编号', kind: 'mono', minWidth: 145 },
      { key: 'sectionName', label: '湖片名称', minWidth: 180 },
      { key: 'area', label: '湖泊面积', minWidth: 110 },
      { key: 'chief', label: '湖长', minWidth: 100 },
      { key: 'division', label: '行政区划', minWidth: 170 },
      { key: 'level', label: '最高管理级别', kind: 'status', minWidth: 110 },
    ],
    stats: [
      { label: '湖泊总数', value: '5', note: '共划分 6 个湖片', tone: 'teal' },
      { label: '湖泊面积', value: '2,821 km²', note: '当前名录面积合计', tone: 'blue' },
      { label: '已落实湖长', value: '5', note: '责任体系覆盖率 100%', tone: 'green' },
      { label: '待补充湖片', value: '1', note: '湖片边界信息待复核', tone: 'amber' },
    ],
    rows: [
      { id: 'lk-001', name: '博斯腾湖', code: 'BT-LK-659101', sectionName: '博斯腾湖主湖片', area: '988 km²', chief: '陈志远', division: '第二师 / 27团 / 1连', level: '兵团级' },
      { id: 'lk-002', name: '乌伦古湖', code: 'BT-LK-659102', sectionName: '乌伦古湖主湖片', area: '827 km²', chief: '李建军', division: '第十师 / 188团 / 1连', level: '师级' },
      { id: 'lk-003', name: '台特玛湖', code: 'BT-LK-659103', sectionName: '台特玛湖主湖片', area: '320 km²', chief: '王海涛', division: '第二师 / 36团 / 2连', level: '师级' },
      { id: 'lk-004', name: '艾比湖', code: 'BT-LK-659104', sectionName: '艾比湖主湖片', area: '650 km²', chief: '张晓明', division: '第五师 / 90团 / 1连', level: '兵团级' },
      { id: 'lk-005', name: '青格达湖', code: 'BT-LK-659105', sectionName: '青格达湖主湖片', area: '36 km²', chief: '周立强', division: '第六师 / 101团 / 1连', level: '师级' },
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
    searchPlaceholder: '搜索水库名称、登记号、类型或行政区划...',
    listSummary: '水库 160 座',
    filters: [
      { key: 'topography', label: '水库类型', options: ['全部类型', '山区', '平原'] },
    ],
    columns: [
      { key: 'name', label: '水库名称', kind: 'name', minWidth: 160 },
      { key: 'registrationNo', label: '注册登记号', kind: 'mono', minWidth: 170 },
      { key: 'topography', label: '水库类型', minWidth: 90 },
      { key: 'capacity', label: '水库库容', minWidth: 120 },
      { key: 'division', label: '行政区划', minWidth: 170 },
      { key: 'floodControl', label: '防洪任务', minWidth: 90 },
      { key: 'level', label: '管理级别', kind: 'status', minWidth: 100 },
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
}

const moduleKey = computed<AdminModule>(() => {
  const value = route.meta.module
  return typeof value === 'string' && value in moduleConfigs ? (value as AdminModule) : 'users'
})
const config = computed(() => moduleConfigs[moduleKey.value])
const rows = reactive<Record<AdminModule, AdminTableRow[]>>(
  Object.fromEntries(
    Object.entries(moduleConfigs).map(([key, value]) => [
      key,
      value.rows.map((row) => ({ ...row })),
    ]),
  ) as Record<AdminModule, AdminTableRow[]>,
)

const searchText = ref('')
const activeFilters = reactive<Record<string, string>>({})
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
const createDefaultRiverForm = (): RiverFormState => ({
  name: '',
  code: '',
  sectionName: '',
  sectionCode: '',
  classification: '兵团级',
  region: '兵团 / 第八师 / 143团 / 3连',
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
  note: '',
  image: riverImageFallback,
})
const riverForm = reactive<RiverFormState>(createDefaultRiverForm())
const riverStep = ref<1 | 2>(1)
const riverPoints = ref<RiverPlotPoint[]>([])
const riverPlotStore = reactive<Record<string, RiverPlotPoint[]>>({})
const riverImageFileName = ref('')

const createDefaultLakeForm = (): LakeFormState => ({
  name: '',
  code: '',
  classification: '兵团级',
  region: '第二师 / 27团 / 1连',
  grade: '大型',
  centerLongitude: '84.1024',
  centerLatitude: '41.8635',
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
  note: '',
  images: [riverImageFallback],
})
const lakeForm = reactive<LakeFormState>(createDefaultLakeForm())
const lakeStep = ref<1 | 2>(1)
const lakePoints = ref<RiverPlotPoint[]>([])
const lakePlotStore = reactive<Record<string, RiverPlotPoint[]>>({})
const lakeImageStore = reactive<Record<string, string[]>>({})
const lakeRiverEntries = ref<LakeRiverEntry[]>([])
const lakeRiverStore = reactive<Record<string, LakeRiverEntry[]>>({})

const personnelOpen = ref(false)
const personnelRiver = ref<AdminTableRow | null>(null)
const personnelSearch = ref('')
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
const publicSignRegionRecords = computed(() =>
  [
    ...rows.rivers.map((row) => String(row.division ?? '')),
    ...rows.lakes.map((row) => String(row.division ?? '')),
    ...rows.reservoirs.map((row) => String(row.division ?? '')),
  ].map(parseAdministrativeDivision),
)
const publicSignDivisionOptions = computed(() =>
  uniqueAdministrativeValues(publicSignRegionRecords.value.map((item) => item.division)),
)
const publicSignRegimentOptions = computed(() =>
  uniqueAdministrativeValues(
    publicSignRegionRecords.value
      .filter((item) => item.division === publicSignDivision.division)
      .map((item) => item.regiment),
  ),
)
const publicSignCompanyOptions = computed(() =>
  uniqueAdministrativeValues(
    publicSignRegionRecords.value
      .filter(
        (item) =>
          item.division === publicSignDivision.division &&
          item.regiment === publicSignDivision.regiment,
      )
      .map((item) => item.company),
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
  if (row.id !== 'lk-001') return [createLakeRiverEntry()]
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
const filteredRows = computed(() => {
  const keyword = searchText.value.trim().toLowerCase()
  return currentRows.value.filter((row) => {
    const matchesKeyword =
      !keyword ||
      Object.values(row).some((value) => String(value).toLowerCase().includes(keyword))
    const matchesFilters = (config.value.filters ?? []).every((filter) => {
      const selected = activeFilters[filter.key]
      return !selected || selected === filter.options[0] || String(row[filter.key]) === selected
    })
    return matchesKeyword && matchesFilters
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
const isRiverEditor = computed(() => moduleKey.value === 'rivers')
const isLakeEditor = computed(() => moduleKey.value === 'lakes')
const isStructuredEditor = computed(() => isRiverEditor.value || isLakeEditor.value)
const currentEditorStep = computed(() =>
  isRiverEditor.value ? riverStep.value : lakeStep.value,
)
const riverPolylinePoints = computed(() =>
  riverPoints.value.map((point) => `${point.x},${point.y}`).join(' '),
)
const lakePolylinePoints = computed(() =>
  lakePoints.value.map((point) => `${point.x},${point.y}`).join(' '),
)
const personnelFilteredUsers = computed(() => {
  const keyword = personnelSearch.value.trim().toLowerCase()
  if (!keyword) return rows.users
  return rows.users.filter((user) =>
    ['name', 'account', 'organization', 'role', 'phone'].some((key) =>
      String(user[key] ?? '').toLowerCase().includes(keyword),
    ),
  )
})
const selectedChiefUsers = computed(() =>
  rows.users.filter((user) => selectedChiefIds.value.includes(String(user.id))),
)
const selectedPatrolUsers = computed(() =>
  rows.users.filter((user) => selectedPatrolIds.value.includes(String(user.id))),
)
const isPersonnelSelected = (userId: string) =>
  selectedChiefIds.value.includes(userId) || selectedPatrolIds.value.includes(userId)
const personnelAvailableUsers = computed(() =>
  personnelFilteredUsers.value.filter((user) => !isPersonnelSelected(String(user.id))),
)
const selectedPersonnelCount = computed(
  () => selectedChiefIds.value.length + selectedPatrolIds.value.length,
)

const resetFilters = () => {
  searchText.value = ''
  Object.keys(activeFilters).forEach((key) => delete activeFilters[key])
  for (const filter of config.value.filters ?? []) {
    activeFilters[filter.key] = filter.options[0]
  }
  currentPage.value = 1
}

const showToast = (text: string) => {
  toastText.value = text
  window.setTimeout(() => {
    toastText.value = ''
  }, 2400)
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

const resetRiverForm = (row?: AdminTableRow) => {
  Object.assign(riverForm, createDefaultRiverForm())
  riverImageFileName.value = ''
  riverStep.value = 1

  if (!row) {
    riverPoints.value = []
    return
  }

  riverForm.name = String(row.name ?? '')
  riverForm.code = String(row.code ?? '')
  riverForm.sectionName = String(row.sectionName ?? '')
  riverForm.sectionCode = String(row.sectionCode ?? '')
  riverForm.classification = String(row.level ?? '兵团级')
  riverForm.region = String(row.division ?? '')
  riverForm.length = String(row.length ?? '').replace(/\s*km$/i, '')
  riverForm.contact = String(row.chief ?? '')
  riverForm.waterSystem =
    row.name === '塔里木河干流'
      ? '塔里木河水系'
      : row.name === '孔雀河'
        ? '孔雀河水系'
        : row.name === '乌伦古河'
          ? '乌伦古河水系'
          : '玛纳斯河水系'
  riverForm.start = riverForm.sectionName.replace(/（.*?）/g, '') + '上游控制断面'
  riverForm.end = riverForm.sectionName.replace(/（.*?）/g, '') + '下游控制断面'
  riverForm.currentStatus = `${riverForm.sectionName}承担灌区输水、生态补水和岸线保护等功能。`
  riverForm.basinArea = row.id === 'rv-001' ? '5156' : '—'

  const storedPoints = riverPlotStore[row.id]
  riverPoints.value = storedPoints
    ? storedPoints.map((point) => ({ ...point }))
    : createSeedRiverPoints(row.id)
}

const resetLakeForm = (row?: AdminTableRow) => {
  Object.assign(lakeForm, createDefaultLakeForm())
  lakeStep.value = 1

  if (!row) {
    lakePoints.value = []
    lakeRiverEntries.value = [createLakeRiverEntry()]
    return
  }

  Object.assign(lakeForm, lakeMetricSeeds[row.id] ?? {})
  lakeForm.name = String(row.name ?? '')
  lakeForm.code = String(row.code ?? '')
  lakeForm.classification = String(row.level ?? '兵团级')
  lakeForm.region = String(row.division ?? '')
  lakeForm.waterArea = String(row.area ?? '').replace(/\s*km²$/i, '')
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

  const storedEntries = lakeRiverStore[row.id]
  lakeRiverEntries.value = storedEntries
    ? storedEntries.map((entry) => ({ ...entry }))
    : createSeedLakeRiverEntries(row)
}

const openCreate = () => {
  modalMode.value = 'create'
  editingId.value = ''
  form.name = ''
  form.code = ''
  form.status = '启用'
  form.note = ''
  if (isRiverEditor.value) resetRiverForm()
  if (isLakeEditor.value) resetLakeForm()
  modalOpen.value = true
}

const openRow = (row: AdminTableRow, mode: 'edit' | 'view') => {
  modalMode.value = mode
  editingId.value = row.id
  if (isRiverEditor.value) {
    resetRiverForm(row)
  } else if (isLakeEditor.value) {
    resetLakeForm(row)
  } else {
    form.name = String(row[config.value.nameKey] ?? '')
    form.code = String(row[config.value.codeKey] ?? '')
    form.status = String(row.status ?? '启用')
    form.note = ''
  }
  modalOpen.value = true
}

const personnelBindingFor = (rowId: string): PersonnelBinding =>
  personnelBindings[rowId] ?? { chiefs: [], patrols: [] }

const openPersonnel = (row: AdminTableRow) => {
  personnelRiver.value = row
  personnelSearch.value = ''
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
  const firstChief = rows.users.find((user) => user.id === selectedChiefIds.value[0])
  row.chief = firstChief ? String(firstChief.name) : '待落实'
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

const handlePublicSignDivisionChange = () => {
  publicSignDivision.regiment = ''
  publicSignDivision.company = ''
  syncPublicSignRegion()
}

const handlePublicSignRegimentChange = () => {
  publicSignDivision.company = ''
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
      name: `${row.sectionName}河湖长公示牌`,
      region: String(row.division ?? ''),
      contact: String(row.chief ?? ''),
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
    showToast('请填写河流名称和河流编码')
    return false
  }
  return true
}

const goToRiverStep = (step: 1 | 2) => {
  if (step === 2 && !validateRiverBasics()) return
  riverStep.value = step
}

const addRiverPoint = (event: MouseEvent) => {
  if (isReadonly.value) return
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const x = Number((((event.clientX - rect.left) / rect.width) * 100).toFixed(2))
  const y = Number((((event.clientY - rect.top) / rect.height) * 100).toFixed(2))
  if (x < 1 || x > 99 || y < 1 || y > 99) return
  riverPoints.value.push({
    id: `point-${Date.now()}-${riverPoints.value.length + 1}`,
    x,
    y,
    ...riverPointCoordinates(x, y),
  })
}

const addRiverPointManually = () => {
  const offset = riverPoints.value.length % 6
  const x = 47 + (offset % 3) * 3
  const y = 45 + Math.floor(offset / 3) * 4
  riverPoints.value.push({
    id: `point-${Date.now()}-${riverPoints.value.length + 1}`,
    x,
    y,
    ...riverPointCoordinates(x, y),
  })
}

const removeRiverPoint = (pointId: string) => {
  riverPoints.value = riverPoints.value.filter((point) => point.id !== pointId)
}

const undoRiverPoint = () => {
  riverPoints.value = riverPoints.value.slice(0, -1)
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

const saveRiverForm = () => {
  if (!validateRiverBasics()) return
  if (riverPoints.value.length < 2) {
    showToast('请至少标记 2 个河段坐标点')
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
  if (modalMode.value === 'create') {
    const rowId = `rivers-${Date.now()}`
    const nextRow: AdminTableRow = {
      id: rowId,
      name: riverForm.name.trim(),
      code: riverForm.code.trim(),
      sectionName: riverForm.sectionName,
      sectionCode: riverForm.sectionCode,
      length: `${riverForm.length || '0'} km`,
      chief: riverForm.contact || '待落实',
      division: riverForm.region || '待完善',
      level: riverForm.classification,
    }
    rows.rivers.unshift(nextRow)
    riverPlotStore[rowId] = nextPointSnapshot
    currentPage.value = 1
    showToast('河段已新增')
  } else {
    const target = currentRows.value.find((row) => row.id === editingId.value)
    if (target) {
      target.name = riverForm.name.trim()
      target.code = riverForm.code.trim()
      target.sectionName = riverForm.sectionName
      target.sectionCode = riverForm.sectionCode
      target.length = `${riverForm.length || '0'} km`
      target.chief = riverForm.contact || '待落实'
      target.division = riverForm.region || '待完善'
      target.level = riverForm.classification
      riverPlotStore[target.id] = nextPointSnapshot
      showToast('河段档案已保存')
    }
  }
  modalOpen.value = false
}

const validateLakeBasics = () => {
  if (!lakeForm.name.trim() || !lakeForm.code.trim()) {
    showToast('请填写湖泊名称和湖泊编码')
    return false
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
  if (!validateLakeBasics() || !validateLakeMap()) return
  const nextPointSnapshot = lakePoints.value.map((point) => ({
    ...point,
    longitude: Number(point.longitude),
    latitude: Number(point.latitude),
  }))
  const nextEntries = lakeRiverEntries.value.map((entry) => ({ ...entry }))

  if (modalMode.value === 'create') {
    const rowId = `lakes-${Date.now()}`
    const nextRow: AdminTableRow = {
      id: rowId,
      name: lakeForm.name.trim(),
      code: lakeForm.code.trim(),
      sectionName: `${lakeForm.name.trim()}主湖片`,
      area: `${lakeForm.waterArea || '0'} km²`,
      chief: '待落实',
      division: lakeForm.region || '待完善',
      level: lakeForm.classification,
    }
    rows.lakes.unshift(nextRow)
    lakePlotStore[rowId] = nextPointSnapshot
    lakeImageStore[rowId] = [...lakeForm.images]
    lakeRiverStore[rowId] = nextEntries
    currentPage.value = 1
    showToast('湖泊档案已新增')
  } else {
    const target = currentRows.value.find((row) => row.id === editingId.value)
    if (target) {
      target.name = lakeForm.name.trim()
      target.code = lakeForm.code.trim()
      target.area = `${lakeForm.waterArea || '0'} km²`
      target.division = lakeForm.region || '待完善'
      target.level = lakeForm.classification
      lakePlotStore[target.id] = nextPointSnapshot
      lakeImageStore[target.id] = [...lakeForm.images]
      lakeRiverStore[target.id] = nextEntries
      showToast('湖泊档案已保存')
    }
  }
  modalOpen.value = false
}

const saveForm = () => {
  if (isReadonly.value) {
    modalOpen.value = false
    return
  }
  if (isRiverEditor.value) {
    if (riverStep.value === 1) {
      goToRiverStep(2)
      return
    }
    saveRiverForm()
    return
  }
  if (isLakeEditor.value) {
    if (lakeStep.value === 1) {
      goToLakeStep(2)
      return
    }
    saveLakeForm()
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
  if (['启用', '正常', '成功', '在线'].includes(text)) return 'success'
  if (['锁定', '待复核', '待完善'].includes(text)) return 'warning'
  if (['停用', '失败', '已注销'].includes(text)) return 'danger'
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
watch(
  () => config.value.filters,
  () => {
    currentPage.value = 1
  },
)
</script>

<template>
  <section class="admin-page">
    <div v-if="!config.listSummary" class="stats-grid">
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

    <div class="data-list-card">
      <div class="data-list-toolbar">
        <div v-if="config.listSummary" class="data-list-summary">
          {{ config.listSummary }}
        </div>
        <div v-else class="data-list-title">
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
            <select v-model="activeFilters[filter.key]" :aria-label="filter.label">
              <option v-for="option in filter.options" :key="option" :value="option">
                {{ option }}
              </option>
            </select>
          </label>
          <button type="button" class="data-list-reset" title="重置筛选" @click="resetFilters">
            <RefreshIcon />
          </button>
          <button type="button" class="secondary-action" @click="exportRows">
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
        <table class="data-list-table" :class="{ 'river-list-table': isRiverEditor }">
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
              <th class="data-list-action-column" :class="{ 'river-action-column': isRiverEditor }">操作</th>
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
              <td class="data-list-action-column" :class="{ 'river-action-column': isRiverEditor }">
                <div class="data-list-row-actions" :class="{ 'river-row-actions': isRiverEditor }">
                  <button
                    type="button"
                    class="data-list-row-action"
                    :title="config.editable === false ? '查看详情' : '编辑'"
                    @click="openRow(row, config.editable === false ? 'view' : 'edit')"
                  >
                    {{ config.editable === false ? '查看' : '编辑' }}
                  </button>
                  <button
                    v-if="isRiverEditor"
                    type="button"
                    class="data-list-row-action is-utility"
                    title="绑定河湖长和巡河人员"
                    @click="openPersonnel(row)"
                  >
                    管理人员
                  </button>
                  <button
                    v-if="isRiverEditor"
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

    <div v-if="modalOpen" class="dialog-backdrop" @click.self="modalOpen = false">
      <form
        class="admin-dialog app-dialog"
        :class="{ 'river-editor-dialog': isStructuredEditor }"
        @submit.prevent="saveForm"
      >
        <header class="dialog-head">
          <div>
            <span v-if="!isStructuredEditor">{{ config.eyebrow }}</span>
            <h2>{{ modalTitle }}</h2>
          </div>
          <button type="button" aria-label="关闭" @click="modalOpen = false">
            <CloseIcon />
          </button>
        </header>

        <nav v-if="isStructuredEditor" class="river-steps" aria-label="档案编辑步骤">
          <button
            type="button"
            :class="{ 'is-active': currentEditorStep === 1, 'is-complete': currentEditorStep === 2 }"
            @click="isRiverEditor ? goToRiverStep(1) : goToLakeStep(1)"
          >
            <span>1</span>
            <div>
              <strong>基本信息</strong>
              <small>{{ isRiverEditor ? '河段档案与责任信息' : '湖泊档案与生态信息' }}</small>
            </div>
          </button>
          <i></i>
          <button
            type="button"
            :class="{ 'is-active': currentEditorStep === 2 }"
            @click="isRiverEditor ? goToRiverStep(2) : goToLakeStep(2)"
          >
            <span>2</span>
            <div>
              <strong>位置标绘</strong>
              <small>{{ isRiverEditor ? '地图标记河段坐标点' : '地图标绘湖泊中心与边界' }}</small>
            </div>
          </button>
        </nav>

        <template v-if="isRiverEditor">
          <div class="river-editor-body">
            <section v-show="riverStep === 1" class="river-basic-step">
              <div class="river-form-section-head">
                <div>
                  <strong>河段基础档案</strong>
                  <small>编码与归属信息用于河段唯一标识和业务联动</small>
                </div>
                <span>必填项已标记</span>
              </div>

              <div class="river-form-grid">
                <label class="river-field">
                  <span>河流名称 <b>*</b></span>
                  <input
                    v-model="riverForm.name"
                    :disabled="isReadonly || modalMode === 'edit'"
                    placeholder="请输入河流名称"
                  />
                </label>
                <label class="river-field">
                  <span>河流编码 <b>*</b></span>
                  <input
                    v-model="riverForm.code"
                    :disabled="isReadonly || modalMode === 'edit'"
                    placeholder="请输入河流编码"
                  />
                </label>
                <label class="river-field">
                  <span>河段名称</span>
                  <input
                    v-model="riverForm.sectionName"
                    disabled
                    placeholder="保存后自动关联河段名称"
                  />
                </label>
                <label class="river-field">
                  <span>河段编码</span>
                  <input
                    v-model="riverForm.sectionCode"
                    disabled
                    placeholder="保存后自动关联河段编码"
                  />
                </label>

                <label class="river-field">
                  <span>河流分类 <b>*</b></span>
                  <select
                    v-model="riverForm.classification"
                    :disabled="isReadonly || modalMode === 'edit'"
                  >
                    <option>兵团级</option>
                    <option>师级</option>
                    <option>团级</option>
                    <option>连级</option>
                  </select>
                </label>
                <label class="river-field">
                  <span>行政区划 <b>*</b></span>
                  <input
                    v-model="riverForm.region"
                    :disabled="isReadonly || modalMode === 'edit'"
                    placeholder="兵团 / 师 / 团 / 连"
                  />
                </label>
                <label class="river-field">
                  <span>河流 / 河段 <b>*</b></span>
                  <select
                    v-model="riverForm.type"
                    :disabled="isReadonly || modalMode === 'edit'"
                  >
                    <option>河流</option>
                    <option>河段</option>
                  </select>
                </label>
                <label class="river-field">
                  <span>所在水系</span>
                  <input v-model="riverForm.waterSystem" :disabled="isReadonly" placeholder="请输入所在水系" />
                </label>

                <label class="river-field">
                  <span>河流长度（km）</span>
                  <input v-model="riverForm.length" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                </label>
                <label class="river-field">
                  <span>起点</span>
                  <input v-model="riverForm.start" :disabled="isReadonly" placeholder="请输入起点" />
                </label>
                <label class="river-field">
                  <span>终点</span>
                  <input v-model="riverForm.end" :disabled="isReadonly" placeholder="请输入终点" />
                </label>
                <label class="river-field">
                  <span>河流跨市县</span>
                  <select v-model="riverForm.crossCounty" :disabled="isReadonly">
                    <option>不跨界</option>
                    <option>跨市</option>
                    <option>跨县</option>
                  </select>
                </label>

                <label class="river-field">
                  <span>河段跨界类型</span>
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
                <label class="river-field">
                  <span>联系人</span>
                  <input v-model="riverForm.contact" :disabled="isReadonly" placeholder="请输入联系人" />
                </label>
                <label class="river-field">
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
                <label class="river-field">
                  <span>流域面积（km²）</span>
                  <input v-model="riverForm.basinArea" :disabled="isReadonly" inputmode="decimal" placeholder="0.0" />
                </label>

                <label class="river-field">
                  <span>多年平均径流量（m³）</span>
                  <input v-model="riverForm.annualRunoff" :disabled="isReadonly" placeholder="请输入平均径流量" />
                </label>
                <label class="river-field">
                  <span>多年平均枯水期流量（m³/s）</span>
                  <input v-model="riverForm.drySeasonRunoff" :disabled="isReadonly" placeholder="请输入枯水期流量" />
                </label>
                <label class="river-field">
                  <span>左岸支流数量（条）</span>
                  <input v-model="riverForm.leftTributaries" :disabled="isReadonly" inputmode="numeric" placeholder="0" />
                </label>
                <label class="river-field">
                  <span>右岸支流数量（条）</span>
                  <input v-model="riverForm.rightTributaries" :disabled="isReadonly" inputmode="numeric" placeholder="0" />
                </label>

                <label class="river-field river-field-wide">
                  <span>治理目标</span>
                  <textarea
                    v-model="riverForm.treatmentTarget"
                    :disabled="isReadonly"
                    rows="2"
                    placeholder="请输入治理目标"
                  ></textarea>
                </label>
                <label class="river-field river-field-wide">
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
                    placeholder="选填，记录河段维护说明"
                  ></textarea>
                </label>
                <div class="river-field river-field-wide-2">
                  <span>河流图片</span>
                  <div class="river-image-editor">
                    <img :src="riverForm.image || riverImageFallback" alt="河流图片预览" />
                    <div>
                      <strong>{{ riverImageFileName || '当前河流档案图片' }}</strong>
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
            </section>

            <section v-show="riverStep === 2" class="river-map-step">
              <div
                class="river-map-canvas"
                :class="{ 'is-readonly': isReadonly }"
                @click="addRiverPoint"
              >
                <img :src="satelliteImage" alt="河段位置标绘卫星底图" />
                <div class="river-map-grid"></div>
                <svg class="river-map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <polyline
                    v-if="riverPoints.length > 1"
                    :points="riverPolylinePoints"
                    fill="none"
                    vector-effect="non-scaling-stroke"
                  />
                </svg>
                <button
                  v-for="(point, index) in riverPoints"
                  :key="point.id"
                  type="button"
                  class="river-map-point"
                  :style="{ left: `${point.x}%`, top: `${point.y}%` }"
                  :title="`E ${formatCoordinate(point.longitude)}° / N ${formatCoordinate(point.latitude)}°`"
                  :aria-label="`删除第 ${index + 1} 个坐标点`"
                  @click.stop="removeRiverPoint(point.id)"
                ></button>
                <div class="river-map-tools" @click.stop>
                  <button type="button" title="撤销上一个坐标点" :disabled="!riverPoints.length" @click="undoRiverPoint">
                    <RollbackIcon />
                  </button>
                  <button type="button" title="清空坐标点" :disabled="!riverPoints.length" @click="clearRiverPoints">
                    <DeleteIcon />
                  </button>
                </div>
                <div class="river-map-tip">
                  <LocationIcon />
                  点击底图添加坐标点
                </div>
                <div class="river-map-status">CGCS2000 · 新疆生产建设兵团</div>
              </div>

              <aside class="river-point-panel">
                <header>
                  <div>
                    <span>河段坐标点</span>
                    <small>沿河段走向依次标记</small>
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
                  <span>暂无河段坐标点</span>
                </div>
                <footer>
                  <button type="button" :disabled="!riverPoints.length" @click="undoRiverPoint">
                    <RollbackIcon />
                    撤销
                  </button>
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
          <div class="river-editor-body">
            <section v-show="lakeStep === 1" class="river-basic-step lake-basic-step">
              <div class="river-form-section-head">
                <div>
                  <strong>湖泊基础档案</strong>
                  <small>维护湖泊属性、水文数据、生态信息和主要出入湖河流</small>
                </div>
                <span>必填项已标记</span>
              </div>

              <div class="river-form-grid">
                <label class="river-field">
                  <span>湖泊名称 <b>*</b></span>
                  <input
                    v-model="lakeForm.name"
                    :disabled="isReadonly || modalMode === 'edit'"
                    placeholder="请输入湖泊名称"
                  />
                </label>
                <label class="river-field">
                  <span>湖泊编码 <b>*</b></span>
                  <input
                    v-model="lakeForm.code"
                    :disabled="isReadonly || modalMode === 'edit'"
                    placeholder="请输入湖泊编码"
                  />
                </label>
                <label class="river-field">
                  <span>湖泊分类 <b>*</b></span>
                  <select
                    v-model="lakeForm.classification"
                    :disabled="isReadonly || modalMode === 'edit'"
                  >
                    <option>兵团级</option>
                    <option>师级</option>
                    <option>团级</option>
                    <option>连级</option>
                  </select>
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
                    <option>中型</option>
                    <option>小型</option>
                    <option>其他</option>
                  </select>
                </label>
                <label class="river-field">
                  <span>所在水系</span>
                  <input v-model="lakeForm.waterSystem" :disabled="isReadonly" placeholder="请输入所在水系" />
                </label>
                <div class="river-field river-field-wide">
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
                  <span>湖泊面积（km²）</span>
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
                  <span>湖泊容积（万 m³）</span>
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
                    placeholder="选填，记录湖泊档案维护说明"
                  ></textarea>
                </label>
                <div class="river-field river-field-wide-2">
                  <span>湖泊图片</span>
                  <div class="lake-image-editor">
                    <div class="lake-image-grid">
                      <figure v-for="(image, index) in lakeForm.images" :key="`${image.slice(0, 24)}-${index}`">
                        <img :src="image" alt="湖泊图片预览" />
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
                    <small>维护与湖泊存在水力联系的入湖、出湖河流</small>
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
            </section>

            <section v-show="lakeStep === 2" class="river-map-step">
              <div
                class="river-map-canvas"
                :class="{ 'is-readonly': isReadonly }"
                @click="addLakePoint"
              >
                <img :src="satelliteImage" alt="湖泊位置标绘卫星底图" />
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
                  点击底图添加湖泊边界点
                </div>
                <div class="river-map-status">CGCS2000 · 新疆生产建设兵团</div>
              </div>

              <aside class="river-point-panel">
                <header>
                  <div>
                    <span>湖泊边界坐标点</span>
                    <small>至少标记 3 个点形成湖泊范围</small>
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
                  <span>暂无湖泊边界坐标点</span>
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

        <footer class="dialog-foot">
          <button type="button" class="secondary-action" @click="modalOpen = false">
            {{ isReadonly ? '关闭' : '取消' }}
          </button>
          <button
            v-if="isStructuredEditor && currentEditorStep === 2"
            type="button"
            class="secondary-action river-back-action"
            @click="isRiverEditor ? goToRiverStep(1) : goToLakeStep(1)"
          >
            <ChevronLeftIcon />
            上一步
          </button>
          <button v-if="!isReadonly" type="submit" class="primary-action">
            {{ isStructuredEditor && currentEditorStep === 1 ? '下一步' : '保存' }}
            <ChevronRightIcon v-if="isStructuredEditor && currentEditorStep === 1" />
          </button>
        </footer>
      </form>
    </div>

    <div v-if="personnelOpen" class="dialog-backdrop" @click.self="personnelOpen = false">
      <form class="admin-dialog personnel-dialog app-dialog" @submit.prevent="savePersonnelBinding">
        <header class="dialog-head">
          <div>
            <h2>管理人员</h2>
          </div>
          <button type="button" aria-label="关闭" @click="personnelOpen = false">
            <CloseIcon />
          </button>
        </header>

        <div class="personnel-river-context">
          <div>
            <strong>{{ personnelRiver?.sectionName }}</strong>
            <small>{{ personnelRiver?.name }} · {{ personnelRiver?.sectionCode }}</small>
          </div>
          <span>{{ personnelRiver?.division }}</span>
        </div>

        <div class="personnel-body">
          <section class="personnel-bound-panel" aria-label="已绑定人员">
            <header class="personnel-panel-head">
              <div>
                <strong>已绑定人员</strong>
                <small>解除后将从当前河段责任人中移除，保存后生效</small>
              </div>
              <span>共 {{ selectedPersonnelCount }} 人</span>
            </header>

            <div class="personnel-bound-groups">
              <section class="personnel-bound-group">
                <header>
                  <UserIcon />
                  <strong>河湖长</strong>
                  <span>{{ selectedChiefUsers.length }} 人</span>
                </header>
                <div class="personnel-selected-list">
                  <article v-for="user in selectedChiefUsers" :key="user.id" class="personnel-selected-row">
                    <span class="personnel-avatar">{{ String(user.name).slice(0, 1) }}</span>
                    <span class="personnel-user-copy">
                      <strong>{{ user.name }}</strong>
                      <small>{{ user.organization }} · {{ user.role }}</small>
                    </span>
                    <span class="personnel-role-tag is-chief">河湖长</span>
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

              <section class="personnel-bound-group">
                <header>
                  <LocationIcon />
                  <strong>巡河员</strong>
                  <span>{{ selectedPatrolUsers.length }} 人</span>
                </header>
                <div class="personnel-selected-list">
                  <article v-for="user in selectedPatrolUsers" :key="user.id" class="personnel-selected-row">
                    <span class="personnel-avatar">{{ String(user.name).slice(0, 1) }}</span>
                    <span class="personnel-user-copy">
                      <strong>{{ user.name }}</strong>
                      <small>{{ user.organization }} · {{ user.role }}</small>
                    </span>
                    <span class="personnel-role-tag is-patrol">巡河员</span>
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
            </div>
          </section>

          <section class="personnel-add-panel" aria-label="添加人员">
            <header class="personnel-panel-head">
              <div>
                <strong>添加人员</strong>
                <small>从用户列表中选择绑定类型，人员会加入左侧已绑定列表</small>
              </div>
              <span>{{ personnelAvailableUsers.length }} 人可添加</span>
            </header>

            <div class="personnel-toolbar">
              <label>
                <SearchIcon />
                <input
                  v-model="personnelSearch"
                  type="search"
                  placeholder="搜索可添加人员姓名、账号、机构或角色..."
                />
              </label>
            </div>

            <div class="personnel-user-list">
              <article
                v-for="user in personnelAvailableUsers"
                :key="user.id"
                class="personnel-user-option"
              >
                <span class="personnel-avatar">{{ String(user.name).slice(0, 1) }}</span>
                <span class="personnel-user-copy">
                  <strong>{{ user.name }}</strong>
                  <small>{{ user.organization }} · {{ user.role }}</small>
                </span>
                <span class="personnel-user-account">{{ user.account }}</span>
                <div class="personnel-add-actions">
                  <button type="button" @click="addPersonnelBinding(String(user.id), 'chief')">
                    添加河湖长
                  </button>
                  <button type="button" @click="addPersonnelBinding(String(user.id), 'patrol')">
                    添加巡河员
                  </button>
                </div>
              </article>
              <div v-if="!personnelAvailableUsers.length" class="personnel-empty">
                {{ personnelSearch ? '未找到匹配的可添加人员' : '暂无未绑定人员' }}
              </div>
            </div>
          </section>
        </div>

        <footer class="dialog-foot personnel-foot">
          <span>河湖长 {{ selectedChiefUsers.length }} 人 · 巡河员 {{ selectedPatrolUsers.length }} 人</span>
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
            <strong>{{ publicSignRiver?.sectionName }}</strong>
            <small>{{ publicSignRiver?.name }} · {{ publicSignRiver?.sectionCode }}</small>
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
                <span>所在地区 <b>*</b></span>
                <div class="public-sign-region-grid">
                  <label>
                    <span>兵团</span>
                    <select v-model="publicSignDivision.corps" disabled aria-label="兵团">
                      <option :value="BINGTUAN_CORPS">{{ BINGTUAN_CORPS }}</option>
                    </select>
                  </label>
                  <label>
                    <span>师</span>
                    <select
                      v-model="publicSignDivision.division"
                      aria-label="师"
                      @change="handlePublicSignDivisionChange"
                    >
                      <option value="">请选择师</option>
                      <option
                        v-for="option in publicSignDivisionOptions"
                        :key="option"
                        :value="option"
                      >
                        {{ option }}
                      </option>
                    </select>
                  </label>
                  <label>
                    <span>团</span>
                    <select
                      v-model="publicSignDivision.regiment"
                      :disabled="!publicSignDivision.division"
                      aria-label="团"
                      @change="handlePublicSignRegimentChange"
                    >
                      <option value="">请选择团</option>
                      <option
                        v-for="option in publicSignRegimentOptions"
                        :key="option"
                        :value="option"
                      >
                        {{ option }}
                      </option>
                    </select>
                  </label>
                  <label>
                    <span>连</span>
                    <select
                      v-model="publicSignDivision.company"
                      :disabled="!publicSignDivision.regiment"
                      aria-label="连"
                      @change="syncPublicSignRegion"
                    >
                      <option value="">请选择连</option>
                      <option
                        v-for="option in publicSignCompanyOptions"
                        :key="option"
                        :value="option"
                      >
                        {{ option }}
                      </option>
                    </select>
                  </label>
                </div>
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
                <small>支持 JPG、PNG，建议上传清晰的正面照片</small>
                <label class="river-image-upload">
                  <ImageIcon />
                  上传图片
                  <input type="file" accept="image/*" @change="handlePublicSignImageChange" />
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

    <div v-if="toastText" class="toast-message">{{ toastText }}</div>
  </section>
</template>

<style scoped>
.admin-page {
  position: relative;
  min-height: 100%;
  padding: 18px 20px 20px;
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
  min-width: 1490px;
}

.river-action-column {
  width: 240px !important;
  min-width: 240px !important;
}

.river-row-actions {
  justify-content: flex-start;
  gap: 4px;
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

.river-field-wide,
.river-field-wide-2 {
  grid-column: span 2;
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
  cursor: crosshair;
  isolation: isolate;
}

.river-map-canvas.is-readonly {
  cursor: default;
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
}

.river-map-point::after {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  content: "";
  background: #86c5cf;
}

.river-map-point:hover {
  background: #bd6258;
  box-shadow:
    0 0 0 3px rgba(185, 84, 73, 0.2),
    0 4px 10px rgba(14, 41, 49, 0.28);
}

.river-map-point:hover::after {
  background: #fff;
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
  display: flex;
  width: min(1180px, calc(100vw - 36px));
  max-height: calc(100vh - 36px);
  flex-direction: column;
}

.personnel-river-context {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 11px 18px;
  border-bottom: 1px solid #e4edef;
  background: #f7fbfc;
}

.personnel-river-context > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.personnel-river-context strong {
  color: #29464e;
  font-size: 13px;
}

.personnel-river-context small,
.personnel-river-context > span {
  color: #7a8b91;
  font-size: 9px;
}

.personnel-river-context > span {
  overflow: hidden;
  max-width: 50%;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.personnel-body {
  display: grid;
  flex: 1 1 auto;
  min-height: 0;
  grid-template-columns: minmax(360px, 0.9fr) minmax(520px, 1.1fr);
  gap: 14px;
  padding: 14px 18px;
  overflow: hidden;
}

.personnel-bound-panel,
.personnel-add-panel {
  display: flex;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  flex-direction: column;
  border: 1px solid #d8e5e9;
  border-radius: 6px;
  background: #fff;
}

.personnel-panel-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 13px;
  border-bottom: 1px solid #e0eaed;
  background: #f6fafb;
}

.personnel-panel-head > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.personnel-panel-head strong {
  color: #29464e;
  font-weight: 650;
}

.personnel-panel-head small {
  color: #7a8b91;
  line-height: 1.45;
}

.personnel-panel-head > span {
  flex: 0 0 auto;
  padding: 3px 8px;
  border-radius: 11px;
  color: #52727c;
  background: #e7f1f4;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 12px !important;
  white-space: nowrap;
}

.personnel-bound-groups {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  overflow: auto;
  background: #f8fbfc;
}

.personnel-bound-group {
  overflow: hidden;
  border: 1px solid #dbe7ea;
  border-radius: 5px;
  background: #fff;
}

.personnel-bound-group > header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 9px 11px;
  border-bottom: 1px solid #e3ecef;
  color: #466069;
  background: #f3f8f9;
}

.personnel-bound-group > header svg {
  color: var(--water-primary);
  font-size: 15px;
}

.personnel-bound-group > header strong {
  font-weight: 650;
}

.personnel-bound-group > header span {
  margin-left: auto;
  color: #7c8d93;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 12px !important;
}

.personnel-selected-row {
  display: grid;
  min-height: 55px;
  grid-template-columns: 34px minmax(0, 1fr) auto 52px;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-bottom: 1px solid #edf2f4;
}

.personnel-selected-row:last-child {
  border-bottom: 0;
}

.personnel-role-tag {
  padding: 3px 7px;
  border-radius: 10px;
  font-size: 12px !important;
  font-weight: 650;
  white-space: nowrap;
}

.personnel-role-tag.is-chief {
  color: #176d7f;
  background: #e2f2f5;
}

.personnel-role-tag.is-patrol {
  color: #356b98;
  background: #e8f1fa;
}

.personnel-remove-action {
  height: 28px;
  padding: 0 7px;
  border: 1px solid #e5cccc;
  border-radius: 4px;
  color: #a34848;
  background: #fff8f8;
  font-size: 12px !important;
}

.personnel-remove-action:hover {
  border-color: #ca8c8c;
  background: #fff1f1;
}

.personnel-group-empty {
  display: grid;
  min-height: 78px;
  place-items: center;
  color: #89999f;
  background: #fbfdfe;
}

.personnel-toolbar {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
}

.personnel-toolbar label {
  display: flex;
  width: 100%;
  height: 34px;
  align-items: center;
  gap: 6px;
  padding: 0 9px;
  border: 1px solid #ccdade;
  border-radius: 4px;
  color: #74868c;
  background: #f7fbfc;
}

.personnel-toolbar input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  color: #30484f;
  background: transparent;
  font-size: 14px;
}

.personnel-user-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  margin: 0 12px 12px;
  border: 1px solid #dbe7ea;
  border-radius: 4px;
}

.personnel-user-option {
  display: grid;
  min-height: 56px;
  grid-template-columns: 34px minmax(120px, 1fr) 92px auto;
  align-items: center;
  gap: 9px;
  padding: 8px 11px;
  border-bottom: 1px solid #e6edef;
  background: #fff;
}

.personnel-user-option:last-child {
  border-bottom: 0;
}

.personnel-user-option:hover {
  background: #f7fbfc;
}

.personnel-avatar {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border: 1px solid #c5dde2;
  border-radius: 50%;
  color: var(--water-primary);
  background: #e9f5f8;
  font-size: 11px;
  font-weight: 650;
}

.personnel-user-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.personnel-user-copy strong {
  color: #2b454d;
  font-size: 11px;
}

.personnel-user-copy small {
  overflow: hidden;
  color: #7b8c92;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.personnel-user-account {
  overflow: hidden;
  color: #61777e;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.personnel-add-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.personnel-add-actions button {
  height: 30px;
  padding: 0 9px;
  border: 1px solid #bcd5dd;
  border-radius: 4px;
  color: #176d7f;
  background: #f2fafb;
  font-size: 12px !important;
  white-space: nowrap;
}

.personnel-add-actions button:last-child {
  border-color: #c4d6e8;
  color: #356b98;
  background: #f2f7fc;
}

.personnel-add-actions button:hover {
  border-color: var(--water-primary);
  background: #e8f6f8;
}

.personnel-empty {
  display: grid;
  min-height: 190px;
  place-items: center;
  color: #88989e;
}

.personnel-foot {
  align-items: center;
  justify-content: space-between;
}

.personnel-foot > span {
  color: #72858c;
  font-size: 9px;
}

.personnel-foot > div {
  display: flex;
  gap: 8px;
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

.public-sign-region-grid {
  display: grid;
  grid-template-columns: 1.35fr repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.public-sign-region-grid label {
  gap: 4px;
}

.public-sign-region-grid label > span {
  color: #6d7f86;
  font-weight: 500;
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
}

@media (max-width: 900px) {
  .public-sign-body {
    grid-template-columns: 1fr;
  }

  .public-sign-map {
    min-height: 340px;
  }

  .personnel-body {
    align-content: start;
    grid-template-columns: 1fr;
    grid-auto-rows: max-content;
    overflow: auto;
  }

  .personnel-bound-panel {
    min-height: auto;
    flex: none;
  }

  .personnel-add-panel {
    min-height: 430px;
  }

  .personnel-bound-groups {
    flex: none;
    overflow: visible;
  }

  .personnel-user-option {
    grid-template-columns: 34px minmax(120px, 1fr) 92px auto;
  }
}

@media (max-width: 760px) {
  .public-sign-region-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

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

  .full-field {
    grid-column: auto;
  }

  .river-editor-dialog {
    width: calc(100vw - 20px);
    max-height: calc(100vh - 20px);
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
  .public-sign-dialog {
    width: calc(100vw - 20px);
    max-height: calc(100vh - 20px);
  }

  .personnel-river-context {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }

  .personnel-river-context > span {
    max-width: 100%;
  }

  .personnel-body {
    gap: 10px;
    padding: 10px;
  }

  .personnel-panel-head {
    align-items: flex-start;
    flex-direction: column;
    gap: 7px;
  }

  .personnel-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .personnel-toolbar label {
    width: 100%;
  }

  .personnel-user-list {
    margin-right: 11px;
    margin-left: 11px;
  }

  .personnel-user-option {
    grid-template-columns: 32px minmax(0, 1fr);
    padding-right: 8px;
    padding-left: 8px;
  }

  .personnel-add-actions {
    grid-column: 2;
    justify-content: flex-start;
  }

  .personnel-user-account {
    display: none;
  }

  .personnel-selected-row {
    grid-template-columns: 32px minmax(0, 1fr) auto;
  }

  .personnel-role-tag {
    display: none;
  }

  .personnel-foot {
    align-items: stretch;
    flex-direction: column;
  }

  .personnel-foot > div {
    justify-content: flex-end;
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

@media (max-width: 480px) {
  .public-sign-region-grid {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card {
    grid-template-columns: 1fr auto;
  }
}
</style>
