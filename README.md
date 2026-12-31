<div align="center">

<img src="images/icon.png" width="112" alt="">

# Stream Player

**A video player with AI subtitles, made on your own device.**<br>
HLS and MP4 links, live streams, torrents and your own files. It writes subtitles and translates them, without a cloud service.

[**Website**](https://rusty-media.github.io/stream-player-app/) · [**Download**](https://github.com/rusty-media/stream-player-app/releases/latest) · [Tiếng Việt](https://rusty-media.github.io/stream-player-app/?lang=vi)

![Sintel playing with a Vietnamese subtitle and the English original](images/player.jpg)

</div>

## Download

| System | File | |
| --- | --- | --- |
| macOS, Apple silicon | `stream-player-macos-arm64.dmg` | Open it and drag the app onto Applications |
| Android 7 or newer | `stream-player-android-arm64-v8a.apk` | Test version, for nearly all phones since about 2016. If it cannot be installed, take `stream-player-android-armeabi-v7a.apk`; `stream-player-android.apk` works on every phone, but is almost three times as large |
| Windows, 64-bit | `stream-player-windows-x64.exe` | Untested, and not in every release |
| Ubuntu 24.04, Debian 13 or newer, 64-bit | `stream-player-linux-amd64.deb` | Untested. Install it with `sudo apt install ./stream-player-linux-amd64.deb` |

All are on the page of the [latest release](https://github.com/rusty-media/stream-player-app/releases/latest), with their checksums in `SHA256SUMS.txt`.

The Mac app is not notarized by Apple. If macOS refuses to open it, run this once:

```sh
xattr -dr com.apple.quarantine "/Applications/Stream Player.app"
```

## What it does

| Browse films that are free to watch | Go on where you stopped |
| --- | --- |
| ![Open movies on PeerTube](images/browse.jpg) | ![Sintel paused, with subtitles in two languages](images/bilingual.jpg) |
| **Automatic subtitles** | **Android** |
| ![Settings with the models for subtitles](images/ai-models.jpg) | ![Playing on an Android phone](images/android-player.jpg) |

- **Plays what you paste:** links to videos, HLS streams, magnet links and `.torrent` files. Or drop a file on the window.
- **AI subtitles from the sound:** writes them offline while the video plays, for Vietnamese, English, Chinese, Japanese, Korean, Cantonese and Thai. On macOS and Android.
- **AI translation of subtitles:** offline, alone or together with the original. For now from English, Chinese, Japanese and Korean into Vietnamese, and from Thai into English. Models for other languages will follow.
- **Platforms:** PeerTube, the Internet Archive, media.ccc.de and Academic Torrents are built in. Add your own M3U list or JSON source.
- **Torrents:** choose the file first, only that one is downloaded.
- **Playback:** 0.5× to 2× at the same pitch, chapters, HDR tone mapping, picture-in-picture, audio and subtitle tracks.
- **[Extension for Chrome and Edge](https://github.com/rusty-media/stream-player-extension):** finds the videos of a web page, with their subtitles, and opens them in the app.
- **Interface in Vietnamese or English**, and Recent shared between your devices, encrypted in your own Google Drive.

## Share Recent between your devices

Optional, on macOS, Windows and Android with Google Play services. The list is encrypted before it goes to a hidden folder of your own Google Drive.

1. **First device:** open **Settings → Account** and choose **Sign in with Google**. Allow the app to use its folder in Google Drive, go back to the app and choose **Turn on**.
2. **Write down the sync code** that the app shows. Without it nobody can read the list, not even you.
3. **Every other device:** sign in with the same Google account and enter the code. On Android, **Scan QR code** reads it from the first device, under **Show sync code**.

What is shared, what to do without the code, and how to sign out or delete the data: [on the website](https://rusty-media.github.io/stream-player-app/#sync).

## From the browser into the app

![The extension finds the film on a web page and opens it in Stream Player](images/extension.gif)

The [extension for Chrome and Edge](https://github.com/rusty-media/stream-player-extension) lists the videos of a page. **Open in app** starts one on a Mac; elsewhere, copy the link and paste it into the app.

## AI models

Made by others. The website names [their authors and licenses](https://rusty-media.github.io/stream-player-app/models.html).

| Model | What it does |
| --- | --- |
| [SenseVoiceSmall](https://huggingface.co/FunAudioLLM/SenseVoiceSmall) | Writes down what is said: English, Chinese, Japanese, Korean, Cantonese |
| [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) | Writes down Vietnamese, and finds where the language changes |
| [Typhoon ASR Edge](https://huggingface.co/typhoon-ai/typhoon-asr-edge) | Writes down Thai |
| [Silero VAD](https://github.com/snakers4/silero-vad) | Finds where somebody speaks |
| [envit5-translation](https://huggingface.co/VietAI/envit5-translation) | English to Vietnamese |
| [HachimiMT-60](https://huggingface.co/ngocdang83/HachimiMT-60-zh-vi) | Chinese to Vietnamese |
| [OPUS-MT ja-en](https://huggingface.co/Helsinki-NLP/opus-mt-ja-en) | Japanese to English, on the way to Vietnamese |
| [OPUS-MT th-en](https://huggingface.co/Helsinki-NLP/opus-mt-th-en) | Thai to English |
| [OPUS-MT ko-en](https://huggingface.co/Helsinki-NLP/opus-mt-ko-en) | Korean to English, on the way to Vietnamese |

## What it plays

| | |
| --- | --- |
| Containers | MP4, MOV, MKV, WebM, MPEG-TS, M2TS, MP3, AAC, FLAC, Ogg, WAV |
| Video | H.264, H.265/HEVC, VP9 and AV1, 8 and 10 bit, HDR10 and HLG |
| Audio | AAC, AC-3, E-AC-3, MP3, Opus, Vorbis, FLAC, ALAC, PCM; from version 0.4.1 also TrueHD and DTS |
| Subtitles | SRT, WebVTT, ASS (text only), MP4 text, Blu-ray PGS |
| **Not supported** | DRM, AVI, WMV, MPEG-2, DivX, RTSP |

The decoders are written in Rust; there is no FFmpeg inside. The one for AV1 is open source: [av1-pure](https://github.com/rusty-media/av1-pure).

## Questions and problems

Write an [issue](https://github.com/rusty-media/stream-player-app/issues). For a video that does not play, add what **Media information** (key `I`) says about it, and leave out private links.

The Chrome extension [Stream Player Link Finder](https://github.com/rusty-media/stream-player-extension) finds the video link of a page and opens it in the app.

## About this repository

It has the website (`index.html`, one file, the 3D scene is plain WebGL), the [privacy policy](https://rusty-media.github.io/stream-player-app/privacy.html), the [terms of service](https://rusty-media.github.io/stream-player-app/terms.html) and the releases. The build of the app puts each release here by itself.

The source code of the app is not public yet. Stream Player is made by Tony.H, published as [rusty-media](https://github.com/rusty-media).

Only play what you have the right to watch. This project is not affiliated with YouTube.
Films in the pictures: [*Sintel*](https://durian.blender.org), © Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/); other [open movies of Blender](https://studio.blender.org/films/), CC BY; *Moria's Race* by Blender Dumbass, CC BY-SA.
