@echo off
rem Launcher of the `paddock` command (Windows): PADDOCK_EXE is set by the app in every console.
if defined PADDOCK_EXE (
  set ELECTRON_RUN_AS_NODE=1
  "%PADDOCK_EXE%" "%~dp0..\main\paddock-cli.js" %*
) else (
  node "%~dp0..\main\paddock-cli.js" %*
)
