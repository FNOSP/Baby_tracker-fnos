# 飞牛定制版维护契约

本文档用于约束 Baby Tracker 飞牛 fnOS 定制版的上游同步、代码审查和发布维护。它记录的是飞牛版必须保留的行为、实现位置和回归检查，不是通用的飞牛应用开发教程；通用平台资料见 [FNOS_DEVELOPER_GUIDE.md](FNOS_DEVELOPER_GUIDE.md)。

同步上游或修改下表中的高风险文件时，应把本文档作为验收清单。除非需求明确要求改变某项契约，否则不要把飞牛集成当作普通上游实现直接覆盖。

## 保护目标

- 数据安全优先：已有宝宝记录、账号、备份和设置必须继续保存在 `data-share`，卸载默认保留数据。
- 网关边界不能放松：`X-Trim-Userid`、`X-Trim-Username` 和 `X-Trim-Isadmin` 只在飞牛 Unix Socket 连接上受信任。
- 安装包保持 fnOS 原生形态：Go 原生二进制、双 CPU 架构、本地前端资源、无 Docker 或 Python 运行时依赖。
- 上游业务功能继续合入：总览、记录、趋势、成长、疫苗、管理、API、HA 和 MCP 等功能以 `upstream` 仓库为主线，不因适配飞牛而停止接收上游更新。
- 冲突按行为合并：不要整文件接受上游版本，也不要用旧版飞牛文件整文件覆盖上游的新业务逻辑。

## 必须保留的飞牛行为

### 原生安装与运行

- `packaging/baby-tracker/` 是 fnOS FPK 的唯一打包源，桌面入口位于 `app/ui/config`。
- 安装包不使用 Docker，不声明 `install_dep_apps`，不携带旧 Python wheelhouse、WSGI 或虚拟环境。
- `scripts/build.sh` 每次构建 `linux/amd64` 和 `linux/arm64` 两个静态 Go 二进制；`packaging/baby-tracker/cmd/main` 按 `uname -m` 选择对应二进制。
- fnOS 服务以打包配置中的 `baby_tracker` 用户和组运行，默认权限模式为 `package`。
- 安装、升级回调必须继续执行 `main install` 或 `main prepare`，以便映射数据目录并执行数据库迁移。
- 正式发布包必须使用飞牛开发者证书签名；签名文件检查见 `scripts/build.sh`。

### 统一网关与账号

- 桌面入口固定使用：
  - `gatewayPrefix`: `/app/baby-tracker`
  - `gatewaySocket`: `app.sock`
  - `url`: `/app/baby-tracker`
  - `allUsers`: `true`
- 启动器在 `${TRIM_APPDEST}/app.sock` 创建 Unix Socket，并向 Go 服务传递 `BABY_TRACKER_GATEWAY_SOCKET` 和 `/app/baby-tracker` 前缀。
- Go 服务必须只信任 Unix Socket 连接上的飞牛身份头。直接通过 TCP 访问即使携带前缀或伪造 `X-Trim-*` 请求头，也不能获得飞牛身份。
- 飞牛网关响应必须允许被飞牛桌面窗口内嵌，不能返回 `X-Frame-Options: DENY`；直接 TCP 访问仍需返回该指令以保留防点击劫持保护。
- 网关身份中的管理员标志是应用角色的默认权威来源。每次通过可信网关登录时，管理员身份映射为应用管理员，非管理员身份映射为普通用户；角色变化必须立即写回本地账号，不能保留旧的更高权限。只有主管理员可以在 Baby Tracker 内明确锁定管理员身份；锁定账号不随网关后续降权，解除锁定或取消管理员时恢复同步。
- 首次由网关创建管理员时必须进入管理密码初始化流程。已有数据库不自动补建公开默认管理员。
- 网关访问下的页面、API、CSV 导出、JSON 备份下载、PWA manifest 和服务工作线程必须使用单一 `/app/baby-tracker` 前缀，不能出现前缀重复或下载地址丢失。
- MCP 不通过统一网关开放。网关、Unix Socket、带前缀请求和网关身份头都不能绕过 MCP 的直连 TCP 边界。

### 数据持久与卸载

- `packaging/baby-tracker/config/resource` 必须声明 `baby-tracker/data` 共享目录。
- 启动器从 `TRIM_DATA_SHARE_PATHS` 读取第一个共享路径，并把 `${TRIM_PKGVAR}/data` 映射到该路径。数据库、备份、WAL 文件和其他持久数据实际写入 `data-share`。
- 如果 `${TRIM_PKGVAR}/data` 已存在且不是同一映射，应拒绝启动，不能静默删除或覆盖旧目录。
- 卸载向导默认选择“保留数据”。只有用户明确选择“删除数据”并通过安全路径校验后，卸载回调才能删除 `baby-tracker/data`。
- 应用停止失败时不能继续删除数据；路径不合法或不是绝对路径时也不能执行删除。

### 可选 TCP 监听与 MCP

- 默认只开放飞牛统一网关 Unix Socket。额外 TCP 监听必须由管理员在“管理配置”中显式开启。
- 监听地址和端口必须成对保存或成对清空；IPv4 地址和 `1024-65535` 端口由启动器与管理 API 双侧校验。
- 配置写入 `${TRIM_PKGETC}/bind_address` 和 `${TRIM_PKGETC}/service_port`，变更后由启动器重启服务；清空两项时删除配置文件并回到仅网关模式。
- MCP 默认关闭。只有管理员启用 MCP 且存在合法额外 TCP 监听时，直连 `/mcp` 才可用；关闭开关或清空监听应立即关闭入口。

### 离线前端与缓存

- Tailwind CSS、Lucide、Chart.js 和页面所需字体必须随 FPK 提供，不依赖公网 CDN 或在线字体。
- 构建阶段把 `source/templates` 和 `source/static` 复制到包内，并把上游模板中的 CDN 引用替换为 `packaging/build-assets` 中的本地资源。
- 上游新增页面或脚本时，必须确认其路径经过 `appUrl()`、模板 `data-app-base` 或等效的服务端前缀处理；新增浏览器缓存资源时必须同步更新服务工作线程缓存和静态资源版本。
- `source/static` 下的浏览器资源由 `scripts/build.sh` 整体打包，新增文件不能只存在于仓库根目录的旧上游路径。

### 发布元数据

- Manifest 的 `desc` 必须保持提交 `77411b8` 中确定的产品介绍，不追加版本公告、功能列表、实现细节或兼容性说明。
- `CHANGELOG.md` 和 Manifest 的 `changelog` 只记录软件功能、行为和界面变化；文档、构建、打包、发布流程、版本号和维护改动不记录，除非它们直接改变用户可见行为。
- `CHANGELOG.md` 和 Manifest 的 `changelog` 默认只保留最新版本；只有用户明确要求保留上一版本日志时，才继续保留旧版本条目。
- 两者记录的功能范围要保持一致，Manifest 使用简明摘要。
- Release 标签必须与 Manifest `version` 一致，正式发布必须通过签名构建和工作流检查。

## 高风险文件

同步 `upstream/main` 时，以下文件经常同时承载上游功能和飞牛适配，必须逐段审查：

| 路径 | 审查重点 |
| --- | --- |
| `internal/app/config.go` | 默认前缀、Unix Socket、监听地址和环境变量兼容 |
| `internal/app/app.go` | `ConnContext` 标记 Unix Socket；中间件顺序不能移除网关层 |
| `internal/app/gateway.go` | 前缀剥离、身份头信任边界、HTML 重写、manifest 和静态资源地址 |
| `internal/app/auth.go` | 网关账号创建、角色同步、管理员密码初始化状态 |
| `internal/app/middleware.go` | 网关自动登录、公开路径、认证与 MCP 边界 |
| `internal/app/handlers_auth.go` | `gateway-login` 只接受可信网关身份 |
| `internal/app/handlers_data.go` | 监听配置保存、重启和下载行为 |
| `internal/app/mcp.go` | 统一网关、Unix Socket、前缀路径不得开放 MCP |
| `source/templates/`、`source/static/js/` | 网关前缀、下载地址、PWA scope、离线资源和缓存版本 |
| `packaging/baby-tracker/` | Manifest、桌面入口、权限、data-share、启动器、安装升级和卸载脚本 |
| `scripts/build.sh`、`scripts/test.sh` | 构建替换、双架构、签名、包装边界和回归检查 |

## 自动化防线

当前保护分布在以下检查中，修改相关实现后应确认这些检查仍然存在且能失败于回归：

- `internal/app/app_test.go`：网关身份只能来自可信 Socket，网关响应允许飞牛桌面嵌入且直连仍返回 `X-Frame-Options: DENY`，网关下导出、备份、页面前缀和静态资源版本正确。
- `internal/app/config_test.go`：默认前缀与监听配置兼容。
- `internal/app/auth_test.go`：可信网关账号角色默认在管理员与普通用户之间同步写回；显式锁定管理员身份后保留本地角色，解除锁定后恢复同步。
- `internal/app/mcp_test.go`：网关、Unix Socket 和带前缀请求不能访问 MCP。
- `internal/app/data_paths_test.go`：旧数据目录迁移和已有管理员保留。
- `scripts/test.sh`：Go 测试、竞态检测、JavaScript 测试、网关前缀下载、监听参数、data-share 映射、卸载保留/删除、启动器语法和实际服务冒烟。
- `scripts/build.sh`：Manifest 描述、Go 运行时、本地前端依赖、data-share 资源、桌面网关入口、打包权限、脚本语法和签名包结构。
- `.github/workflows/build.yml` 与 `release.yml`：测试、签名构建和标签版本一致性。

测试分层是有意保留的：Go 测试约束认证和服务行为，Shell 测试约束启动器与卸载的真实文件操作，构建脚本约束最终 FPK 内容。不要只保留源码字符串检查而删除行为测试。

## 上游同步流程

1. 拉取上游并先列出将合并的提交与文件，确认哪些改动触及上表中的高风险文件。
2. 使用三方合并保留两边行为，不要用 `checkout --ours` 或 `checkout --theirs` 整文件替换。冲突文件中，上游业务功能和飞牛集成可能都需要保留。
3. 检查上游新增的页面、脚本、静态资源、下载和接口是否仍经过网关前缀、当前宝宝作用域、认证和本地资源打包。
4. 检查 Manifest 的稳定 `desc`，只把用户可见功能变化同步到 `CHANGELOG.md` 和 Manifest `changelog`。
5. 运行以下验证：

```bash
./scripts/test.sh
SMOKE_TEST=1 ./scripts/test.sh
./scripts/build.sh --nosign
```

6. 正式发布前使用：

```bash
./scripts/build.sh --require-signing
```

7. 审查最终差异，确认没有删除 `packaging/baby-tracker/`、网关中间件、data-share 映射、卸载向导、离线依赖或对应测试。

`SMOKE_TEST=1` 会额外验证独立临时实例的初始管理员和密码设置流程；常规 `scripts/test.sh` 仍会通过真实 fnOS 启动器验证网关 Socket、前缀下载和伪造请求头拒绝。

## 修改契约时

只有在需求明确要求改变飞牛行为时，才修改本文档中的契约。一次完整的契约变更应同时包含：

1. 实现修改。
2. 能证明旧行为会失败、新行为会通过的行为测试。
3. 本文档对应条目和自动化防线说明。
4. 若用户可见，更新 `CHANGELOG.md` 和 Manifest `changelog`。

文档或脚本调整本身不写入 Changelog。
