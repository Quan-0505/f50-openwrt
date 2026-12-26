#!/bin/sh
# Integrate LuCI Vantage theme and dashboard into the OpenWrt rootfs and set it as default.
set -eu
[ "$#" = 1 ] || { echo "Usage: $0 ROOTFS" >&2; exit 2; }
root=$(cd "$1" && pwd)
top=$(cd "$(dirname "$0")/.." && pwd)
[ "$root" != / ] && [ -d "$top/openwrt/vantage-overlay" ]

cp -a "$top/openwrt/vantage-overlay/." "$root/"
chown -R 0:0 \
  "$root/www/luci-static/vantage" \
  "$root/www/luci-static/resources/menu-vantage.js" \
  "$root/www/luci-static/resources/vantage-theme" \
  "$root/usr/share/ucode/luci/template/themes/vantage" \
  "$root/usr/share/rpcd/acl.d/luci-theme-vantage.json" \
  "$root/etc/config/vantage_theme" 2>/dev/null || true

# Verify Vantage static assets exist before switching default theme to prevent blank LuCI pages
test -s "$root/www/luci-static/vantage/vantage.css"
test -s "$root/usr/share/ucode/luci/template/themes/vantage/header.ut"

# Register Vantage theme and set as default in /etc/config/luci
chroot "$root" /sbin/uci set luci.themes.Vantage='/luci-static/vantage'
chroot "$root" /sbin/uci set luci.main.mediaurlbase='/luci-static/vantage'
chroot "$root" /sbin/uci commit luci
