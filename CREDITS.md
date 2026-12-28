# Credits

| What | Source | Licence |
| --- | --- | --- |
| Voice model (`voice/`) | [Kokoro-82M v0.19](https://huggingface.co/hexgrad/kLegacy), int8 export by [k2-fsa](https://github.com/k2-fsa/sherpa-onnx). Changed here: eight large weights that were stored in full are now 8-bit, and unused speakers are left out | Apache-2.0 (`voice/LICENSE`) |
| Pronunciation (`vendor/phonemizer.js`) | [phonemizer.js](https://github.com/xenova/phonemizer.js), which contains [eSpeak NG](https://github.com/espeak-ng/espeak-ng) | Apache-2.0 and GPL-3.0 |
| 3D (`vendor/three.*`, `vendor/addons`) | [Three.js](https://github.com/mrdoob/three.js) | MIT |
| Running the voice (`vendor/ort*`) | [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) | MIT |
| Saving MP4 (`vendor/mp4-muxer.mjs`) | [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) | MIT |
| Saving AAC sound (`vendor/aac-encoder.worker.js`) | [@mediabunny/aac-encoder](https://github.com/Vanilagy/mediabunny) 1.66.8, unchanged, which contains [FFmpeg](https://ffmpeg.org) | MPL-2.0 and LGPL-2.1 (`vendor/licenses/`) |
| Instrument sounds in `music/` | [GeneralUser GS](https://schristiancollins.com/generaluser.php) by S. Christian Collins | GeneralUser GS License 2.0 (free for music, also commercial) |
| Surface and sky photos (`assets/`) | [Poly Haven](https://polyhaven.com) | CC0 |
| Fonts (`vendor/*.woff2`) | Poppins and Inter | SIL OFL 1.1 |

The characters, places, stories, music and sound effects were made for this project.

SpiritReels is an independent project. It is not made, sponsored or approved by Roblox.
