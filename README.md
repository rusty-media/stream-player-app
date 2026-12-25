<div align="center">

<img src="images/icon.png" width="112" alt="">

# Stream Player

**One player for web links, live streams, YouTube, torrents and your own files.**<br>
It translates subtitles into Vietnamese on your computer, without a cloud service.

[**Website**](https://thanhngochoang.github.io/stream-player-app/) · [**Download**](https://github.com/thanhngochoang/stream-player-app/releases/latest) · [Tiếng Việt](https://thanhngochoang.github.io/stream-player-app/?lang=vi)

![Sintel playing with a Vietnamese subtitle and the English original](images/player.jpg)

</div>

## Download

| System | File | |
| --- | --- | --- |
| macOS, Apple silicon | `stream-player-macos-arm64.dmg` | Open it and drag the app onto Applications |
| Android 7 or newer | `stream-player-android.apk` | Test version. Works on every phone; the other `.apk` files are smaller, for one type of processor |
| Windows, 64-bit | `stream-player-windows-x64.exe` | Untested, and not in every release |

All are on the page of the [latest release](https://github.com/thanhngochoang/stream-player-app/releases/latest), with their checksums in `SHA256SUMS.txt`.

The Mac app is not notarized by Apple. If macOS refuses to open it, run this once:

```sh
xattr -dr com.apple.quarantine "/Applications/Stream Player.app"
```

## What it does

| Browse films that are free to watch | Go on where you stopped |
| --- | --- |
| ![Open movies on PeerTube](images/browse.jpg) | ![Start page](images/home.png) |
| **Street cameras of Vietnam** ¹ | **Android** |
| ![Pictures of street cameras](images/cameras.jpg) | ![Playing on an Android phone](images/android-player.jpg) |

- **Plays what you paste:** links to videos, HLS streams, YouTube, magnet links and `.torrent` files. Or drop a file on the window.
- **Subtitles in Vietnamese:** translates English and Chinese subtitles offline, alone or together with the original. Japanese and Thai, too. ¹
- **Subtitles from the sound:** writes them while the video plays, for English, Chinese, Japanese, Korean and Cantonese. On macOS.
- **Platforms:** YouTube, PeerTube, the Internet Archive, media.ccc.de and Academic Torrents are built in. Add your own M3U list or JSON source.
- **Torrents:** choose the file first, only that one is downloaded.
- **Playback:** 0.5× to 2× at the same pitch, chapters, HDR tone mapping, picture-in-picture, audio and subtitle tracks.
- **Interface in Vietnamese or English**, ¹ and Recent shared between your devices, encrypted in your own Google Drive. ¹

¹ Comes with version 0.4.0.

## What it plays

| | |
| --- | --- |
| Containers | MP4, MOV, MKV, WebM, MPEG-TS, M2TS, MP3, AAC, FLAC, Ogg, WAV |
| Video | H.264, H.265/HEVC, VP9 and AV1, 8 and 10 bit, HDR10 and HLG |
| Audio | AAC, AC-3, E-AC-3, MP3, Opus, Vorbis, FLAC, ALAC, PCM |
| Subtitles | SRT, WebVTT, ASS (text only), MP4 text, Blu-ray PGS |
| **Not supported** | DRM, DTS and TrueHD, AVI, WMV, MPEG-2, DivX, RTSP |

The decoders are written in Rust; there is no FFmpeg inside. The one for AV1 is open source: [av1-pure](https://github.com/thanhngochoang/av1-pure).

## Questions and problems

Write an [issue](https://github.com/thanhngochoang/stream-player-app/issues). For a video that does not play, add what **Media information** (key `I`) says about it, and leave out private links.

The Chrome extension [Stream Player Link Finder](https://github.com/thanhngochoang/stream-player-extension) finds the video link of a page and opens it in the app.

## About this repository

It has the website (`index.html`, one file, the 3D scene is plain WebGL) and the releases. The source code of the app is not public.
The build of the app puts each release here by itself.

Only play what you have the right to watch. This project is not affiliated with YouTube.
Pictures from [*Sintel*](https://durian.blender.org) and other open movies, © Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
