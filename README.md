<div align="center">

<img src="build/icons/128x128.png" width="96" height="96" alt="">

# Paddock

**All your AI agents. On one screen.**

A free, open source board for Linux that brings Claude Code, Codex, Gemini and any terminal agent together: see who is working, who needs you and who is done, and talk to one or to all of them.

<a href="https://github.com/sowaxer/paddock-ia-agent/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/sowaxer/paddock-ia-agent?style=flat-square&color=8A1C1C&label=release"></a>
<a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-0B0B0C?style=flat-square"></a>
<img alt="Linux" src="https://img.shields.io/badge/platform-Linux-0B0B0C?style=flat-square">
<a href="https://github.com/sowaxer/paddock-ia-agent/actions/workflows/test.yml"><img alt="Tests" src="https://img.shields.io/github/actions/workflow/status/sowaxer/paddock-ia-agent/test.yml?branch=main&style=flat-square&label=tests"></a>

<a href="https://paddock-ai-terminal.vercel.app">Website</a> · <a href="https://github.com/sowaxer/paddock-ia-agent/releases/latest">Download</a> · <a href="#installation">Install</a> · <a href="README.es.md">Español</a>

<br><br>

<img src="docs/img/demo.webp" width="100%" alt="Paddock: six agents on one board; one needs you and a click opens its terminal">

</div>

## Why Paddock

Paddock is a **monitor and a shortcut, never the host**. Your agents run in their own terminals; if Paddock crashes or is closed, they keep running. Click a card and you jump to the real terminal.

It ships no AI of its own: every agent uses the CLI you already have installed and logged in, with your own subscription or API key. Your boards, notes and settings stay on your machine; the few optional features that go online are listed under [Privacy](#privacy).

## A closer look

Every picture is the real app with sample data. The [website](https://paddock-ai-terminal.vercel.app) shows them as short videos.

<table>
<tr>
<td width="50%" valign="top"><img src="docs/img/board.webp" alt="One board. All your agents."><br><b>One board. All your agents.</b><br>Each agent is a card with its name and state. One click and you are inside its window; press Esc and you are back.</td>
<td width="50%" valign="top"><img src="docs/img/states.webp" alt="See who is waiting on you."><br><b>See who is waiting on you.</b><br>Four states, one dot: busy, needs you, done or stopped. Whatever needs your attention stands out on its own.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/talk.webp" alt="To one, or to all at once."><br><b>To one, or to all at once.</b><br>Type @name to talk to one agent. Type @team to send one message to the whole group.</td>
<td width="50%" valign="top"><img src="docs/img/team.webp" alt="Let them work as a team."><br><b>Let them work as a team.</b><br>Connect them so they pass along what they are doing. One coordinates, the others do their part, and nobody collides.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/voice.webp" alt="Say it, do not type it."><br><b>Say it, do not type it.</b><br>Hold the space bar, say what you need and let go. Paddock writes it down and sends it to the agent.</td>
<td width="50%" valign="top"><img src="docs/img/any-agent.webp" alt="Any AI you use."><br><b>Any AI you use.</b><br>Claude Code, Codex, Gemini or a plain terminal. Fifteen more are one click away: Aider, OpenCode, Goose, Copilot…</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/spaces.webp" alt="A space for each project."><br><b>A space for each project.</b><br>Open a clean space for work, home or study, and arrange it in one click: 2 side by side, 4 or 6 in a grid.</td>
<td width="50%" valign="top"><img src="docs/img/pit-wall.webp" alt="See who works with whom."><br><b>See who works with whom.</b><br>A map shows every agent and every team, and how they connect, at a glance.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/group.webp" alt="Open several at once."><br><b>Open several at once.</b><br>Three or four agents together, already grouped as a team.</td>
<td width="50%" valign="top"><img src="docs/img/asks-before-deleting.webp" alt="It asks before deleting."><br><b>It asks before deleting.</b><br>If an agent is about to delete something, it asks you first. You answer from the board and it goes on.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/dock.webp" alt="Your apps, close at hand."><br><b>Your apps, close at hand.</b><br>A dock with your programs: browser, notes, chat. The open ones light up, and any of them opens in one click.</td>
<td width="50%" valign="top"><img src="docs/img/add-app.webp" alt="Add any app, in one click."><br><b>Add any app, in one click.</b><br>The + button lists the apps you already have, each with its icon. Search, click, and it stays in your dock.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/whiteboard.webp" alt="Notes and a pencil."><br><b>Notes and a pencil.</b><br>Stick a note or a checklist next to an agent, or circle the one that matters.</td>
<td width="50%" valign="top"><img src="docs/img/preview.webp" alt="See what they make."><br><b>See what they make.</b><br>A page made on your computer shows up live on the board, next to the agent making it.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/img/memory.webp" alt="One memory for all of them."><br><b>One memory for all of them.</b><br>Write once what your agents should know, for everything or for one project. Every new agent can start with it.</td>
<td width="50%" valign="top"><img src="docs/img/usage.webp" alt="How much of your plan is left."><br><b>How much of your plan is left.</b><br>See how much of your AI plan you used today and this week, and what is using it.</td>
</tr>
</table>

## Installation

One line, any distro (it picks the right package: .deb, .rpm, an Arch package or the AppImage):

```sh
curl -fsSL https://github.com/sowaxer/paddock-ia-agent/releases/latest/download/install.sh | sh
```

Or download a package from the [latest release](https://github.com/sowaxer/paddock-ia-agent/releases/latest):

| Distro | File | Install |
|---|---|---|
| Ubuntu, Linux Mint, Debian, Pop!_OS, Zorin | `paddock-terminal-dashboard-amd64.deb` | `sudo apt install ./paddock-terminal-dashboard-amd64.deb` (or double-click it) |
| Fedora, Nobara, RHEL | `paddock-terminal-dashboard-x86_64.rpm` | `sudo dnf install ./paddock-terminal-dashboard-x86_64.rpm` |
| openSUSE | `paddock-terminal-dashboard-x86_64.rpm` | `sudo zypper install --allow-unsigned-rpm ./paddock-terminal-dashboard-x86_64.rpm` |
| Arch, Manjaro, EndeavourOS, CachyOS | `PKGBUILD` | `makepkg -si` in the folder where you saved it |
| Anything else | `paddock-terminal-dashboard-x86_64.AppImage` | `chmod +x` it and run it (needs `libfuse2`; without it add `--appimage-extract-and-run`) |

On Ubuntu 24.04+ and Mint 22+ the .deb installs a small AppArmor profile so Chromium's sandbox works; the AppImage cannot, so it starts with `--no-sandbox` there.

Settings and data live in `~/.config/paddock-terminal-dashboard`, whichever way it was installed.

### From source

```sh
npm install
npx electron-rebuild -f -w node-pty
npm start
```

Packages: `npm run dist` (AppImage), `npm run dist:todo` (AppImage, .deb, .rpm and .tar.gz; the .rpm needs `rpmbuild`). A package built on a very new distro only runs on distros at least as new, because node-pty is compiled against the local glibc: `npm run glibc` shows what each native file needs. Releases are built by `.github/workflows/release.yml` on Ubuntu 22.04 and tested in Ubuntu, Debian, Fedora, openSUSE and Arch containers: push a `v*` tag to publish one.

Local install for your user, with no sudo (builds the app, then installs it under `~/.local`):

```sh
npm run instalar
```

This copies the app to `~/.local/share/paddock-terminal-dashboard/app`, adds the launchers `paddock-terminal-dashboard`, `paddock-run` and `paddock-tecla` to `~/.local/bin`, and creates a desktop entry and icons. Running it again replaces the previous install. To uninstall, delete those paths. `paddock` is not linked into your PATH by the installer; it lives in the installed app at `~/.local/share/paddock-terminal-dashboard/app/resources/app.asar.unpacked/bin/paddock`.

Putting `bin/` in your PATH (from a source checkout, or point it at the installed folder above):

```sh
export PATH="$PATH:/path/to/paddock/bin"   # add to ~/.bashrc or ~/.zshrc
```

For fish: `fish_add_path /path/to/paddock/bin`. Make sure `~/.local/bin` is also in your PATH.

## Requirements

Paddock runs on any x86_64 Linux distro from 2022 on (glibc 2.35 or newer): Ubuntu 22.04+, Linux Mint 21+, Debian 12+, Fedora 39+, openSUSE Leap 15.6 and Tumbleweed, Arch and its family (Manjaro, EndeavourOS, CachyOS), Pop!_OS, Zorin, elementary. Wayland and X11 both work, and so do GNOME, KDE Plasma, Cinnamon, Xfce, MATE, Hyprland and Sway.

The board, its own consoles, the order bar, the pit wall, notes and voice work on every desktop. **Window control** (cards for agents in other terminals, jumping to their window, the apps dock) depends on what the desktop allows:

| Desktop | Window control | Needs |
|---|---|---|
| **Hyprland** | full (also opens new agents on a chosen workspace, live window pictures) | `hyprctl` (comes with it); `grim` 1.5+ for live pictures |
| **Sway** / i3 | yes | `swaymsg` (comes with it) |
| **KDE Plasma 6** (Wayland) | yes | `kdotool`, shipped inside the packages |
| **Any X11 session** (Linux Mint Cinnamon/MATE/Xfce, KDE or GNOME on X11...) | yes | `wmctrl` (the .deb installs it; `sudo dnf install wmctrl`, `sudo pacman -S wmctrl`) |
| **GNOME on Wayland** (Ubuntu, Fedora Workstation default) | no: GNOME does not let apps focus other windows | Everything else works; outside agents open in a normal terminal window. Pick "Ubuntu on Xorg" at login for window control. |

| Optional | Needed for |
|---|---|
| **Claude Code** (`claude`) | Claude agents and live status through hooks. Other agent CLIs (`codex`, `gemini`...) work as plain consoles. |
| **Python 3** | `paddock-run` (sending orders to outside agents). Preinstalled on almost every distro. |
| **playerctl** | the "Now playing" card |
| A terminal emulator | new outside agents. `auto` picks the first one installed: alacritty, kitty, ghostty, foot, wezterm, Konsole, GNOME Terminal, Ptyxis, Console, Xfce Terminal, MATE Terminal, Tilix, Terminator, xterm. |
| A keyring (GNOME Keyring, KWallet) | storing the voice and Notion API keys encrypted. Without one those keys are not saved. |

## Usage

Start the app, start agents as you normally do (or press **T**), and they appear on the board. Use the order bar to talk to them, and click a card to go to its terminal. Claude Code sessions in other terminals show up on the board as a card.

Right-click an icon in the dock and pick **Show on the board** to turn any open app (Spotify, a browser, another agent) into a live block on the board; right-click the block to send it back to the dock.

### Board keys (no Super, no Ctrl)

With the keyboard on the board (not in a terminal, input, dialog or the order bar), plain keys act on the focused card. Inside a terminal only Ctrl+Shift shortcuts (plus Ctrl T, Ctrl , and Ctrl Tab) work, so your typing is never hijacked.

| Keys | Action |
|---|---|
| T · Ctrl T | New Claude Code in the current folder, in the background |
| Shift T | New plain shell in the current folder (a real terminal, shown as a Shell card) |
| A · G · P | Agent panel · Group panel (several terminals at once) · pencil |
| Ctrl Shift T | New console with the picker (agent and folder) |
| Arrows or H J K L | Focus the nearest card (Shift moves it one step) |
| Enter | Outside card: jump to its real terminal. Console: put the keyboard in its terminal |
| Q | Close the focused card (asks first; never closes the app) |
| D · F | Focus mode (card fills the window) · back to the board. Shift F enlarges a card |
| 1...9 | Focus card number n. Tab and Shift Tab: next and previous card |
| N · O | Next card that needs you · next outside card that needs you |
| Ctrl K · Ctrl Shift E | Search everything (command palette; Ctrl Shift E also inside a terminal) |
| / · Ctrl Shift B | Order bar |
| M | Pit wall |
| 0 · + · - | Fit everything · zoom |
| Ctrl G | Group selected consoles into a team |
| Ctrl W | Close the focused console |
| Ctrl Tab | Next workspace |
| Ctrl Shift Esc | From a console back to the board |
| Ctrl , | Settings |
| ? | All shortcuts |
| Hold Space | Dictation (outside a terminal) |

Shortcuts that also work from inside a terminal (Ctrl Shift): Ctrl Shift F (focus mode), Ctrl Shift T (picker), Ctrl Shift H J K L or arrows (nearest card), Ctrl Shift 1…9 (card number n), Ctrl Shift O (outside card that needs you), Ctrl Shift N, Ctrl Shift M. On an outside card, PgUp PgDn scroll its live view. `paddock jump` and `paddock back` do the same from any terminal.

The picker (Ctrl Shift T) has an **Inside Paddock** switch: with it on, Claude Code opens as a console in the board instead of a real terminal. In Settings, **Agents workspace** (auto or a number) chooses where outside terminals open.

### Hyprland keys

When the app is the focused window, Hyprland does not hand it `Super` keys. Bind them with a Hyprland snippet to `paddock key`, which acts on the running board and exits 0 when handled, 1 when not (for example no card in that direction) and 2 when the app is not running, so the bind can fall back to Hyprland's own action:

```
bind = SUPER, left, exec, sh -c '/path/to/paddock key focus left || hyprctl dispatch movefocus l'
```

| Command | Suggested keys |
|---|---|
| `paddock key focus <dir>` | Super + arrows |
| `paddock key move <dir>` | Super Shift + arrows |
| `paddock key close` | Super Q |
| `paddock key full` | Super D |
| `paddock key new` | Super Return |
| `paddock key jump` | Super Shift Return |

## All features

**Mirror of what runs on your computer**
- Claude Code sessions in any terminal appear as cards: number, name, folder, state (Working, Needs you, Ready) and a live, read-only view built from the session transcript (your prompts, Claude's text, one line per tool call, and a highlighted block when it asks a question or a permission).
- Cards of agents started with `paddock-run` (every agent Paddock opens) have a line at the bottom to write to the agent without leaving the board: Enter sends, Up / Down bring back what you sent, a pasted picture or dropped files go in as paths, and the microphone dictates. When the agent asks for permission or asks a question, answer it with buttons on the card. Shift+Enter writes several lines. Big cards show what you asked and what the agent does now, and every card shows how full its context is (ctx %). Clicking a "needs you" notification opens that card.
- `@all text` in the order bar sends the same text to every console and every outside agent that takes orders.
- Plain shell terminals appear as "Shell" cards (window title, folder, workspace), without a live view.
- Cards are grouped by project: a new card is placed next to the cards of the same project (git root or folder). Positions you set by dragging are saved and never moved automatically.
- Click a card (header or body) to jump to its real terminal and maximize it. Drag to move it. Double-click a name to rename it. `paddock back` returns you to the board.
- Agents also get a short invented name (Kira, Vex, Nox...), stable per session, and a header that says what they are working on.

**Order bar**
- Type `@name` (or `@team`) and a text to send an order to that agent. This works for agents started with `paddock-run`; other cards are read-only and the bar says so.
- If the target is asking you something (Needs you), the bar answers it: a single digit 1-9, or `y` / `n`, is sent as one key press with no Enter; any other text is typed and submitted.

**Open agents without leaving what you are doing**
- Press **T** (or Ctrl T) to open Claude Code in a new terminal in the background, without taking focus. A "Starting..." card appears right away and becomes the real session card when Claude registers it.
- New agents can also open inside the board as consoles (real terminals with xterm.js and node-pty) if you prefer.

**Apps dock**
- A row of app icons at the bottom left, lit when the app runs and dim when it does not, with a workspace badge. The first time, it suggests the common apps you already have installed (browsers, VS Code, Discord, Slack, Telegram, Spotify, Obsidian); edit the list in Settings › Apps.
- Any other app with an open window appears in the dock on its own, with its icon taken from its `.desktop` file.
- Click an icon: a hidden app is brought to the current workspace, an open one is focused where it is, a closed one is launched. `paddock back` (or your own key bind) sends it back.
- **Board blocks:** an app can live on the board as a block, next to your agents, with a live picture of its window (needs `grim` 1.5+). Click it to bring the app to you. Turn it on for any app with "Board block" in Settings (App icons). While open, a block app is not in the dock.
- Add, remove or disable icons in Settings (App icons).

**Board and consoles**
- Infinite canvas with pan, pinch and wheel zoom, workspaces as tabs, presets.
- Consoles: Claude Code, Codex, Gemini and Shell are preset. **Add agent…** in the picker adds a known terminal agent in one click (GitHub Copilot CLI, Aider, OpenCode, Amp, Factory Droid, Cline, Kilo Code, Qwen Code, Kimi Code, Crush, Auggie, Kiro CLI, Mistral Vibe, Goose, Freebuff) and shows its official install command when it is missing; anything else is your own command in Settings. State comes from Claude's own per-session hooks (your global Claude settings are never touched) or from terminal output for other agents. Sessions come back when you reopen the app.
- Teams (Shift-select consoles, Ctrl G), pit wall (**M**), orchestrator consoles that drive other consoles with `paddock`, relay between consoles, and laps (repeat an instruction every N minutes, when Ready, or on a pattern; a round cap is required).
- Optional whiteboard: notes, checklists, kanban, pencil, images (turn on "Show whiteboard tools" in Settings), repo diagrams exported to PNG or `.excalidraw`, and a cloud of notes from an Obsidian vault or any folder of `.md` files.
- Claude plan meter (5-hour and weekly usage), a token chart read from your local logs, profiles for two accounts of the same CLI, and a Git chip per console (Pull, Commit, Push, always with confirmation).
- Memory notes and dictation (hold **Space** outside a terminal; the transcriber is a local command or your own OpenAI-compatible key, stored encrypted).
- **Now playing:** while something plays, the start of the app dock shows its cover, title and previous / play-pause / next; a click on it (or Widgets › Now playing) puts a big card with the artist and progress too. Works with whatever is playing (Spotify, a browser, mpv: any MPRIS player, through `playerctl`).
- When a new card shows up outside the view (a new agent, a terminal, an app block), a small pill on the edge points at it; one click takes you there.
- **Preview:** a live card of a page served on this computer (`localhost`, `127.0.0.1` or `[::1]`, any port) or of a local `.html` file (type `~/site/index.html` or press Open file…; it reloads by itself when a file of its folder changes), with address field, Back, Reload, Open in the browser and the inspector (DevTools). When a console prints a local address (`Local: http://localhost:5173/`) or an existing `.html` file, its header offers "Preview :5173" (nothing opens by itself); an agent can open one with `paddock preview 5173` or `paddock preview site/index.html`. A preview opened from a console is linked to it by a thin red thread. Add one from the right-click menu or the widgets drawer. Other addresses are refused; links to the internet open in your browser.

**Widgets and your own screen**
- A drawer on the right edge puts widgets on the board: Agents (who needs you, who is working; click to jump), Git (branch, changes, last commits), Focus (your one thing for today), Countdown, Clock (any time zone, 12/24 h), Timer, Calendar, System and Network. Each has its own options (the ⋯ button or a right click) and grows with its card.
- **Customize** (the brush): hide any block, reorder tools and buttons, and drag the floating bars (Spaces, dock, order bar, zoom) anywhere; they never land on top of each other.
- **Profiles:** save the screen as "Code", "Study" or anything, and switch with one click (or right-click the brush).
- A short welcome on first start (second brain, agents and terminal, how much you want on screen, starter widgets) and a guided tour you can replay from Shortcuts (`?`).

**Your tools, your choice**
- **Second brain:** any folder of `.md` notes (Obsidian, Logseq, Foam, a Dropbox or iCloud folder) or **Notion** (read-only: the pages you share with your own Notion connection are copied as `.md` into a local folder, at start and every 30 minutes).
- **Open notes with** Obsidian, the system's default app, VS Code, the file manager or your own command (`logseq {file}`).
- **Memory for every new agent** (optional): new agents start knowing your Global memory and the memory of their folder.
- **Agents:** any command-line agent (add it in Settings › Agents). **Terminal:** `auto` picks the first one installed (alacritty, kitty, ghostty, foot, wezterm, konsole, GNOME Terminal…); on macOS Terminal or iTerm, on Windows Windows Terminal or cmd.

## Command line

`paddock` talks to the running app. `send`, `read`, `create`, `wait`, `preview` and `list` run from a console of the board (the app sets `PADDOCK_SOCKET`); the rest work from any terminal while the app is running.

```
paddock list                                   consoles connected to this one
paddock send @name|@team "text"                type an order and press Enter (use -- before text starting with a dash)
paddock read @name [--lines 60]                last lines of a console as plain text (1-500)
paddock create <agent> [--folder X] [--name Y] open a new console, connected to you
paddock wait @name [--timeout 600]             block until Ready or Needs you (1-3600 s)
paddock preview <url|port|file>                show a local page (5173, localhost:3000/app…) or .html file in a Preview linked to you
paddock dictate "text"                         put text in the order bar without sending it
paddock dictate --send "text"                  send it to the focused card only
paddock dictate --send @name|@team "text"      send it to that console or team
paddock outside                                outside Claude sessions: number, state, workspace, folder
paddock jump [n]                               jump to outside session n and maximize it (no n: next that needs you)
paddock back                                   un-maximize what the app maximized and return to the app
paddock key focus|move <left|right|up|down>    board focus / move the focused card
paddock key close|full|new|jump                close card, focus mode, new Claude Code, jump to its terminal
```

Most commands accept `--json`. Set `PADDOCK_CLAUDE_DIR` if your Claude folder is not `~/.claude`.

`paddock-run <command> [args]` (Python 3) runs a command in its own pty inside the terminal you are in, fully transparent (raw mode, size, signals, exit code). It also listens on a private unix socket (`$XDG_RUNTIME_DIR/paddock-run/<pid>.sock`, folder mode 0700, socket 0600) so the board can type orders into it. It does not need the app: if the app is closed, the agent keeps running.

```sh
paddock-run claude
```

Agents started this way show an "orders" badge on their card; others show "read-only".

## Configuration

Settings (Ctrl ,) are saved in `~/.config/paddock-terminal-dashboard/ajustes.json` (or under `$XDG_CONFIG_HOME`). Notable options: where notes come from (a folder or Notion) and which app opens them, memory for every new agent, how new agents open (outside or inside the board), the Agents workspace (auto or a number), the terminal emulator (`auto` or a name), terminal window classes treated as Shell cards, app icons for the dock, whiteboard tools, agents, accent color and the transcriber. Board layout and other state live in the same folder.

## Privacy

There is no server, no account, no analytics and no auto-update. Paddock never sends your code, prompts or notes anywhere.

**What it reads on your machine:** Claude Code session logs (`~/.claude/projects`) for the live view and the token chart, your notes folder (only if you pick one) or the local copy of your Notion pages, `git status` / `git log` of the folders you open, the window list from Hyprland, and the system numbers shown by the System widget (`/proc`, `/sys`).

**What it writes:** only its own folder, `~/.config/paddock-terminal-dashboard` (settings, board, presets, pasted images, memory notes). Claude hooks are passed per session; your global Claude settings are never touched. Delete that folder to forget everything.

**Network, and only in these cases:**
- **Dictation**, if you set it up with an API (OpenAI-compatible). The audio goes to the URL you typed. A local command needs no network.
- **Now playing** downloads the cover image your music player reports (for example from Spotify's image server). Without `playerctl`, or with nothing playing, nothing is fetched.
- **Notion**, only if you choose it as your second brain and paste a secret: Paddock calls `api.notion.com` to list and read the pages you shared with your connection (at start, every 30 minutes and on "Sync now"). It never writes to Notion. The copies stay in `~/.config/paddock-terminal-dashboard/notion`.
- **Preview cards** load only pages served on this computer (`localhost`, `127.0.0.1`, `[::1]`). They run in their own in-memory session (cleared when the app quits) with no Node, no preload, sandbox on, and every permission (camera, microphone, location, notifications) denied; they never download files. A page that navigates or opens a window to any other address does not load it in the card: http(s) links go to your browser, anything else is dropped. What the page itself loads (scripts, fonts) is up to the page, as in your browser. A local `.html` file is not opened from `file://`: its folder gets its own private origin that serves only the files inside that folder (no `../`, no symlink leading out), and every `file://` request from a preview is refused. The whole disk or your home folder cannot be a page's folder.
- Links you click open in your own browser.

**Keys:** the dictation API key and the Notion secret are encrypted with your system keyring (Electron `safeStorage`) in `~/.config/paddock-terminal-dashboard/voice-key.bin` and `notion-key.bin`, stay in the main process, and are never shown again. Agent CLIs keep their own logins; Paddock never sees them.

## Development

```sh
npm install
npx electron-rebuild -f -w node-pty
npm start
npm test            # unit tests (the paddock-run test needs Python 3)
npm run captura     # headless end-to-end check with screenshots
```

Electron, xterm.js, node-pty and three.js; no frontend framework. The main process is in `main/`, the page in `renderer/`, and `preload.js` is the only bridge between them (context isolation on).

## License

MIT, Copyright (c) 2026 Vurix Research. See [LICENSE](LICENSE).

Bundled fonts: Mona Sans (GitHub) and JetBrains Mono, both under the SIL Open Font License 1.1 (`renderer/fuentes/`).
