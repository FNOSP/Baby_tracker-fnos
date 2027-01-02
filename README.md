# Baby Tracker for fnOS

[![Download Latest FPK](https://img.shields.io/badge/Download-Latest%20FPK-0ea5e9?style=for-the-badge&logo=github)](https://github.com/FNOSP/Baby_tracker-fnos/releases/latest)
[![fnOS](https://img.shields.io/badge/fnOS-native%20FPK-0f766e?style=flat-square)](#)
[![Platform](https://img.shields.io/badge/platform-x86__64%20%7C%20arm64-334155?style=flat-square)](#)
[![Go](https://img.shields.io/badge/Go-native-00ADD8?style=flat-square&logo=go&logoColor=white)](#)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue?style=flat-square)](LICENSE)

Baby Tracker 的独立飞牛 fnOS FPK 仓库。应用后端采用 Go 原生二进制运行，支持 x86_64 与 arm64，接入飞牛统一网关和账号体系，数据保存在本地。

## 下载

[**下载最新 FPK**](https://github.com/FNOSP/Baby_tracker-fnos/releases/latest) · [查看全部 Releases](https://github.com/FNOSP/Baby_tracker-fnos/releases)

每个 Release 包含：

- `baby-tracker-<版本号>.fpk`：飞牛安装包
- `baby-tracker-<版本号>.fpk.sha256`：SHA256 校验文件
- `SOURCE_INFO-<版本号>.txt`：对应源码提交信息

## 功能

覆盖日常照护、成长趋势、疫苗规划和家庭自动化，数据全部保存在飞牛本地。

- 总览：今日奶量目标、喂养次数、尿便次数、上次喂养和快捷记录。
- 多宝宝：总览、趋势、成长和管理页可直接切换当前宝宝；日常记录、成长、疫苗、随访和倒数日按宝宝隔离。
- 宝宝主题色：新增或编辑宝宝时可选择预设色或自定义颜色，切换宝宝后全局强调色和图表同步变化。
- 同时记录：可按宝宝配置喂养、排泄、补充、症状和疫苗同步新增，并可独立开启同步编辑与同步删除。
- 趋势：按日、月或时段查看体重、身高、每日喂养量、辅食、排泄和目标达成情况。
- 成长：2026 版疫苗规划、健康随访、自定义日程、倒数日和接种进度。
- 日历偏好：日期选择器和月历可显示农历，并可直接切换农历显示。
- API：统一错误响应、分页、幂等写入、严格 JSON 校验和资源型更新入口。
- 家庭共享：使用飞牛账号登录，多设备访问同一份本地数据，支持用户审批、主管理员和多管理员控制、密码管理，以及按成员配置的长辈模式。
- 数据管理：CSV 导出、版本 6 JSON 备份恢复、操作日志和统计。
- Home Assistant：传感器、快速记录开关和独立 API Key。
- MCP：默认关闭，由管理员启用，使用独立 API Key，并按基础、进阶、完全三档开放工具。
- PWA：可安装到手机主屏幕，支持亮色、暗色和减少动态效果偏好。

<table>
  <tr>
    <td align="center" width="33%"><a href="docs/screenshots/dashboard.jpg"><img src="docs/screenshots/dashboard.jpg" width="100%" alt="总览"></a><br><sub>总览</sub></td>
    <td align="center" width="33%"><a href="docs/screenshots/trends.jpg"><img src="docs/screenshots/trends.jpg" width="100%" alt="趋势"></a><br><sub>趋势</sub></td>
    <td align="center" width="33%"><a href="docs/screenshots/growth.jpg"><img src="docs/screenshots/growth.jpg" width="100%" alt="成长"></a><br><sub>成长</sub></td>
  </tr>
</table>

近期软件功能与界面更新见 [CHANGELOG.md](CHANGELOG.md)。应用中心介绍保持稳定，构建与发布流程不写入 Changelog。

## 飞牛适配

- 原生 fnOS 应用，不使用 Docker，支持 x86_64 和 arm64。
- 接入飞牛统一网关、桌面入口和账号体系；网关身份头只在 Unix Socket 连接上受信任。
- 全新数据库不预置公开默认管理员。首次从飞牛桌面进入时，通过统一网关身份创建管理员并强制设置管理密码。
- SQLite 数据保存在 `data-share`；卸载时可选择保留数据，只有明确选择“删除数据”才会清理 Baby Tracker 的本地数据目录。
- Go 运行时无需额外语言环境，前端依赖内置，不依赖公网 CDN。
- 默认仅通过飞牛统一网关访问，可按需开放额外 TCP 监听。
- MCP 只在管理员显式开启且额外 TCP 直连可用时开放；统一网关不提供 MCP。

上游同步、冲突处理和发布审查必须遵守 [飞牛定制版维护契约](docs/FNOS_CUSTOMIZATION.md)。

## 配置指南

| 配置项 | 操作 |
| --- | --- |
| 首次登录 | 从飞牛桌面打开应用，使用当前飞牛账号登录并设置管理密码。 |
| 网络访问 | 默认只通过飞牛统一网关访问；在“管理 > 管理配置”同时填写监听地址和端口后，才开放 TCP 访问。 |
| Home Assistant | 在“管理 > 管理配置”生成 API Key，再按页面生成的 YAML 配置服务地址。 |
| MCP | 先开放额外 TCP 监听，再在“管理配置”打开 MCP 开关并生成独立 API Key。统一网关不提供 MCP。 |
| 数据备份 | 数据默认位于 `baby-tracker/data`；建议导出 JSON，直接备份 SQLite 前先停止应用并一并复制 WAL 文件。 |

常用运行变量：

| 变量 | 说明 |
| --- | --- |
| `SECRET_KEY` | 会话签名密钥。未设置时自动生成并保存到数据目录，权限为 `0600`。 |
| `BABY_TRACKER_DATA_DIR` | SQLite、会话密钥和其他运行时数据目录。 |
| `BABY_TRACKER_LEGACY_DATA_DIR` | 可选旧数据目录；仅当新目录没有可恢复数据时使用。 |
| `BABY_TRACKER_WEB_DIR` | 包含 `templates/` 和 `static/` 的目录；FPK 中由启动脚本设置。 |
| `BABY_TRACKER_GATEWAY_SOCKET` | 飞牛统一网关使用的 Unix Socket。 |
| `BABY_TRACKER_GATEWAY_PREFIX` | 网关访问前缀，默认 `/app/baby-tracker`。 |
| `BABY_TRACKER_LISTEN_ADDRESS` | 可选额外 TCP 监听地址；未配置时只使用网关 Socket。 |
| `BABY_TRACKER_CREATE_DEFAULT_ADMIN` | 仅用于自动化测试或明确需要预置管理员的场景。 |
| `BABY_TRACKER_ADMIN_PASSWORD` | 显式启用默认管理员时使用的 6-128 位初始密码。 |

## 数据与备份

- 数据库文件：`baby-tracker/data/baby.db`
- SQLite 运行时还可能生成 `baby.db-wal` 和 `baby.db-shm`
- 推荐使用管理页的 JSON 备份和恢复功能
- 直接复制数据库前应先停止服务，并一并复制 WAL 文件
- 备份文件包含用户密码哈希和业务数据，应妥善保管

备份版本 6 包含所有宝宝、主题色、用户会话版本、主管理员与长辈模式配置、同步分组及其带 `baby_id` 的业务数据。恢复旧版备份时，没有宝宝归属的数据会迁移到最早创建的宝宝，缺少主题色的宝宝使用默认绿色，缺少会话版本的用户会获得新的失效版本，旧备份会补回唯一主管理员和默认长辈模式，记录默认不建立同步分组。恢复过程会先校验数据表、列名和行数据，并要求至少保留一个宝宝和一个已批准管理员；任何校验或插入错误都会回滚整次恢复。CSV 导出包含宝宝列并覆盖全部宝宝，并对可能被表格软件识别为公式的文本做安全处理。

## API

完整 REST、Home Assistant 和 MCP 传输端点契约见 [API 规范](docs/API.md)。

- 所有 `/api/*` 错误均返回统一 JSON；未知路由为 `404`，方法不受支持为 `405`，请求体过大为 `413`，写请求 Content-Type 错误为 `415`。
- 列表接口支持 `page` 和 `pageSize`，并返回统一的 `pagination` 对象。
- 创建型接口支持 `Idempotency-Key`，相同请求重试不会重复写入。
- 更新接口以 `PATCH` 为规范入口，旧 `PUT` 和命令式接口保留兼容。
- JSON 请求采用严格解析；未知字段、尾随文档和格式错误返回 `400`，业务校验失败返回 `422`。
- 当前宝宝保存在签名会话中；HA 和 MCP 新增入口支持可选 `baby_id`，省略时使用最早创建的宝宝。
- 用户密码重置或修改后会使旧网页会话失效；管理员修改自己的密码时会刷新当前 Cookie。

## Home Assistant

管理界面可生成传感器、开关和 API Key 配置。完整说明见 [Home Assistant 集成指南](docs/ha-integration.md)。

```yaml
sensor:
  - platform: rest
    name: "宝宝今日奶量"
    resource: "http://<IP>:8964/api/ha/status?baby_id=1"
    value_template: "{{ value_json.state }}"
    unit_of_measurement: "ml"
    json_attributes_path: "$.attributes"
    json_attributes:
      - baby_id
      - total_feed_ml
      - target_ml
      - feed_count
      - last_feed_time
    headers:
      Authorization: "Bearer <API_KEY>"
```

HA 传感器读取和快速记录接口都需要鉴权，支持 `Authorization: Bearer <API_KEY>`、`X-API-Key: <API_KEY>`，并保留 `?api_key=` 兼容参数。多宝宝家庭可在任一 HA 资源中增加 `baby_id`。HA 只创建记录，因此会遵循同时记录的新增配置；编辑和删除联动需要在 Baby Tracker 网页或 MCP 中执行。

## MCP

MCP 默认关闭。先在“管理 > 管理配置”同时设置监听地址与端口，再打开 MCP 开关；开关打开后会在原位置展开端点和密钥配置。端点位于：

```text
http://<监听地址或 NAS 地址>:<端口>/mcp
```

请求使用 Streamable HTTP，并通过 Bearer 密钥鉴权：

```http
Authorization: Bearer <MCP_API_KEY>
```

管理页可生成或轮换独立 MCP API Key，旧密钥会在轮换后立即失效。关闭 MCP 开关会立即停止 `/mcp` 端点，即使监听端口仍然开放。基础档提供最近 30 天只读工具，进阶档增加记录写入，完全档再开放全量历史和管理工具。

`baby_tracker_list_babies` 可列出全部宝宝和默认宝宝 ID；其他宝宝相关工具支持可选 `baby_id`。MCP 新增记录同样支持同时记录，并通过 `synced_baby_ids`、`synced_record_ids` 返回目标副本；完全权限下的记录和疫苗编辑、删除会遵循同步编辑与同步删除开关。

安全边界：

- 通过飞牛统一网关访问的 `/app/baby-tracker/mcp` 始终返回 `Not Found`。
- Unix Socket 和带网关身份头的请求不会开放 MCP。
- MCP 仅接受额外的直连 TCP 监听，请优先限制在局域网或 VPN 内使用。
- 服务会校验 Origin、限制请求体大小，并按客户端执行每分钟 60 次限流。

MCP 可访问的数据、工具权限、网络边界和未开放功能见 [MCP 功能与权限说明](docs/MCP_PERMISSIONS.md)。

## 安装与使用

系统要求：fnOS `1.1.3100` 或更高版本。

1. 从 [最新 Release](https://github.com/FNOSP/Baby_tracker-fnos/releases/latest) 下载 `baby-tracker-2.3.5.fpk`。
2. 在飞牛应用中心选择“手动安装”，或执行：

```bash
appcenter-cli install-fpk ./baby-tracker-2.3.5.fpk
```

3. 从飞牛桌面打开应用，使用当前飞牛账号登录并设置管理密码。

数据目录通常对应 `/var/apps/baby-tracker/share/data`。安装包只包含 Go 原生二进制和静态前端资源，不会声明或安装 Python 依赖。

## 构建与发布

构建要求：Go（版本见 `go.mod`）、`bash`、`git`、`curl`、`jq`、`perl`。

```bash
git clone https://github.com/FNOSP/Baby_tracker-fnos.git
cd Baby_tracker-fnos
./scripts/test.sh
./scripts/build.sh
```

安装包生成到 `dist/baby-tracker.fpk`，其中同时包含 linux/amd64 与 linux/arm64 Go 二进制，启动时由 fnOS 启动脚本按 CPU 架构选择。

正式签名包使用飞牛开发者证书。私钥和证书只保存在本机或 GitHub Actions Secrets 中，不提交到仓库：

```bash
export FNOS_SIGNING_KEY=/absolute/path/to/developer.key
export FNOS_SIGNING_CERT=/absolute/path/to/developer.crt
./scripts/build.sh --require-signing
```

Release 工作流使用 `FNOS_SIGNING_KEY_BASE64` 与 `FNOS_SIGNING_CERT_BASE64` 两个 Actions Secrets，并在打包后检查 `META-INF/signature.json`、`META-INF/checksums.json` 和 `META-INF/developer.crt`。普通构建使用 `./scripts/build.sh --nosign`，生成的 FPK 仅用于本地测试。

推送 `v*` 标签后，[release.yml](.github/workflows/release.yml) 会自动构建、测试并发布带版本号的 FPK、校验文件和源码信息：

```bash
git tag v2.3.5
git push origin v2.3.5
```

标签版本必须与 `packaging/baby-tracker/manifest` 中的 `version` 一致。

## 测试

```bash
./scripts/test.sh
SMOKE_TEST=1 ./scripts/test.sh
```

测试脚本会执行 Go 格式检查、`go vet`、单元测试、竞态检测、JavaScript 语法检查、飞牛网关下载检查、data-share 映射、监听参数解析和 FPK 启动冒烟测试。`SMOKE_TEST=1` 还会启动一个独立临时实例，验证初始管理员和密码设置流程。

## 目录

```text
cmd/        Go 服务入口
internal/   Go Web、鉴权、数据库和业务逻辑
docs/        API、HA、MCP、设计规范和截图
source/      页面模板与前端静态资源
packaging/   fnOS 应用包、Manifest、向导和运行资源
scripts/     构建、代码适配和测试脚本
dist/        构建产物
```

## 许可证与上游

- 许可证：[GNU GPL v3](LICENSE)
- 上游仓库：[XiGeMaX/Baby_tracker](https://github.com/XiGeMaX/Baby_tracker)
- 本项目为第三方飞牛 fnOS 适配工程，不是飞牛官方项目。
