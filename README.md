# 云岬物语 · 九岛邮路

扮演一只小熊邮差，从云岬灯塔出发，驾驶热气球把九封信送到收信人手里。沿途可以采集、钓鱼、修复星图、挑战雷云王，回到灯塔还能种云莓、建造咖啡馆、邀请居民来做客。

[下载游戏](https://github.com/paraboy-s/cloud-cape-adventure/releases/latest) · [查看操作说明](game/desktop/guide.txt)

![云岬灯塔的邮局与猫头鹰奥利](docs/nine-start.jpg)

## 开始游戏

| 下载文件 | 使用方式 |
| --- | --- |
| `Cloud-Cape-Adventure-Windows-x64.zip` | 推荐。解压后双击「云岬物语.exe」，压缩包内还有操作说明和备用网页。 |
| `Cloud-Cape-Adventure.exe` | Windows 10 / 11 x64 单文件版，使用本机 Microsoft Edge WebView2 运行时。 |
| `Cloud-Cape-Adventure.html` | 下载到本地，用支持 WebGL 的 Edge 或 Chrome 打开即可离线游玩。 |

Windows 版未经代码签名。如果系统拦截启动，可以直接使用网页版。下载区的 `SHA256SUMS.txt` 提供文件校验值。

初次进入游戏时，按 **F** 和奥利交谈，接下第一封信，再按 **G** 选择风车花田。飞行途中，穿越金环可以赚取金币，碰到雷云会减速。

![驾驶热气球穿越云海](docs/nine-flying.jpg)

| 操作 | 按键 |
| --- | --- |
| 行走、奔跑、跳跃 | WASD、Shift、空格 |
| 转动镜头、缩放 | 点击场地后移动鼠标、滚轮 |
| 显示光标 | 按住 Alt |
| 交谈与采集、手记、背包 | F、Tab、B |
| 航线、守卫战 | G、R |
| 控制热气球 | W / S 升降，A / D 转向，空格加速 |
| 星击、闪避、星羽、星落 | 左键、右键、E、Q |
| 喝茶、暂停 | H、Esc 或 P |
| 桌面版帮助、全屏 | F1、F11 |

进度保存在本机。桌面版和网页版的存档彼此独立。切换版本或更换设备时，按 **B** 导出 JSON 存档，在另一端进入背包读取。如果已有进度，请先导出备份。

## 从源码构建

在项目根目录使用 Node.js 22.12 或更高版本和 npm。首次安装依赖需要联网。

```sh
npm ci
npm run build
```

打开生成的 `outputs/Cloud-Cape-Adventure.html`。模型、场景、逻辑、图标与音效都随单个 HTML 文件交付，无需运行服务器。

### Windows 桌面版

先完成网页构建。安装 Visual Studio 2022 的 C++ 桌面开发工具和 Windows 10 或 11 SDK，在 x64 开发者 PowerShell 中从仓库根目录执行以下命令。

```powershell
.\game\desktop\build.ps1
.\game\desktop\bundle.ps1
```

首次构建会从 NuGet 下载固定版本的 Microsoft.Web.WebView2 SDK 并校验 SHA-256。打包脚本会生成 `outputs/云岬物语.exe` 和 `outputs/云岬物语-Windows-x64.zip`，并解压核对文件。

### 验证游戏

测试使用本机安装的 Chrome。若浏览器安装在其他位置，可将 `CHROME_PATH` 设为其可执行文件路径。

- `npm test` 使用离线发行版测试接信、交易、制作、存档导入导出、飞行、交付和练习场。
- `npm run test:story` 使用调试版本加速航行与战斗，检查九封主线任务、小游戏和通关存档。
- `npm run debug` 生成 `game/trial.html`，调试接口只在该构建中启用。

## 代码目录

| 文件 | 内容 |
| --- | --- |
| `game/adventure.cjs`、`game/adventure.html` | 网页打包入口和界面 |
| `game/world.js`、`game/destinations.js`、`game/residents.js` | 岛屿、居民和场景交互 |
| `game/journal.js`、`game/isle-ui.js` | 任务、经济、背包和存档 |
| `game/voyage.js`、`game/fly.js` | 镜头、输入和飞行 |
| `game/isle-battle.js`、`game/magic.js` | 战斗、敌人与技能 |
| `game/homestead.js`、`game/pastimes.js` | 家园、钓鱼和星阵 |
| `game/desktop/` | Win32 窗口、WebView2 宿主、图标和打包脚本 |

第三方组件包括 Three.js、Lucide 和 Microsoft WebView2 SDK。相关声明见[第三方许可](game/desktop/notices.txt)。
