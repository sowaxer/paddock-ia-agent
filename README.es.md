<div align="center">

<img src="build/icons/128x128.png" width="96" height="96" alt="">

# Paddock

**Todos tus agentes de IA. En una sola pantalla.**

Un tablero gratis y de código abierto para Linux que junta a Claude Code, Codex, Gemini y cualquier agente de terminal: ves quién trabaja, quién te necesita y quién terminó, y les hablás a uno o a todos.

<a href="https://github.com/sowaxer/paddock-ia-agent/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/sowaxer/paddock-ia-agent?style=flat-square&color=8A1C1C&label=release"></a>
<a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-0B0B0C?style=flat-square"></a>
<img alt="Linux" src="https://img.shields.io/badge/platform-Linux-0B0B0C?style=flat-square">
<a href="https://github.com/sowaxer/paddock-ia-agent/actions/workflows/test.yml"><img alt="Tests" src="https://img.shields.io/github/actions/workflow/status/sowaxer/paddock-ia-agent/test.yml?branch=main&style=flat-square&label=tests"></a>

<a href="https://paddock-ai-terminal.vercel.app">Sitio web</a> · <a href="https://github.com/sowaxer/paddock-ia-agent/releases/latest">Descargar</a> · <a href="#instalación">Instalar</a> · <a href="README.md">English</a>

<br><br>

<img src="docs/img/demo.webp" width="100%" alt="Paddock: seis agentes en un tablero; uno te necesita y con un clic abrís su terminal">

</div>

## Por qué Paddock

Paddock es un **monitor y un atajo, nunca el anfitrión**. Tus agentes corren en sus propias terminales: si Paddock se cae o se cierra, siguen corriendo. Con un clic en una tarjeta saltás a la terminal real.

No trae IA propia: cada agente usa el CLI que ya tenés instalado y con sesión iniciada, con tu suscripción o tu API key. Tus tableros, notas y ajustes quedan en tu compu; las pocas funciones opcionales que usan internet están en [Privacidad](#privacidad).

## Un vistazo

Cada imagen es la app real, con datos de ejemplo. En el [sitio web](https://paddock-ai-terminal.vercel.app) están en video.

<table>
<tr>
<td width="50%" valign="top"><img src="docs/img/board.webp" alt="Un tablero. Todos tus agentes."><br><b>Un tablero. Todos tus agentes.</b><br>Cada agente es una tarjeta con su nombre y su estado. Un clic y entrás a su ventana; Esc y volvés.</td>
<td width="50%" valign="top"><img src="docs/img/states.webp" alt="Mirá quién te está esperando."><br><b>Mirá quién te está esperando.</b><br>Cuatro estados, un punto: trabajando, te necesita, terminó o detenido. Lo que pide tu atención se destaca solo.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/talk.webp" alt="A uno, o a todos a la vez."><br><b>A uno, o a todos a la vez.</b><br>Escribí @nombre para hablarle a un agente. Escribí @team para mandar un solo mensaje a todo el grupo.</td>
<td width="50%" valign="top"><img src="docs/img/team.webp" alt="Que trabajen en equipo."><br><b>Que trabajen en equipo.</b><br>Conectalos para que se pasen lo que van haciendo. Uno coordina, los demás hacen su parte, y nadie se pisa.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/voice.webp" alt="Decilo, no lo escribas."><br><b>Decilo, no lo escribas.</b><br>Mantené la barra espaciadora, decí lo que necesitás y soltá. Paddock lo escribe y se lo manda al agente.</td>
<td width="50%" valign="top"><img src="docs/img/any-agent.webp" alt="Cualquier IA que uses."><br><b>Cualquier IA que uses.</b><br>Claude Code, Codex, Gemini o una terminal común. Quince más a un clic: Aider, OpenCode, Goose, Copilot…</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/spaces.webp" alt="Un espacio para cada proyecto."><br><b>Un espacio para cada proyecto.</b><br>Abrí un espacio limpio para el trabajo, la casa o el estudio, y ordenalo con un clic: 2 lado a lado, 4 o 6 en cuadrícula.</td>
<td width="50%" valign="top"><img src="docs/img/pit-wall.webp" alt="Mirá quién trabaja con quién."><br><b>Mirá quién trabaja con quién.</b><br>Un mapa muestra todos tus agentes y equipos, y cómo se conectan, de un vistazo.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/group.webp" alt="Abrí varios a la vez."><br><b>Abrí varios a la vez.</b><br>Tres o cuatro agentes juntos, ya agrupados como equipo.</td>
<td width="50%" valign="top"><img src="docs/img/asks-before-deleting.webp" alt="Pregunta antes de borrar."><br><b>Pregunta antes de borrar.</b><br>Si un agente va a borrar algo, primero te pregunta. Respondés desde el tablero y sigue.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/dock.webp" alt="Tus apps, a mano."><br><b>Tus apps, a mano.</b><br>Una barra con tus programas: navegador, notas, chat. Se encienden los que están abiertos y cualquiera abre con un clic.</td>
<td width="50%" valign="top"><img src="docs/img/add-app.webp" alt="Sumá cualquier app, con un clic."><br><b>Sumá cualquier app, con un clic.</b><br>El botón + muestra las apps que ya tenés, cada una con su ícono. Buscá, hacé clic y queda en tu barra.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/whiteboard.webp" alt="Notas y un lápiz."><br><b>Notas y un lápiz.</b><br>Pegá una nota o una lista al lado de un agente, o marcá con un círculo el que importa.</td>
<td width="50%" valign="top"><img src="docs/img/preview.webp" alt="Mirá lo que hacen."><br><b>Mirá lo que hacen.</b><br>Una página hecha en tu compu aparece en vivo en el tablero, al lado del agente que la hace.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/memory.webp" alt="Una memoria para todos."><br><b>Una memoria para todos.</b><br>Escribí una vez lo que tus agentes tienen que saber, para todo o para un proyecto. Cada agente nuevo puede arrancar con eso.</td>
<td width="50%" valign="top"><img src="docs/img/usage.webp" alt="Cuánto te queda del plan."><br><b>Cuánto te queda del plan.</b><br>Mirá cuánto usaste de tu plan de IA hoy y en la semana, y qué lo gasta.</td>
</tr>
</table>

## Instalación

Una línea, cualquier distro (elige solo el paquete: .deb, .rpm, paquete de Arch o AppImage):

```sh
curl -fsSL https://github.com/sowaxer/paddock-ia-agent/releases/latest/download/install.sh | sh
```

O bajá un paquete del [último release](https://github.com/sowaxer/paddock-ia-agent/releases/latest):

| Distro | Archivo | Instalar |
|---|---|---|
| Ubuntu, Linux Mint, Debian, Pop!_OS, Zorin | `paddock-terminal-dashboard-amd64.deb` | `sudo apt install ./paddock-terminal-dashboard-amd64.deb` (o doble clic) |
| Fedora, Nobara, RHEL | `paddock-terminal-dashboard-x86_64.rpm` | `sudo dnf install ./paddock-terminal-dashboard-x86_64.rpm` |
| openSUSE | `paddock-terminal-dashboard-x86_64.rpm` | `sudo zypper install --allow-unsigned-rpm ./paddock-terminal-dashboard-x86_64.rpm` |
| Arch, Manjaro, EndeavourOS, CachyOS | `PKGBUILD` | `makepkg -si` en la carpeta donde lo guardaste |
| Cualquier otra | `paddock-terminal-dashboard-x86_64.AppImage` | `chmod +x` y abrirlo (necesita `libfuse2`; sin eso, agregá `--appimage-extract-and-run`) |

Ajustes y datos quedan en `~/.config/paddock-terminal-dashboard`, se instale como se instale.

### Desde el código

```sh
npm install
npx electron-rebuild -f -w node-pty
npm start
```

Paquetes: `npm run dist` (AppImage), `npm run dist:todo` (AppImage, .deb, .rpm y .tar.gz). Un paquete armado en una distro muy nueva solo corre en distros igual de nuevas (node-pty se compila contra la glibc local): `npm run glibc` muestra qué pide cada archivo nativo. Los releases los arma `.github/workflows/release.yml` en Ubuntu 22.04 y los prueba en contenedores de Ubuntu, Debian, Fedora, openSUSE y Arch: subí un tag `v*` para publicar uno.

Instalación local para tu usuario, sin sudo (arma la app y la instala bajo `~/.local`):

```sh
npm run instalar
```

Esto copia la app a `~/.local/share/paddock-terminal-dashboard/app`, agrega los lanzadores `paddock-terminal-dashboard`, `paddock-run` y `paddock-tecla` en `~/.local/bin`, y crea una entrada de escritorio e íconos. Volver a correrlo reemplaza la instalación anterior. Para desinstalar, borrá esas rutas. El instalador no enlaza `paddock` en tu PATH; está dentro de la app instalada, en `~/.local/share/paddock-terminal-dashboard/app/resources/app.asar.unpacked/bin/paddock`.

Para poner `bin/` en el PATH (desde el código, o apuntando a la carpeta instalada de arriba):

```sh
export PATH="$PATH:/ruta/a/paddock/bin"   # agregalo a ~/.bashrc o ~/.zshrc
```

En fish: `fish_add_path /ruta/a/paddock/bin`. Asegurate de que `~/.local/bin` también esté en el PATH.

## Requisitos

Paddock corre en cualquier distro Linux x86_64 de 2022 en adelante (glibc 2.35 o más nueva): Ubuntu 22.04+, Linux Mint 21+, Debian 12+, Fedora 39+, openSUSE Leap 15.6 y Tumbleweed, Arch y familia (Manjaro, EndeavourOS, CachyOS), Pop!_OS, Zorin, elementary. Funciona en Wayland y X11, y en GNOME, KDE Plasma, Cinnamon, Xfce, MATE, Hyprland y Sway.

El tablero, sus consolas, la barra de órdenes, el pit wall, las notas y la voz funcionan en cualquier escritorio. El **control de ventanas** (tarjetas de agentes en otras terminales, saltar a su ventana, el dock de apps) depende de lo que permita el escritorio:

| Escritorio | Control de ventanas | Necesita |
|---|---|---|
| **Hyprland** | completo (además abre agentes en un workspace elegido y muestra ventanas en vivo) | `hyprctl` (viene con Hyprland); `grim` 1.5+ para las imágenes en vivo |
| **Sway** / i3 | sí | `swaymsg` (viene con Sway) |
| **KDE Plasma 6** (Wayland) | sí | `kdotool`, que viene dentro de los paquetes |
| **Cualquier sesión X11** (Linux Mint Cinnamon/MATE/Xfce, KDE o GNOME en X11...) | sí | `wmctrl` (el .deb lo instala) |
| **GNOME en Wayland** (Ubuntu, Fedora Workstation) | no: GNOME no deja que una app enfoque otras ventanas | Todo lo demás funciona; los agentes de afuera abren en una terminal común. Para tener control de ventanas, elegí "Ubuntu on Xorg" al iniciar sesión. |

Opcionales: **Claude Code** (`claude`) para agentes Claude con estado en vivo; **Python 3** para `paddock-run`; **playerctl** para "Now playing"; un emulador de terminal (`auto` elige el primero instalado: alacritty, kitty, ghostty, foot, wezterm, Konsole, GNOME Terminal, Ptyxis, Xfce Terminal, MATE Terminal, Tilix, Terminator, xterm); un llavero (GNOME Keyring, KWallet) para guardar cifradas las claves de voz y Notion.

## Uso

Abrí la app, iniciá agentes como siempre (o apretá **T**) y aparecen en el tablero. Usá la barra de órdenes para hablarles y un clic en la tarjeta para ir a su terminal.

Hacé clic derecho en un ícono del dock y elegí **Show on the board** para que cualquier app abierta (Spotify, un navegador, otro agente) sea un bloque en vivo del tablero; clic derecho en el bloque para devolverla al dock.

### Teclas del tablero (sin Super ni Ctrl)

Con el teclado en el tablero (no escribiendo en una terminal, campo, diálogo o la barra de órdenes), las teclas sueltas actúan sobre la tarjeta enfocada. Dentro de una terminal solo funcionan los atajos con Ctrl+Shift (más Ctrl T, Ctrl , y Ctrl Tab), así tu escritura nunca se secuestra.

| Teclas | Acción |
|---|---|
| T · Ctrl T | Claude Code nuevo en la carpeta actual, en segundo plano |
| Shift T | Shell nueva en la carpeta actual (terminal real, aparece como tarjeta Shell) |
| A · G · P | Panel de agentes · panel de grupo (varias terminales a la vez) · lápiz |
| Ctrl Shift T | Consola nueva con selector (agente y carpeta) |
| Flechas o H J K L | Enfocar la tarjeta más cercana (con Shift la mueve un paso) |
| Enter | Tarjeta de afuera: saltar a su terminal real. Consola: meter el teclado en su terminal |
| Q | Cerrar la tarjeta enfocada (pregunta antes; nunca cierra la app) |
| D · F | Modo foco (la tarjeta llena la ventana) · volver al tablero. Shift F agranda una tarjeta |
| 1...9 | Enfocar la tarjeta número n. Tab y Shift Tab: siguiente y anterior |
| N · O | Próxima tarjeta que te necesita · próxima tarjeta de afuera que te necesita |
| Ctrl K · Ctrl Shift E | Buscar todo (paleta de comandos; Ctrl Shift E también dentro de una terminal) |
| / · Ctrl Shift B | Barra de órdenes |
| M | Muro de boxes (Pit wall) |
| 0 · + · - | Encuadrar todo · zoom |
| Ctrl G | Agrupar las consolas seleccionadas en un equipo |
| Ctrl W | Cerrar la consola enfocada |
| Ctrl Tab | Próximo workspace |
| Ctrl Shift Esc | De una consola de vuelta al tablero |
| Ctrl , | Ajustes |
| ? | Todos los atajos |
| Mantener Space | Dictado (fuera de una terminal) |

Atajos que también funcionan dentro de una terminal (Ctrl Shift): Ctrl Shift F (modo foco), Ctrl Shift T (selector), Ctrl Shift H J K L o flechas (tarjeta más cercana), Ctrl Shift 1…9 (tarjeta n), Ctrl Shift O (tarjeta de afuera que te necesita), Ctrl Shift N, Ctrl Shift M. En una tarjeta de afuera, PgUp PgDn desplazan su vista en vivo. `paddock jump` y `paddock back` hacen lo mismo desde cualquier terminal.

El selector (Ctrl Shift T) tiene un interruptor **Inside Paddock**: activado, Claude Code se abre como consola dentro del tablero en vez de una terminal real. En Settings, **Agents workspace** (auto o un número) elige dónde se abren las terminales de afuera.

### Teclas de Hyprland

Cuando la app es la ventana enfocada, Hyprland no le pasa las teclas `Super`. Enlazalas con un snippet de Hyprland a `paddock key`, que actúa sobre el tablero que está corriendo y sale con 0 si lo manejó, 1 si no (por ejemplo no hay tarjeta en esa dirección) y 2 si la app no está abierta, así el bind puede caer en la acción propia de Hyprland:

```
bind = SUPER, left, exec, sh -c '/ruta/a/paddock key focus left || hyprctl dispatch movefocus l'
```

| Comando | Teclas sugeridas |
|---|---|
| `paddock key focus <dir>` | Super + flechas |
| `paddock key move <dir>` | Super Shift + flechas |
| `paddock key close` | Super Q |
| `paddock key full` | Super D |
| `paddock key new` | Super Return |
| `paddock key jump` | Super Shift Return |

## Todas las funciones

**Espejo de lo que corre en tu compu**
- Las sesiones de Claude Code en cualquier terminal aparecen como tarjetas: número, nombre, carpeta, estado (Working, Needs you, Ready) y una vista en vivo de solo lectura armada desde la transcripción de la sesión (tus pedidos, el texto de Claude, una línea por herramienta y un bloque resaltado cuando pregunta algo o pide un permiso).
- Las tarjetas de agentes iniciados con `paddock-run` (todos los que abre Paddock) tienen una línea abajo para escribirle al agente sin salir del tablero: Enter envía, ↑ / ↓ traen lo que ya mandaste, una imagen pegada o archivos soltados entran como rutas y el micrófono dicta. Cuando el agente pide permiso o hace una pregunta, se responde con botones en la tarjeta. Shift+Enter escribe varias líneas. Las tarjetas grandes muestran qué le pediste y qué hace ahora, y cada tarjeta muestra cuánto contexto usa (ctx %). El clic en una notificación de «te necesita» abre esa tarjeta.
- `@all texto` en la barra de órdenes le manda lo mismo a todas las consolas y a todos los agentes de afuera que reciben órdenes.
- Las terminales comunes (shells) aparecen como tarjetas "Shell" (título de la ventana, carpeta, workspace), sin vista en vivo.
- Las tarjetas se agrupan por proyecto: una tarjeta nueva se ubica junto a las del mismo proyecto (raíz git o carpeta). Las posiciones que fijás arrastrando se guardan y nunca se mueven solas.
- Clic en una tarjeta (encabezado o cuerpo) para saltar a su terminal real y maximizarla. Arrastrar la mueve. Doble clic en el nombre lo renombra. `paddock back` te devuelve al tablero.
- Cada agente tiene además un nombre corto inventado (Kira, Vex, Nox...), estable por sesión, y un encabezado que dice en qué está trabajando.

**Barra de órdenes**
- Escribí `@nombre` (o `@equipo`) y un texto para mandarle una orden a ese agente. Funciona con agentes iniciados con `paddock-run`; las demás tarjetas son de solo lectura y la barra lo avisa.
- Si el destino te está preguntando algo (Needs you), la barra contesta: un dígito 1-9, o `y` / `n`, se envía como una sola tecla sin Enter; cualquier otro texto se escribe y se envía.

**Abrir agentes sin salir de lo que hacés**
- Con **T** (o Ctrl T) se abre Claude Code en una terminal nueva en segundo plano, sin robar el foco. Aparece enseguida una tarjeta "Starting..." que se convierte en la tarjeta real cuando Claude registra la sesión.
- Si preferís, los agentes nuevos también pueden abrirse dentro del tablero como consolas (terminales reales con xterm.js y node-pty).

**Dock de apps**
- Una fila de íconos abajo a la izquierda: encendido si la app corre, apagado si no, con una insignia de workspace. La primera vez sugiere las apps comunes que ya tenés instaladas (navegadores, VS Code, Discord, Slack, Telegram, Spotify, Obsidian); la lista se edita en Settings › Apps.
- Cualquier otra app con una ventana abierta aparece sola en el dock, con el ícono tomado de su archivo `.desktop`.
- Clic en un ícono: una app oculta se trae al workspace actual, una abierta se enfoca donde está, una cerrada se lanza. `paddock back` (o tu propio atajo) la devuelve.
- **Bloques en el tablero:** una app puede vivir en el tablero como un bloque, al lado de tus agentes, con una imagen en vivo de su ventana (necesita `grim` 1.5+). Clic y la app viene a vos. Se activa en cualquier app con "Board block" en Settings (App icons). Mientras está abierta, una app bloque no sale en el dock.
- **Sonando ahora:** mientras algo suena, el comienzo del dock de apps muestra tapa, tema y anterior / pausa / siguiente; un clic ahí (o Widgets › Now playing) pone una tarjeta grande con artista y avance. Sirve para lo que esté sonando (Spotify, un navegador, mpv: cualquier reproductor MPRIS, vía `playerctl`).
- Cuando aparece una tarjeta nueva fuera de la vista (un agente, una terminal, un bloque de app), una pastilla chica en el borde apunta hacia ella; un clic te lleva.
- **Preview:** una tarjeta en vivo de una página servida en esta compu (`localhost`, `127.0.0.1` o `[::1]`, cualquier puerto) o de un archivo `.html` local (escribí `~/sitio/index.html` o tocá Open file…; se recarga sola cuando cambia un archivo de su carpeta), con campo de dirección, Back, Reload, abrir en el navegador y el inspector (DevTools). Cuando una consola imprime una dirección local (`Local: http://localhost:5173/`) o un archivo `.html` que existe, su encabezado ofrece "Preview :5173" (nada se abre solo); un agente puede abrir una con `paddock preview 5173` o `paddock preview sitio/index.html`. Una preview abierta desde una consola queda unida a ella con un hilo rojo. Se agrega desde el menú del clic derecho o el cajón de widgets. Otras direcciones se rechazan; los links a internet se abren en tu navegador.

**Widgets y tu propia pantalla**
- Un cajón en el borde derecho pone widgets en el tablero: Agents (quién te necesita, quién trabaja; un clic salta), Git (rama, cambios, últimos commits), Focus (tu única cosa de hoy), Countdown, Clock (cualquier zona horaria, 12/24 h), Timer, Calendar, System y Network. Cada uno tiene sus opciones (el botón ⋯ o clic derecho) y crece con su tarjeta.
- **Customize** (el pincel): escondé cualquier bloque, reordená herramientas y botones, y arrastrá las barras flotantes (Spaces, dock, barra de órdenes, zoom, atajos) a donde quieras; nunca quedan una encima de otra.
- **Perfiles:** guardá la pantalla como "Code", "Study" o lo que quieras y cambiá con un clic (o clic derecho en el pincel).
- Una bienvenida corta la primera vez (bóveda, agentes, cuánto querés en pantalla, widgets de inicio) y un recorrido guiado que se repite desde Shortcuts (`?`).
- Agregá, quitá o desactivá íconos en Settings (App icons).

**Tablero y consolas**
- Lienzo infinito con desplazamiento, pellizco y zoom con la rueda, workspaces como pestañas, presets.
- Consolas: Claude Code, Codex, Gemini y Shell vienen listos. **Add agent…** en el selector agrega un agente de terminal conocido con un clic (GitHub Copilot CLI, Aider, OpenCode, Amp, Factory Droid, Cline, Kilo Code, Qwen Code, Kimi Code, Crush, Auggie, Kiro CLI, Mistral Vibe, Goose, Freebuff) y muestra su comando oficial de instalación si falta; cualquier otro es tu propio comando en Settings. El estado sale de los hooks propios de Claude por sesión (tu configuración global de Claude no se toca) o de la salida de la terminal en los otros agentes. Las sesiones vuelven al reabrir la app.
- Equipos (seleccionar consolas con Shift, Ctrl G), muro de boxes (Pit wall) (**M**), consolas orquestadoras que manejan otras consolas con `paddock`, traspaso entre consolas y loops (repetir una instrucción cada N minutos, cuando está Ready o ante un patrón; el tope de rondas es obligatorio).
- Pizarra opcional: notas, listas, kanban, lápiz, imágenes (activá "Show whiteboard tools" en Settings), diagramas de repos exportables a PNG o `.excalidraw`, y una nube de notas de una bóveda de Obsidian o de cualquier carpeta de `.md`.
- Medidor del plan de Claude (uso de 5 horas y semanal), gráfico de tokens leído de tus logs locales, perfiles para dos cuentas del mismo CLI y un chip de Git por consola (Pull, Commit, Push, siempre con confirmación).
- Notas de memoria y dictado (mantené **Space** fuera de una terminal; el transcriptor es un comando local o tu propia clave compatible con OpenAI, guardada cifrada).

## Línea de comandos

`paddock` habla con la app en ejecución. `send`, `read`, `create`, `wait`, `preview` y `list` se corren desde una consola del tablero (la app define `PADDOCK_SOCKET`); el resto funciona desde cualquier terminal mientras la app esté abierta.

```
paddock list                                   consolas conectadas a esta
paddock send @nombre|@equipo "texto"           escribe una orden y aprieta Enter (usá -- antes de un texto que empiece con guion)
paddock read @nombre [--lines 60]              últimas líneas de una consola como texto plano (1-500)
paddock create <agente> [--folder X] [--name Y] abre una consola nueva, conectada a vos
paddock wait @nombre [--timeout 600]           espera hasta Ready o Needs you (1-3600 s)
paddock preview <url|puerto|archivo>           muestra una página local (5173, localhost:3000/app…) o un .html en una Preview unida a vos
paddock dictate "texto"                        pone el texto en la barra de órdenes sin enviarlo
paddock dictate --send "texto"                 lo envía solo a la tarjeta enfocada
paddock dictate --send @nombre|@equipo "texto" lo envía a esa consola o equipo
paddock outside                                sesiones de Claude de afuera: número, estado, workspace, carpeta
paddock jump [n]                               salta a la sesión de afuera n y la maximiza (sin n: la próxima que te necesita)
paddock back                                   des-maximiza lo que maximizó la app y vuelve a la app
paddock key focus|move <left|right|up|down>    enfoca / mueve la tarjeta enfocada del tablero
paddock key close|full|new|jump                cierra tarjeta, modo foco, Claude Code nuevo, salta a su terminal
```

La mayoría de los comandos aceptan `--json`. Definí `PADDOCK_CLAUDE_DIR` si tu carpeta de Claude no es `~/.claude`.

`paddock-run <comando> [args]` (Python 3) corre un comando en su propia pty dentro de la terminal en la que estás, de forma totalmente transparente (modo raw, tamaño, señales, código de salida). Además escucha en un socket unix privado (`$XDG_RUNTIME_DIR/paddock-run/<pid>.sock`, carpeta con permisos 0700, socket 0600) para que el tablero pueda escribirle órdenes. No necesita la app: si la app está cerrada, el agente sigue corriendo.

```sh
paddock-run claude
```

Los agentes iniciados así muestran una insignia "orders" en su tarjeta; los demás muestran "read-only".

## Configuración

Los ajustes (Ctrl ,) se guardan en `~/.config/paddock-terminal-dashboard/ajustes.json` (o bajo `$XDG_CONFIG_HOME`). Opciones principales: cómo se abren los agentes nuevos (afuera o dentro del tablero), el workspace de agentes (auto o un número), el emulador de terminal, las clases de ventana de terminal que se tratan como tarjetas Shell, los íconos del dock, las herramientas de pizarra, los agentes, el color de acento y el transcriptor. La disposición del tablero y otro estado viven en la misma carpeta.

## Privacidad

No hay servidor, ni cuenta, ni analíticas, ni actualizaciones automáticas. Paddock nunca manda tu código, tus prompts ni tus notas a ningún lado.

**Qué lee en tu máquina:** los logs de sesión de Claude Code (`~/.claude/projects`) para la vista en vivo y el gráfico de tokens, tu bóveda de Obsidian o carpeta de notas (solo si elegís una), `git status` / `git log` de las carpetas que abrís, la lista de ventanas de Hyprland, y los números del sistema que muestra el widget System (`/proc`, `/sys`).

**Qué escribe:** solo su propia carpeta, `~/.config/paddock-terminal-dashboard` (ajustes, tablero, presets, imágenes pegadas, notas de memoria). Los hooks de Claude se pasan por sesión; tus ajustes globales de Claude no se tocan. Borrá esa carpeta y la app se olvida de todo.

**Red, y solo en estos casos:**
- **Dictado**, si lo configurás con una API (compatible con OpenAI). El audio va a la URL que escribiste. Un comando local no usa red.
- **Sonando ahora** descarga la tapa que informa tu reproductor (por ejemplo, del servidor de imágenes de Spotify). Sin `playerctl`, o sin nada sonando, no se descarga nada.
- Las **tarjetas Preview** cargan solo páginas servidas en esta compu (`localhost`, `127.0.0.1`, `[::1]`). Corren en su propia sesión en memoria (se borra al cerrar la app), sin Node, sin preload, con sandbox, y con todos los permisos (cámara, micrófono, ubicación, notificaciones) negados; nunca descargan archivos. Si la página navega o abre una ventana hacia otra dirección, no se carga en la tarjeta: los links http(s) van a tu navegador y el resto se descarta. Lo que la página misma carga (scripts, fuentes) depende de la página, como en tu navegador. Un `.html` local no se abre desde `file://`: su carpeta recibe un origen privado propio que solo sirve los archivos de esa carpeta (sin `../` ni enlaces simbólicos que salgan), y todo pedido `file://` de una preview se rechaza. Ni el disco entero ni tu carpeta personal pueden ser la carpeta de una página.
- Los links que tocás se abren en tu propio navegador.

**Claves:** la clave de la API de dictado se cifra con el llavero del sistema (Electron `safeStorage`) en `~/.config/paddock-terminal-dashboard/voice-key.bin`, se queda en el proceso principal y nunca se vuelve a mostrar. Las CLIs de agentes guardan sus propios logins; Paddock no los ve.

## Desarrollo

```sh
npm install
npx electron-rebuild -f -w node-pty
npm start
npm test            # tests unitarios (el de paddock-run necesita Python 3)
npm run captura     # chequeo de punta a punta sin ventana, con capturas
```

Electron, xterm.js, node-pty y three.js; sin framework de frontend. El proceso principal está en `main/`, la página en `renderer/`, y `preload.js` es el único puente entre ambos (aislamiento de contexto activado).

## Licencia

MIT, Copyright (c) 2026 Vurix Research. Ver [LICENSE](LICENSE).

Fuentes incluidas: Mona Sans (GitHub) y JetBrains Mono, ambas con licencia SIL Open Font License 1.1 (`renderer/fuentes/`).
