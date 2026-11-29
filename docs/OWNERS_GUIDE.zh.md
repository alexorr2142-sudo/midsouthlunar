# 网站管理指南：中南农历新年庆典网站

*供 MCCC 工作人员和志愿者使用，无需编程。English version: [OWNERS_GUIDE.md](OWNERS_GUIDE.md)。本中文版由 AI 起草，待团队中文审校人确认。*

网站由 GitHub 仓库中的一组文本文件组成。在 GitHub 中保存修改后，自动程序（GitHub Actions）会检查内容、构建网站并发布，大约两分钟后修改就会上线。没有需要维护的服务器，也没有数据库或登录系统。

- **网站地址：** https://midsouthlunar.org（域名接通前：https://alexorr2142-sudo.github.io/midsouthlunar/）
- **代码与内容：** https://github.com/alexorr2142-sudo/midsouthlunar（交接时移至庆典的 GitHub 组织）

## 1. 所有账户及用途

以下账户全部属于**庆典 Google 账户**，不属于任何个人。

| 账户 | 用途 | 失效后会怎样 |
|---|---|---|
| 庆典 Google 账户 | 登录以下所有服务，接收续费和安全邮件 | 不会立即出问题，但会失去其他所有账户的控制权 |
| GitHub（庆典组织） | 存放网站文件，并通过 GitHub Pages 免费发布网站 | 网站无法再修改 |
| midsouthlunar.org 域名注册商 | 网址，每年续费一次 | 网址失效，github.io 地址仍可用 |
| Google 表单和表格 | 商户申请、志愿者报名及回复记录 | 报名按钮显示“即将公布” |
| Eventbrite | 售票及门票提醒邮件 | 购票按钮显示“即将公布” |
| Cloudflare（可选） | 运行羊羊聊天助手的 AI 功能 | 聊天改用内置回答，网站不受影响 |
| Google AI Studio（可选） | 聊天助手使用的 Gemini 密钥，请设置消费上限 | 同上 |

请在此记录域名续费信息：**续费日期：________ 费用：________ 付款人：________**

## 2. 修改商户信息

1. 打开 GitHub 仓库，用庆典账户登录。
2. 点击 `src/data/vendors.json`，再点击铅笔图标（Edit this file）。
3. 用 Ctrl+F（Mac 为 Cmd+F）按英文名称查找商户。
4. 修改引号之间的文字。引号、逗号和括号保持原样。
5. 每个商户的名称和简介都有九种语言（`en`、`zh`、`zh-Hant`、`th`、`vi`、`ko`、`ja`、`es`、`hi`）。如果只有英文，可先把英文复制到其他八种语言，以便通过检查，之后再请人翻译。
6. 点击 **Commit changes**，写一句简短说明，例如“更新金锅饺子馆摊位号”，提交到 `main`。
7. 打开 **Actions** 标签页：黄点表示处理中，绿色对勾表示已上线，红色叉号表示有问题（见第 7 节）。

**新增**商户：复制一个完整的商户段落（从 `{` 到 `},`），粘贴在下方，设置新的 `id`（例如 `v31`）并修改文字。`category` 只能是 `food`、`crafts` 或 `cultural`。

## 3. 修改日程

步骤相同，文件为 `src/data/schedule.json`。每项活动包括 `day`（`day1` = 2月5日周五，`day2` = 2月6日周六）、24 小时制的 `start` 和 `end`（如 `14:30`）、`stage`（`main`、`pavilion`、`food`、`garden`、`market`）和 `type`（`performance`、`food`、`culture`、`family`）。时间必须在开放时间 10:00 至 21:00 之内，否则自动检查不会通过。

## 4. 修改购票和报名链接

打开 `src/data/event.json`，找到 `links` 部分，把链接粘贴到引号之间。网站只接受：

- **tickets：** Eventbrite 活动页面，例如 `https://www.eventbrite.com/e/mid-south-lunar-new-year-tickets-123456789`
- **vendorForm / volunteerForm：** Google 表单链接，`https://forms.gle/...` 或 `https://docs.google.com/forms/d/.../viewform`

链接留空时，网站会显示“即将公布”，而不是无效按钮。这是有意设计的。

## 5. 为明年（2028）做准备

每年变化的内容都在数据文件中，不在代码里：

- `src/data/event.json`：`year`、`zodiac`、`start`、`end`、两个 `days`、`links` 以及场地分区图（`venueMap`）
- `src/data/schedule.json` 和 `src/data/vendors.json`：新的节目和商户名单
- 倒计时、“正在进行”横幅、活动结束后的感谢信息以及日历按钮都会自动读取这些日期。

## 6. 域名续费

注册商会在续费前约 30 天给庆典账户发邮件。登录后确认绑定的银行卡属于 MCCC（而不是已离开的志愿者），然后续费。不要修改 DNS 记录，它们负责把网址指向 GitHub Pages。

## 7. 出现问题时

| 看到的情况 | 处理方法 |
|---|---|
| 修改后 Actions 中出现红色叉号 | 点开查看第一行红色信息。通常是缺少逗号、引号，或新条目缺少某种语言。按修改时的方法改正即可。修正前，网站会继续显示上一个正常版本 |
| midsouthlunar.org 打不开 | 试试 github.io 地址。如果能打开，说明域名过期或 DNS 被改动，请检查注册商。两个都打不开时，查看 https://www.githubstatus.com |
| 聊天助手只给出简短的内置回答 | AI 功能已关闭或免费额度用完，网站仍正常。可运行 **Deploy Yang Yang chat service** 工作流进行检查 |
| 需要关闭 AI 聊天 | 在 GitHub 的 Settings → Secrets and variables → Actions → Variables 中，把 `CHAT_API_URL` 设为一个空格，然后重新运行 **Build and deploy to GitHub Pages** |
| Gemini 密钥可能泄露 | 在 Google AI Studio 创建新密钥，替换 GitHub 中的 `GEMINI_API_KEY` 密钥，重新运行聊天服务工作流，并删除旧密钥 |

**联系人：** ________________（MCCC 网站负责人）· 备用联系人：________________

## 8. 交给新负责人之前

进行交接测试（需求 HO-12）：请一位从未修改过网站的人，在无人帮助的情况下按照第 2 节修改一个商户的摊位号，并确认修改已上线。如果对方卡住了，请在卡住的地方改进本指南。
