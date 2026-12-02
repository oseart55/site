---
title: App Store
summary: Install, update and remove these apps on the device, straight from GitHub releases.
order: 1
repo: oseart55/AppStore
downloads: AppStore.exe
---
App Store reads a catalog of apps from a GitHub repository and installs each
app's latest release. It puts apps where they survive a clean boot and keeps
them up to date, itself included. It uses its own modern TLS
([CeHttps](https://github.com/oseart55/CeHttps), TLS 1.2 / 1.3), so it works on
devices that can't otherwise reach GitHub at all.

## Features

- **A catalog you control:** one `catalog.json` in a GitHub repository lists
  the apps. Adding an app means adding an entry; nothing changes on the devices.
- **Checked downloads:** every file is checked against its expected size, and
  against GitHub's SHA-256 checksum when GitHub provides one. Releases can be
  loose files or a `.zip`.
- **Updates:** each app shows its installed and latest versions, and App Store
  updates itself too.
- **Survives a clean boot:** apps go into `\Application\<folder>`, and missing
  Start menu shortcuts are recreated every time App Store starts.
- **Safe removal:** App Store records exactly which files it installed, so
  uninstalling leaves your settings and data alone.
- **Sets the clock** over NTP, because certificate checks need the right date.

## Installing

**Devices with .NET CF 3.5** (e.g. Windows Embedded Handheld 6.5): copy
`AppStore.exe` anywhere on the device (an SD card is fine) and run it. To keep
a permanent copy that updates itself, select **App Store** in the list and
choose **Install**.

**Devices with .NET CF 2.0:** opening `AppStore.exe` says the app needs a newer
.NET Compact Framework. Use `AppStoreSetup.exe` instead, a single native exe
that installs ClockSync, .NET CF 3.5 (if needed) and App Store, then starts App
Store. You only need it once per device.

> **Tested on:** Zebra MC55A (WEH 6.5), and a Zebra MC55 with .NET CF 2.0.
> Should work on other ARM devices running Windows Mobile 5, 6, 6.1 or 6.5.
