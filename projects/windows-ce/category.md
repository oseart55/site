---
title: Windows CE
summary: Apps for Windows Mobile and Windows CE handhelds, built and tested on the Zebra MC55A.
order: 1
---
## Getting started

These devices' built-in TLS stops at TLS 1.0, so out of the box they can't
download from GitHub. Download **App Store** on a PC instead and copy it to the
device by SD card or USB cable. It carries its own modern TLS, and every other
app here installs and updates from inside it.

- **.NET Compact Framework 3.5 devices** (such as WEH 6.5): copy `AppStore.exe`
  anywhere on the device and run it.
- **.NET CF 2.0 devices** (many Windows Mobile 5 / 6.0 / 6.1 devices): use
  `AppStoreSetup.exe`, which installs ClockSync, .NET CF 3.5 and App Store in
  one go. See the [App Store page](app-store/) for the steps.

To let the rest of the device (Internet Explorer and other programs) use
modern HTTPS too, install [CeTls](cetls/) from App Store.
