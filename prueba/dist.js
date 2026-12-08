// `npm run dist`: builds the Linux packages (AppImage) with electron-builder.
// The builder cache lives in .cache-builder/ and Electron comes from node_modules (no download).
// `npm run dist:deb` also builds the .deb (needs fpm and libcrypt.so.1 on the system).
// `npm run dist:dir` builds only the unpacked app (dist/linux-unpacked) for a quick check.
const path = require('path');
const { spawnSync } = require('child_process');
const RAIZ = path.join(__dirname, '..');
const soloCarpeta = process.argv.includes('--dir'), conDeb = process.argv.includes('--deb');
const extra = process.argv.slice(2).filter((a) => a !== '--dir' && a !== '--deb');
const bin = path.join(RAIZ, 'node_modules', '.bin', 'electron-builder');
const args = ['--linux', ...(soloCarpeta ? ['--dir'] : conDeb ? ['AppImage', 'deb'] : ['AppImage']), `--config.electronDist=${path.join(RAIZ, 'node_modules', 'electron', 'dist')}`, `--config.electronVersion=${require('electron/package.json').version}`, ...extra];
const r = spawnSync(bin, args, { cwd: RAIZ, stdio: 'inherit', env: { ...process.env, ELECTRON_BUILDER_CACHE: path.join(RAIZ, '.cache-builder'), USE_SYSTEM_FPM: process.env.USE_SYSTEM_FPM || '' } });
process.exit(r.status === null ? 1 : r.status);
