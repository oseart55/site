---
title: File Server
summary: Wi-Fi file server for copying files between the device and a PC, with remote control.
order: 4
repo: oseart55/FileTransfer
downloads: FileServer.exe
---
Move files between a PC and an MC55A (or any Windows Mobile 6.x device with
.NET CF 3.5) over Wi-Fi.

- **On the device:** `FileServer.exe` shows the device's IP address, port 5050
  and a new 4-digit PIN each time it starts. Install it from App Store.
- **On the PC:** `mc55_gui.py`, a drag-and-drop file manager
  (`pip install PySide6`), or `mc55.py` from the command line. Both are in the
  repository.

## Remote control

**Remote…** in the PC app shows the device's screen (live if you like, with
taps, soft keys and typing), running programs, the registry, and battery,
memory and storage details.

> It's meant for your own network: the connection isn't encrypted, and anyone
> with the PIN can read and change files on the device. Close the app when
> you're done.
