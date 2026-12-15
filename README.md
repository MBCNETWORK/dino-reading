# Star Academy: Dino Reading

A free, static web app that teaches a six-year-old to read with phonics, set in an original dinosaur "Star Academy".
Plain HTML, CSS and JavaScript. There is no build step, no backend and no runtime network dependency, so it runs on GitHub Pages from any subpath (`/<repo>/`).

## How it works

**Frame.** The child joins **Star Academy**, where the kind mentor **Master Rexo** greets them, cheers them on and awards belts.
Progress follows martial-arts belt colours from white to black. Each belt is a phonics stage, and belts are about practice and focus.

| Belt | Place | What it teaches | Main activity |
|---|---|---|---|
| White | Egg Valley | Letter sounds **s a t p** | New sound taught, then "hear the sound, tap the letter" |
| Yellow | Nest Hollow | **i n m d** | same, with review of earlier letters |
| Orange | Fern Forest | **g o c k** | same |
| Green | Pebble River | **e u r** | same |
| Blue | Crystal Cave | **h b f l** | same |
| Purple | Blending Jungle | Blending CVC words (cat, sun, pig…) | Hear the sounds one by one (tiles light up), tap the **printed** word |
| Red | Builder Ridge | Segmenting / building CVC words | Hear the word, tap or drag letters into boxes, press Check |
| Brown | Echo Canyon | Review of all sounds, new sounds **j v w x y z**, mixed CVC blend and build | mixed |
| Black | Star Volcano | Simple sight words (Dolch pre-primer: the, I, a, and, see, to, is…) | Hear the word, tap the matching printed word |

**Teaching design (from the science of reading):**
- Letters are taught as **sounds**, in a planned order (s a t p, i n m d, g o c k…), before any words.
- Each new sound is **taught first**: the big letter, its sound, and a key word ("sss as in sun"). Then it is practised.
- Blending is **modelled aloud**: each sound is spoken slowly while its tile lights up, then the whole word.
- **No guessing from pictures.** Answer choices are always printed letters or words. A picture appears only **after** a correct answer, to confirm meaning.
- **Immediate, gentle feedback.** A wrong tap says "Good try! Listen again." and repeats the prompt. After a second miss the app shows and says the correct answer.
- **Missed items come back** a couple of questions later in the same round and go into a review list. The **Review** button on the map builds a round from missed and weak items.
- **Mastery tracking** per letter, word and sight word (correct, wrong, streak), saved in `localStorage`.
- **Points:** +10 for a first-try correct answer, +5 after a retry. Points unlock bonus Dino Dex cards at 150, 400, 700 and 1000.

**Rewards**
- Belts awarded by Master Rexo at the end of each belt, with 1–3 stars.
- **Dino Dex**: 20 numbered collectible cards of original dinosaurs and reptiles (turtle, gecko, chameleon, crocodile, iguana, tortoise, monitor lizard…), each with a short fact read aloud.

**Grown-up corner** (gear icon, behind a simple addition question): music on/off, voice on/off, **art style Classic or Brick-built**, a note on how the app teaches, letter-sound and word progress, and **Reset progress** (tap twice to confirm).

Controls: tap/touch or mouse. Works in portrait and landscape. Tap targets are at least 64 px on screens 375 px wide and up.

## Files

```
index.html            page shell
css/style.css         all styling, including the brick-built style and responsive rules
js/data.js            curriculum, PHONEME SPEECH TABLE, words, sight words, Dino Dex  (edit content here)
js/speech.js          letter-sound clip player (Web Audio) + Web Speech API wrapper for words and sentences
js/music.js           synthesized rock music and sound effects (Web Audio API)
js/art.js             original SVG creatures in classic and brick styles, belt drawings
js/game.js            screens, lesson engine, mastery, rewards, settings
fonts/                Andika Regular + Bold (SIL Open Font License), OFL.txt
audio/                27 letter-sound clips (MP3, CC0) + LICENSE-CC0.txt
icons/                app icon (SVG) and PNG icons (apple-touch-icon 180, icon-180, icon-512)
sw.js                 offline cache (service worker)
manifest.webmanifest  Add to Home Screen metadata
phoneme-check/        espeak-ng IPA check of the phoneme spellings (not used by the app)
shots/                test screenshots
tools/                Playwright test scripts, tools/make-phonemes.py and the source WAVs in tools/phoneme-src/ (not needed to run the app)
```

Run locally: `python3 -m http.server 8000` in this folder, then open http://localhost:8000/.
Deploy: push the folder contents to a GitHub repo and enable Pages (serve from the root of the branch). All paths are relative.

## Speech: letter-sound clips + Web Speech API

**Letter sounds are pre-rendered audio clips.** Every time a single sound is played, the app plays a small MP3 clip from `audio/` (`a.mp3` … `z.mp3`, `qu.mp3`): teaching a new sound, "hear the sound, tap the letter" prompts, tapping a letter tile, the sounds in the blend sequence, the sounds modelled after a correct blend/build, the answer shown after a second miss, and the sound buttons in the grown-up corner. The old speech-synthesis spellings ("sss", "tuh"…) and the letter-name fallback are no longer used for sounds.
**Whole words, key words, praise and sentences** still use the browser's built-in `speechSynthesis` (for example "sun." after the /s/ clip, or "hat!" after blending).

Clip playback details:
- Clips are decoded and played with the **Web Audio API** through the same AudioContext as the music. If Web Audio decoding fails, the clip plays through an HTML `<audio>` element instead.
- All 27 clips are fetched and decoded ahead of time after the page loads (about 114 KB total, each file 3–7 KB).
- The music ducks while clips play, using the same `onSpeakStart`/`onSpeakEnd` hooks as speech. Starting a new prompt stops any clip that is still playing.
- **iPad/iPhone unlock:** the first tap resumes the AudioContext and plays a silent buffer inside the gesture, together with the silent speech utterance.
- MP3 was chosen because every iOS Safari version plays it.

### Letter-sound clip source and licence
- Source: **Open Letter Sounds** by Purple Computer, https://github.com/purplecomputerorg/openlettersounds (zip: https://purplecomputerorg.github.io/openlettersounds/openlettersounds-en-us-marin.zip).
- Licence: **CC0 1.0 Universal** (public-domain dedication), no attribution required. The licence text is copied to `audio/LICENSE-CC0.txt` and `tools/phoneme-src/LICENSE`.
- The set has one clip for each of the 26 letter sounds, made for phonics: short vowels a/e/i/o/u as in apple/egg/itch/octopus/up, hard c and g, q = /kw/ as in queen, x = /ks/, with stop sounds clipped and no added "uh". The publisher marks every clip `"reviewed": true` (a person listened and chose it). The clips were generated with a speech model (gpt-audio, voice "marin") and released as CC0.
- Why not Piper: I first tried cutting sounds out of carrier words made with Piper `en_US-amy-medium`. The continuants and vowels came out usable, but initial **b** had no audible burst (the clip was just the start of the vowel), and **v** was hard to separate from its vowel. So I switched to this purpose-made CC0 set.

### Regenerating the clips
The source WAVs are kept in `tools/phoneme-src/`. To rebuild `audio/*.mp3`:
```
python3 tools/make-phonemes.py      # needs ffmpeg (libmp3lame) and numpy
```
The script trims silence, resamples to 22.05 kHz mono, adds short silent pads, levels each clip to the same loudness (peak no higher than -1.5 dBFS), and encodes 64 kbps MP3. `q.wav` becomes `qu.mp3`. `audio/` is not gitignored.

### Clip check (no listening possible on the build box)
Each clip was checked by duration, spectrogram, spectral centroid / high-frequency energy, and two speech recognisers (Whisper small.en and a wav2vec2 phoneme recogniser). Neither recogniser is reliable on isolated sounds, so the spectrogram evidence and the publisher's human review carry the most weight.

| Clip | Length | Evidence | Confidence |
|---|---|---|---|
| s | 0.57 s | strong hiss, centroid ~8.5 kHz | high |
| a | 0.45 s | steady short vowel; Whisper "a" | high |
| t | 0.30 s | sharp high-frequency burst; Whisper "Tch!" | high |
| p | 0.30 s | short soft burst, low centroid | high |
| i | 0.31 s | short vowel, F2 high (~2660) | high |
| n | 0.75 s | held nasal murmur, centroid ~210 Hz | high |
| m | 0.72 s | held nasal murmur; Whisper "Hmmm." | high |
| d | 0.30 s | short voiced burst; recogniser "d" | high |
| g | 0.33 s | voiced stop, recogniser "g"; a little voicing follows the release | medium-high |
| o | 0.36 s | open back vowel, F2 low (~1160) | high |
| c, k | 0.30 s | /k/ burst; Whisper "K." for k | high |
| e | 0.39 s | short front vowel | high |
| u | 0.34 s | central vowel | high |
| r | 0.73 s | held voiced sound, low formant region | medium-high |
| h | 0.30 s | short breathy sound; Whisper "Ha!" | high |
| b | 0.30 s | short voiced burst; Whisper "b", recogniser "b" | high |
| f | 0.59 s | held hiss, centroid ~7.5 kHz | high |
| l | 0.73 s | held voiced sound | medium-high |
| j | 0.30 s | burst then friction, then voicing | medium-high |
| v | 0.76 s | held voiced buzz, recogniser "v"; friction is weak, so it could sound close to a hum | medium |
| w | 0.34 s | glide; Whisper "Wha-", recogniser "w" | high |
| x | 0.62 s | /ks/, hiss; Whisper "Pssss" | high |
| y | 0.30 s | glide; Whisper "yeah" | high |
| z | 0.72 s | voiced; hiss only at the start, then mostly buzz | medium |
| qu | 0.30 s | /kw/ glide | medium-high |

Nobody has listened to the clips on the build box. **A grown-up should listen to all 27 clips on the target iPad before launch**, especially v, z and g.

### Web Speech settings (words and sentences)
- **Rate** about 0.8.
- **Voice choice:** prefers an `en-US` voice, then local (on-device) voices, then any English voice, then the default. Novelty voices are avoided. The list is refreshed on `voiceschanged`.
- **`speechSynthesis.cancel()`** runs before every new prompt, so prompts never overlap.
- **Music ducking:** music drops while speech or a clip plays. Because iOS Safari does not always fire `onend`, every utterance also has a length-based **timeout fallback**.
- A big **replay button** (🔊) sits on every prompt.
- `DR.PHONEMES` in `js/data.js` still holds the old TTS spellings (`say`), but they are no longer spoken. The app uses `cue` and `key` for the on-screen text and the key word.

## Offline and home-screen icons
- `sw.js` is a small service worker that caches the page, scripts, styles, fonts, icons and all 27 sound clips, using relative paths only, so it works from `/<repo>/`. It serves from the cache first. When app files change, bump `CACHE_VERSION` in `sw.js`.
- `icons/apple-touch-icon.png` (180×180) is the iOS home-screen icon. `icons/icon-180.png` and `icons/icon-512.png` are listed in the manifest.

## Music and sound effects licence
- Music and sound effects are **synthesized live in code** with the Web Audio API (`js/music.js`): an original upbeat instrumental rock loop (132 BPM, power-chord guitar, bass, drums, occasional melody), with no lyrics and no samples. It is original work made for this project and free to reuse.
- Music is quiet by default and ducks further while speech plays. The 🎵 button in the top bar mutes music and effects.
- The only third-party audio is the CC0 letter-sound clips in audio/ (see above).
- Font: **Andika** by SIL International, licensed under the **SIL Open Font License 1.1** (`fonts/OFL.txt`).
- All art is original SVG drawn in code.

## How to extend

**Add or change letters in a belt.** In `js/data.js`, edit the `letters` array of a level in `DR.LEVELS`. If you add a new letter, add its entry to `DR.PHONEMES`.

**Add CVC words.** Add them to `DR.WORDS` (words using letters taught up to the Blue belt) or `DR.WORDS_EXTRA` (words with j v w x y z, used in the Brown belt). Optionally add a picture emoji to `DR.PICTURES`; it is shown after a correct answer.

**Add sight words.** Add `{ w: "word", decodable: false }` to `DR.SIGHT`.

**Add a level/belt.** Add an object to `DR.LEVELS` with `id`, `belt`, `color`, `ink`, `place`, `kind` (`letters`, `blend`, `build`, `review` or `sight`) and `letters` if needed. Levels unlock in array order.

**Add a Dino Dex creature.** Add an entry to `DR.DEX` (`n`, `name`, `kind`, `art`, `unlock`, `fact`). `unlock` is a belt id or a points number. To add new art, add a shape list to `CREATURES` in `js/art.js`; the brick style is generated from the same shapes.

**Change spoken lines.** Edit `DR.LINES` in `js/data.js`.
