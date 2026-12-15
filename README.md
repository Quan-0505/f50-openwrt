<div align="center">

# F50 · OpenWrt

**中兴 F50（MU300）5G 随身路由器固件 · WireGuard · Cloudflare DDNS**

[![OpenWrt](https://img.shields.io/badge/OpenWrt-25.12.6-orange?style=flat-square)](https://openwrt.org/)
[![Linux](https://img.shields.io/badge/Linux-6.18.67-blue?style=flat-square)](https://github.com/dikeckaan/mu300-linux/releases/tag/v2026.12.13.1)
[![Release](https://img.shields.io/badge/Release-v2026.12.15.2-informational?style=flat-square)](https://github.com/Quan-0505/f50-openwrt/releases/tag/v2026.12.15.2)
[![Downloads](https://img.shields.io/github/downloads/Quan-0505/f50-openwrt/total?style=flat-square)](https://github.com/Quan-0505/f50-openwrt/releases)

[固件下载](#downloads) · [离线升级](#upgrade) · [实机验证](#validation) · [配置与构建](#build) · [上游文档](README.upstream.md)

</div>

---

## 功能特性

- **OpenWrt 25.12.6 + Linux 6.18.67**：基于 [MU300 Linux v2026.12.13.1](https://github.com/dikeckaan/mu300-linux/releases/tag/v2026.12.13.1)，沿用上游已验签内核与 `mu300-update`，包含 uid 1001 属主修复、IPv6-only 蜂窝承载、充电开机基带恢复、F50 USB3 CC 方向、sipa-v3 DMA 与 fw4 flowtable 等上游更新。
- **WireGuard**：内核已内建支持（`CONFIG_WIREGUARD=y`），镜像包含 `wireguard-tools` 与 `luci-proto-wireguard`，可配置公网 IPv6 多站点互联。
- **Vantage 主题与仪表盘（默认）**：内置 `luci-theme-vantage`、`luci-app-vantage`（含网络路径拓扑与实时仪表盘）及简体中文语言包，并保留 `Aurora` 与 `Bootstrap` 可随时切换。
- **内嵌式 daed 面板**：镜像包含基于 [DaedNext](https://github.com/ksong008/DaedNext) 的 ARM64 Rust daed 3.2.4、Web 面板与 Geo 数据，LuCI「服务 → daed」页直接内嵌显示 `:2023` 面板（顶部保留刷新与新标签页打开按钮）。全新安装默认不启动；配置好后可在 SSH 运行 `/etc/init.d/daed enable` 和 `/etc/init.d/daed start`。
- **Cloudflare DDNS**：预装 LuCI 动态 DNS、Cloudflare 支持和简体中文包。DDNS 默认关闭，启用前需填写自己的域名和凭据。

<a id="downloads"></a>

## 固件下载

当前版本：[v2026.12.15.2](https://github.com/Quan-0505/f50-openwrt/releases/tag/v2026.12.15.2) · **未签名预发布** · 适用中兴 F50（MU300 / UMS9620）。

将 Release 中的全部 5 个文件下载至同一目录即可直接交给 `mu300-update` 离线升级：

- `mu300-openwrt-luci-rootfs.tar.gz`（OpenWrt 25.12.6 + LuCI + Vantage 主题/仪表盘 + WireGuard + Cloudflare DDNS + 内嵌 daed 3.2.4）
- `mu300-openwrt-luci-rootfs.manifest.gz`
- `mu300-kernel-6.18.tar.gz`（上游已验签 Linux 6.18.67，内建 WireGuard 与 BTF/BPF JIT）
- `mu300-update`
- `SHA256SUMS`

它们是离线更新文件，不是 Magisk 安装包。

<a id="upgrade"></a>

## 离线升级

以下流程用于**已经运行 MU300 OpenWrt LuCI 的 F50**。首次安装请先阅读[上游安装文档](README.upstream.md)。

> 若当前设备运行的是上游 `v2026.12.07.1` 或 `v2026.12.08.x`（存在 uid 1001 属主问题），升级前先在 SSH 执行一次：
> ```sh
> find /etc /opt /usr /lib /bin /sbin /www /root \( -user 1001 -o -group 1001 \) -exec chown -h 0:0 {} +
> ```

1. 备份设备配置，保持供电和 USB 连接。将 Release 的全部文件复制到 F50 的同一目录（如 `/tmp/f50-update`）。
2. 在 F50 的 SSH 终端核对校验值：
   ```sh
   cd /tmp/f50-update
   sha256sum -c SHA256SUMS
   ```
3. 确认可用空间足够后（如空间不足可先 `mu300-update clean` 清理更早的旧版本），执行离线升级并按提示重启：
   ```sh
   mu300-update apply --from "$PWD" --unsigned
   ```

若需回退系统，使用 `mu300-update rollback`，按提示重启即可。

<a id="validation"></a>

## 实机验证

`v2026.12.15.2` 已在一台 F50 上从 `v2026.12.08.1` 修复 uid 1001 后完成离线无损升级。重启后内核为 `6.18.67`，镜像版本 `v2026.12.15.2`，系统目录 `uid 1001` 残留为 `0`；USB SSH、LuCI `daed` 菜单、`daed 3.2.4`、Cloudflare IPv6 DDNS 均正常拉起并保留全部既有配置；WireGuard 到多台对端站点均双向握手并实测 ping 互通。设备保留上一版本供 `mu300-update rollback` 回退。

<a id="build"></a>

## 配置与构建

- [WireGuard 与 DDNS 配置](docs/f50-wireguard-ddns.md)：站点互联、IPv6 端点与 Cloudflare 设置。
- [构建配方](openwrt/build-rootfs.sh) · [上游构建文档](docs/BUILD.md)：OpenWrt 包由镜像配方选入。当前预发布在上游已验签的 LuCI 镜像中加入 DDNS 包后重新封装；[daed 集成脚本](tools/f50-add-daed.sh) 从固定校验值的 [ARM64 发布包](https://github.com/Quan-0505/rust-daed/releases/tag/v3.2.4) 加入程序和 Web 资源。daed 的[对应源码及许可证](https://github.com/Quan-0505/rust-daed/tree/v3.2.4)见原仓库。

## 上游与许可证

感谢 [dikeckaan/mu300-linux](https://github.com/dikeckaan/mu300-linux) 的设备支持、内核和工具。完整原版说明见 [README.upstream.md](README.upstream.md)，许可见 [LICENSE](LICENSE)。
