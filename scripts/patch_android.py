#!/usr/bin/env python3
"""Run from the repo root AFTER `npx cap add android`.
Sets the app name, launcher icons, splash screen and runtime permissions."""
import os, re, shutil, glob, sys

MAIN = "android/app/src/main"
RES = f"{MAIN}/res"
APP_NAME = "UTL اتحاد العاملين"
ICON_BG = "#FFFFFF"      # لون خلفية الأيقونة
SPLASH_BG = "#000000"    # لون خلفية السبلاش

PERMISSIONS = [
    "android.permission.INTERNET",
    "android.permission.ACCESS_NETWORK_STATE",
    "android.permission.CAMERA",
    "android.permission.RECORD_AUDIO",
    "android.permission.MODIFY_AUDIO_SETTINGS",
    "android.permission.ACCESS_FINE_LOCATION",
    "android.permission.ACCESS_COARSE_LOCATION",
    "android.permission.READ_MEDIA_IMAGES",
    "android.permission.READ_MEDIA_VIDEO",
    "android.permission.READ_MEDIA_AUDIO",
    "android.permission.POST_NOTIFICATIONS",
    "android.permission.VIBRATE",
]
LEGACY_STORAGE = [
    '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />',
    '<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />',
]
FEATURES = [
    '<uses-feature android:name="android.hardware.camera" android:required="false" />',
    '<uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />',
    '<uses-feature android:name="android.hardware.microphone" android:required="false" />',
    '<uses-feature android:name="android.hardware.location.gps" android:required="false" />',
]
QUERIES = """<queries>
        <intent><action android:name="android.media.action.IMAGE_CAPTURE" /></intent>
        <intent><action android:name="android.media.action.VIDEO_CAPTURE" /></intent>
        <intent><action android:name="android.provider.MediaStore.RECORD_SOUND" /></intent>
    </queries>"""

def read(p):
    with open(p, encoding="utf-8") as f: return f.read()
def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f: f.write(s)

# 1) اسم التطبيق
p = f"{RES}/values/strings.xml"
s = read(p)
s = re.sub(r'(<string name="(?:app_name|title_activity_main)">)[^<]*(</string>)',
           lambda m: m.group(1) + APP_NAME + m.group(2), s)
write(p, s)
print("app name set")

# 2) أيقونة التطبيق
for d in ("mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"):
    for name in ("ic_launcher.png", "ic_launcher_round.png", "ic_launcher_fg.png"):
        src = f"icons/mipmap-{d}/{name}"
        dst = f"{RES}/mipmap-{d}/{name}"
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy(src, dst)
adaptive = ('<?xml version="1.0" encoding="utf-8"?>\n'
            '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
            '    <background android:drawable="@color/ic_launcher_background"/>\n'
            '    <foreground android:drawable="@mipmap/ic_launcher_fg"/>\n'
            '</adaptive-icon>\n')
write(f"{RES}/mipmap-anydpi-v26/ic_launcher.xml", adaptive)
write(f"{RES}/mipmap-anydpi-v26/ic_launcher_round.xml", adaptive)
write(f"{RES}/values/ic_launcher_background.xml",
      f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">{ICON_BG}</color>\n</resources>\n')
print("icons applied")

# 3) السبلاش الأصلي: خلفية سوداء فقط (بدون شعار) ليتصل بسلاسة مع السبلاش المتحرك في www
import struct, zlib
def blank_png(path, size=288):
    raw = b"".join(b"\x00" + b"\x00" * (size * 4) for _ in range(size))
    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    png = (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
           + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))
    open(path, "wb").write(png)
for f in glob.glob(f"{RES}/drawable*/splash.png"):
    os.remove(f)
os.makedirs(f"{RES}/drawable-nodpi", exist_ok=True)
blank_png(f"{RES}/drawable-nodpi/utl_splash_icon.png")
write(f"{RES}/drawable/splash.xml",
      '<?xml version="1.0" encoding="utf-8"?>\n'
      '<layer-list xmlns:android="http://schemas.android.com/apk/res/android">\n'
      f'    <item><shape android:shape="rectangle"><solid android:color="{SPLASH_BG}"/></shape></item>\n'
      '</layer-list>\n')
p = f"{RES}/values/styles.xml"
s = read(p)
if "windowSplashScreenBackground" not in s:
    s, n = re.subn(r'(<style name="AppTheme\.NoActionBarLaunch"[^>]*>)',
                   lambda m: m.group(1)
                   + f'\n        <item name="windowSplashScreenBackground">{SPLASH_BG}</item>'
                   + '\n        <item name="windowSplashScreenAnimatedIcon">@drawable/utl_splash_icon</item>'
                   + '\n        <item name="windowSplashScreenAnimationDuration">0</item>'
                   + '\n        <item name="android:windowBackground">@drawable/splash</item>',
                   s)
    print("styles patched" if n else "WARNING: launch style not found (Android 12 splash keeps default)")
    write(p, s)
print("splash applied")

# 4) الصلاحيات
p = f"{MAIN}/AndroidManifest.xml"
s = read(p)
lines = []
for perm in PERMISSIONS:
    if f'"{perm}"' not in s:
        lines.append(f'<uses-permission android:name="{perm}" />')
for l in LEGACY_STORAGE + FEATURES:
    key = re.search(r'name="([^"]+)"', l).group(1)
    if f'"{key}"' not in s:
        lines.append(l)
if "<queries>" not in s:
    lines.append(QUERIES)
if lines:
    block = "\n    " + "\n    ".join(lines) + "\n"
    s = s.replace("</manifest>", block + "</manifest>")
    write(p, s)
print(f"manifest: {len(lines)} entries added")
