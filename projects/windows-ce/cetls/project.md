---
title: CeTls
summary: Modern TLS 1.2 for the whole device, so Internet Explorer and other apps can reach today's HTTPS sites.
order: 6
repo: oseart55/CeTls
downloads: CeTls.exe, cetls.dll
---
The built-in TLS on these devices stops at TLS 1.0, which most sites, GitHub
included, now refuse. CeTls replaces the system's TLS provider with one built on
wolfSSL, so every program that uses the system's own HTTPS (Internet Explorer,
WinINet, .NET `HttpWebRequest`) gets TLS 1.2 with modern ciphers and SNI.
TLS 1.0 and 1.1 stay available for servers that still need them.

It also adds the current Mozilla root certificates the device is missing, and
records each one so uninstalling removes exactly those.

## Installing

Install **CeTls** from App Store, soft-reset, connect to Wi-Fi and open CeTls.
It checks the library, installs it, tests five HTTPS sites, and asks whether to
keep it. Soft-reset afterwards so every program uses it.

To install by hand, put `CeTls.exe` and `cetls.dll` in the same folder on the
device and open `CeTls.exe`.

**Removing:** open CeTls and choose **No (uninstall)**, or uninstall it in App
Store. A clean boot always brings the original TLS back.

> **Limits:** no TLS 1.3 yet, and RSA certificates only (most big sites offer
> one).
