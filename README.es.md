# Paddock

Un tablero de escritorio para Linux que muestra todos tus agentes de IA de terminal (Claude Code, Codex, Gemini y otros) en una sola pantalla.

[![Release](https://img.shields.io/github/v/release/vurix-research/paddock-ia-agent?style=flat-square&label=release)](https://github.com/vurix-research/paddock-ia-agent/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-black?style=flat-square)](LICENSE)

[English](README.md)

## Demo

![Paddock: seis agentes en un tablero; uno te necesita y con un clic abrís su terminal](docs/img/demo.webp)

Las imágenes y la lista completa de funciones están en el [README en inglés](README.md).

## Instalación

Una línea para cualquier distro x86_64. Elige el paquete correcto (.deb, .rpm, un paquete de Arch armado con el PKGBUILD del release, o la AppImage):

```sh
curl -fsSL https://github.com/vurix-research/paddock-ia-agent/releases/latest/download/install.sh | sh
```

O bajá un paquete del [último release](https://github.com/vurix-research/paddock-ia-agent/releases/latest):

| Distro | Archivo | Instalar |
|---|---|---|
| Ubuntu, Linux Mint, Debian, Pop!_OS, Zorin | `paddock-terminal-dashboard-amd64.deb` | `sudo apt install ./paddock-terminal-dashboard-amd64.deb` |
| Fedora, Nobara, RHEL | `paddock-terminal-dashboard-x86_64.rpm` | `sudo dnf install ./paddock-terminal-dashboard-x86_64.rpm` |
| openSUSE | `paddock-terminal-dashboard-x86_64.rpm` | `sudo zypper install --allow-unsigned-rpm ./paddock-terminal-dashboard-x86_64.rpm` |
| Arch, Manjaro, EndeavourOS, CachyOS | `PKGBUILD` | `makepkg -si` en la carpeta donde lo guardaste |
| Cualquier otra | `paddock-terminal-dashboard-x86_64.AppImage` | `chmod +x` y ejecutala (necesita `libfuse2`, o agregá `--appimage-extract-and-run`) |

Desde el código:

```sh
npm install
npx electron-rebuild -f -w node-pty
npm start
```

## Por qué existe

Con varios agentes de terminal a la vez, hay que ir de ventana en ventana para ver cuál te está esperando. Paddock los pone a todos en un tablero y te dice quién trabaja, quién te necesita y quién terminó.

Es un monitor y un atajo, no el anfitrión. Los agentes corren en sus propias terminales; si Paddock se cierra o se cae, siguen corriendo. Un clic en una tarjeta te lleva a la terminal real.

## Costo

Paddock es gratis y con licencia MIT. No trae IA propia: cada agente es el CLI que ya tenés instalado y con sesión iniciada, con tu suscripción o tu API key.

No hay servidor, cuenta, analíticas ni actualización automática. Ajustes y tableros quedan en `~/.config/paddock-terminal-dashboard`. El único uso de red es opcional: dictado con una API compatible con OpenAI que vos configurás, sincronización con Notion si la elegís, y la portada del tema que está sonando. Detalle en [SECURITY.md](SECURITY.md#privacy).

## Requisitos

- Linux x86_64 con glibc 2.35 o más nueva (Ubuntu 22.04+, Linux Mint 21+, Debian 12+, Fedora 39+, openSUSE Leap 15.6 y Tumbleweed, Arch y derivadas).
- Wayland o X11.
- Opcional: Claude Code para el estado en vivo de los agentes, Python 3 para `paddock-run`, `playerctl` para la tarjeta Now playing, un llavero del sistema para guardar las API keys cifradas.

El tablero funciona en cualquier escritorio. El control de ventanas (tarjetas de agentes en otras terminales, saltar a su ventana, la barra de apps) depende del escritorio:

| Escritorio | Control de ventanas |
|---|---|
| Hyprland | Completo (`hyprctl`; `grim` 1.5+ para imágenes en vivo de ventanas) |
| Sway / i3 | Sí (`swaymsg`) |
| KDE Plasma 6 (Wayland) | Sí (`kdotool`, incluido) |
| Cualquier sesión X11 | Sí (`wmctrl`) |
| GNOME en Wayland | No; GNOME no deja que una app enfoque otras ventanas |

## Uso

Abrí Paddock y arrancá tus agentes como siempre, o apretá **T** para una sesión nueva de Claude Code. Las sesiones de Claude Code en otras terminales aparecen en el tablero como tarjetas. Un clic en una tarjeta te lleva a su terminal; con la barra de órdenes (`/`) mandás `@nombre texto`. Apretá `?` para ver todos los atajos.

Los agentes iniciados con `paddock-run` aceptan órdenes desde el tablero:

```sh
paddock-run claude
```

El comando `paddock` habla con la app abierta (`paddock list`, `paddock send`, `paddock jump`, `paddock back`, `paddock key ...`). Ejecutá `paddock` sin argumentos para ver la lista completa.

## Licencia

MIT, Copyright (c) 2026 Vurix Research. Ver [LICENSE](LICENSE).

Fuentes incluidas: Mona Sans y JetBrains Mono, bajo la SIL Open Font License 1.1 (`renderer/fuentes/`).
