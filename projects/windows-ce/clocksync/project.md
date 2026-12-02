---
title: ClockSync
summary: Sets the clock from internet time servers at boot and whenever the network connects.
order: 3
repo: oseart55/ClockSync
downloads: ClockSync.exe
---
Many of these devices, the MC55A among them, ship without any time service.
They lose the date whenever the backup battery runs flat or the device is
reset, and a wrong date breaks HTTPS: certificates look expired or not yet
valid. ClockSync fixes that once.

It sets the clock from internet time servers (SNTP) at every boot, warm or
cold, and whenever a network connection comes up: Wi-Fi, cradle or USB. It's a
small native program of about 18 KB, with no .NET and no other files needed.

## Installing

- **From App Store:** pick **ClockSync** and tap **Install**.
- **By hand:** copy `ClockSync.exe` to the device and tap it. It sets the
  clock, shows the result and offers to install.

Installing copies it to `\Application\ClockSync\` (flash storage that survives
a cold boot) and adds boot shortcuts, so it keeps working after a reset.

> **Requires:** Windows Mobile 6 / 6.1 / 6.5 (Windows CE 5.2) on ARM.
> Tested on the Zebra MC55A.
