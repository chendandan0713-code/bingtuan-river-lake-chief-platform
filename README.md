# 新疆生产建设兵团河湖长制综合管理信息平台

基于 Vue 3、Vite、TypeScript 和 TDesign 建设的兵团河湖长制原型平台。

## 本地运行

```bash
npm install
npm run dev
```

本地访问地址：`http://localhost:3003/overview`

## 移动端原型

移动端登录地址：`http://localhost:3003/mobile/login`

当前原型包含账号密码登录、首页工作区与公告、消息、我的、河湖库名录、巡河统计，以及预留的河湖巡河入口。登录账号和密码已预填，原型阶段输入任意非空内容即可进入。

## 构建

```bash
npm run typecheck
npm run build
```

推送到 `main` 分支后，GitHub Actions 会自动构建并部署到 GitHub Pages。

