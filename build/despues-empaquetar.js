// electron-builder afterPack (Linux): the app's executable becomes a small sh launcher and Electron moves to `<name>.bin`.
// Why: on Ubuntu 24.04+ (and Mint 22+, based on it) AppArmor blocks the user namespaces Chromium's sandbox needs. The .deb/.rpm
// install an AppArmor profile (build/apparmor-profile.tpl, attached to both names), so there the sandbox stays on. The AppImage
// and the .tar.gz cannot install one, and their chrome-sandbox cannot be setuid, so only in that case the launcher adds --no-sandbox
// (the app would not start otherwise). Every other distro (Fedora, Arch, openSUSE, Debian...) is untouched.
const fs = require('fs');
const path = require('path');

const lanzador = (exe) => `#!/bin/sh
# Paddock launcher (see build/despues-empaquetar.js). Runs ${exe}.bin, adding --no-sandbox only where the system forbids the sandbox.
AQUI=$(dirname "$(readlink -f "$0")")
REAL="$AQUI/${exe}.bin"
[ -n "$ELECTRON_RUN_AS_NODE" ] && exec "$REAL" "$@"
if [ "$(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null)" = 1 ] || [ "$(cat /proc/sys/kernel/unprivileged_userns_clone 2>/dev/null)" = 0 ]; then
  if [ ! -e "/etc/apparmor.d/${exe}" ] && ! { [ -u "$AQUI/chrome-sandbox" ] && [ "$(stat -c %u "$AQUI/chrome-sandbox" 2>/dev/null)" = 0 ]; }; then
    exec "$REAL" --no-sandbox "$@"
  fi
fi
exec "$REAL" "$@"
`;

module.exports = async (ctx) => {
  if (ctx.electronPlatformName !== 'linux') return;
  const exe = ctx.packager.executableName;
  const real = path.join(ctx.appOutDir, exe);
  const bin = real + '.bin';
  if (!fs.existsSync(bin)) fs.renameSync(real, bin);
  fs.writeFileSync(real, lanzador(exe), { mode: 0o755 });
  fs.chmodSync(real, 0o755);
};
module.exports.lanzador = lanzador;
