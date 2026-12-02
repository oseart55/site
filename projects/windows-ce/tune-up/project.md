---
title: Tune-up
summary: Reversible fixes and speed-ups for the MC55A. Undo puts it all back.
order: 5
repo: oseart55/TuneUp
downloads: TuneUp.exe
---
A checklist of reversible fixes for the MC55A (Windows Embedded Handheld 6.5),
installed from App Store.

- Stops dead Microsoft services and hides their shortcuts.
- Removes leftovers from a previous owner's device management tools.
- Raises the network TCP window to 64 KB.
- Switches Internet Explorer to the mobile view.
- Cleans up debugging leftovers and old logs.

## Undo

Before every change, Tune-up records how to reverse it. **Undo all** reverses
everything, newest first. The chosen fixes are re-applied at startup, so they
survive a cold boot.
