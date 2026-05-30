# Jalan Jalan 🦦

一个可爱青色风格的互动邀请页，送给朋友～

## 功能

- 开场问 "Would you like to jalan jalan with me?"
- **No 按钮会逃跑**，只能选 Yes
- 选 Yes 后有庆祝动画 🎉
- 多选日期：5.30 / 5.31 / 6.2 / 6.4 / 6.5
- 多选活动：一起找水獭 / 一起喝酒 / 一起吃夜宵
- 提交后你可以在 admin 页面看到她的回复

## 本地运行

```bash
npm install
npm run dev
```

- 朋友打开的页面：http://localhost:5173
- 你看结果的页面：http://localhost:5173/admin.html
- 默认 admin key：`jalan2025`

## 部署（发 link 给朋友）

推荐免费部署到 [Render](https://render.com)：

1. 把项目推到 GitHub
2. 在 Render 创建 **Web Service**，连接仓库
3. 设置：
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment Variable**: `ADMIN_KEY` = 你自己设的密码
4. 部署完成后：
   - 发给朋友：`https://你的域名/`
   - 自己查看：`https://你的域名/admin.html?key=你的密码`

## 自定义

- 修改日期/活动选项：编辑 `index.html` 里的 chip 按钮
- 修改 admin 密码：设置环境变量 `ADMIN_KEY`
