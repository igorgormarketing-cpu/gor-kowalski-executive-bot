"""
KOWALSKI 360° OFFLINE WAKE-WORD VOICE DAEMON (v1.0 — PC1-STUDIO i9-14900KF)
- 100% Offline Background Listening (faster-whisper int8): ZERO audio leaves PC until wake word is heard!
- Wake Words: קובלסקי / קואלסקי / קוולסקי / Kowalski / Ковальски (auto-detects Hebrew, Russian, English)
- Direct Token-Secured Loopback Bridge to Unified Kowalski Owner Brain (http://127.0.0.1:3000/api/owner-voice)
- Human-Grade Neural Voice Output (edge-tts: he-IL-AvriNeural / ru-RU-DmitryNeural / en-US-GuyNeural) + MP3 fallback
- Zero Self-Echo (mic paused/flushed while speaking) + Active 15s Follow-Up Window + Graceful Sleep
"""

import asyncio
import base64
import io
import json
import os
import queue
import re
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
import urllib.request
import wave
import winsound
from datetime import datetime

import numpy as np
import sounddevice as sd
from faster_whisper import WhisperModel

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TOKEN_FILE = os.path.join(BASE_DIR, "data", "local_voice_token.key")
LOG_FILE = os.path.join(os.path.dirname(__file__), "kowalski_voice.log")
PID_FILE = os.path.join(os.path.dirname(__file__), "kowalski_voice.pid")
API_URL = "http://127.0.0.1:3000/api/owner-voice"

SAMPLE_RATE = 16000
BLOCK_SIZE = 1024
SILENCE_THRESHOLD = 0.008
SILENCE_DURATION = 0.55       # Ultra-fast endpointing (550ms)
MIN_SPEECH_DURATION = 0.35
MAX_UTTERANCE_SEC = 14.0
FOLLOWUP_WINDOW_SEC = 15.0    # Continue talking naturally for 15s without repeating wake word

# Strict Wake-Up Command (allows commas/punctuation from Whisper, never triggers on casual mentions of "קובלסקי"!)
_KOW = r"(?:קוב[לו]?\s*סקי|קואל\s*סקי|קוול\s*סקי|קבל\s*סקי|כוול\s*סקי|kowalsk[iy]|ковальск[ий]*)"
_SEP = r"[\s,.:;!?-]{1,8}"
_WAKE_VERB = r"(?:תתעורר|תתאורר|תתערר|התעורר|להתעורר|תתעוררי|קום|תתעורר|שומע|אתה\s+כאן|היי|שלום|wake\s*up|проснись|эй)"
WAKE_PATTERNS = [
    rf"{_KOW}{_SEP}{_WAKE_VERB}",
    rf"{_WAKE_VERB}{_SEP}{_KOW}",
]
WAKE_RE = re.compile("|".join(WAKE_PATTERNS), re.IGNORECASE)

SLEEP_RE = re.compile(r"(שקט|תשתוק|לך לישון|תודה קובלסקי|סיום|тихо|спать|хватит|stop listening)", re.IGNORECASE)

NO_WIN = 0x08000000  # subprocess.CREATE_NO_WINDOW
is_speaking = threading.Event()
audio_queue: "queue.Queue[np.ndarray]" = queue.Queue(maxsize=250)


def log(msg: str):
    line = f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] {msg}"
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass
    print(line, flush=True)


def detect_lang(text: str) -> str:
    if re.search(r"[\u0400-\u04FF]", text):
        return "ru"
    if re.search(r"[\u0590-\u05FF]", text):
        return "he"
    return "en"


def normalize_for_speech(text: str) -> str:
    t = str(text or "")
    t = re.sub(r"https?://\S+", "", t)
    t = re.sub(r"🐧\s*\*?קובלסקי\*?\s*🔸?", "", t)
    t = re.sub(r"🫡\s*\*?קובלסקי\*?\s*", "", t)
    t = re.sub(r"₪\s?(\d+)", r"\1 שקלים", t)
    t = re.sub(r"(\d+)\s*דק[׳']", r"\1 דקות", t)
    for pat, rep in [
        (r"\bCRM\b", "סי אר אם"),
        (r"\bSEO\b", "אס אי או"),
        (r"\bAI\b", "איי איי"),
        (r"\bTWIN\b", "טווין"),
        (r"\bGOR\b", "גור"),
        (r"\bWhatsApp\b", "וואטסאפ"),
        (r"\bPDF\b", "פי די אף"),
    ]:
        t = re.sub(pat, rep, t, flags=re.IGNORECASE)
    t = re.sub(r"[*_~`#|>\[\]•·—–]", " ", t)
    t = re.sub(r"[\U00010000-\U0010ffff]", "", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t[:480]


def read_local_token() -> str:
    try:
        with open(TOKEN_FILE, "r", encoding="utf-8") as f:
            return f.read().strip()
    except Exception:
        return ""


def play_mp3_blocking(mp3_path: str):
    uri = "file:///" + mp3_path.replace("\\", "/")
    ps_cmd = (
        "Add-Type -AssemblyName presentationCore; "
        "$p = New-Object System.Windows.Media.MediaPlayer; "
        f"$p.Open([Uri]'{uri}'); "
        "$p.Volume = 1.0; "
        "$p.Play(); "
        "$t0 = Get-Date; "
        "while (-not $p.NaturalDuration.HasTimeSpan -and ((Get-Date)-$t0).TotalSeconds -lt 4) { Start-Sleep -Milliseconds 60 }; "
        "$dur = if ($p.NaturalDuration.HasTimeSpan) { $p.NaturalDuration.TimeSpan.TotalMilliseconds } else { 3000 }; "
        "Start-Sleep -Milliseconds ([int]$dur + 180); "
        "$p.Stop(); $p.Close();"
    )
    subprocess.run(
        ["powershell", "-NoProfile", "-WindowStyle", "Hidden", "-Command", ps_cmd],
        creationflags=NO_WIN,
        timeout=35,
        check=False,
    )


async def _edge_tts_to_file(text: str, voice: str, rate: str, out_path: str):
    import edge_tts
    comm = edge_tts.Communicate(text, voice=voice, rate=rate)
    await comm.save(out_path)


def synthesize_mp3(text: str, lang: str, out_path: str) -> bool:
    # 1. Primary (~250ms, 100% reliable): Chunked Google Translate MP3 stream (Hebrew iw / Russian ru / English en)
    try:
        tl = "iw" if lang == "he" else ("ru" if lang == "ru" else "en")
        words = text.split()
        chunks = []
        cur = ""
        for w in words:
            if len(cur) + len(w) + 1 <= 175:
                cur = (cur + " " + w).strip()
            else:
                if cur:
                    chunks.append(cur)
                cur = w
        if cur:
            chunks.append(cur)
        audio_bytes = bytearray()
        for ch in chunks[:5]:
            url = f"https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl={tl}&q={urllib.parse.quote(ch)}"
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
            with urllib.request.urlopen(req, timeout=6) as resp:
                audio_bytes.extend(resp.read())
        if len(audio_bytes) > 500:
            with open(out_path, "wb") as f:
                f.write(audio_bytes)
            return True
    except Exception as e:
        log(f"[Primary TTS Error] {e}")

    # 2. Secondary fallback: Edge Neural TTS
    voice = "he-IL-AvriNeural" if lang == "he" else ("ru-RU-DmitryNeural" if lang == "ru" else "en-US-GuyNeural")
    try:
        asyncio.run(_edge_tts_to_file(text, voice, "+10%", out_path))
        if os.path.exists(out_path) and os.path.getsize(out_path) > 800:
            return True
    except Exception as e:
        log(f"[Secondary EdgeTTS Error] {e}")
    return False


def read_gemini_api_key() -> str:
    env_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if len(env_key) > 15:
        return env_key
    env_path = os.path.join(BASE_DIR, ".env")
    try:
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                if line.strip().startswith("GEMINI_API_KEY="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
    except Exception:
        pass
    return ""


def synthesize_gemini_male_wav(text: str, out_wav: str) -> bool:
    api_key = read_gemini_api_key()
    if not api_key:
        return False
    payload = json.dumps({
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": "Charon"}
                }
            }
        }
    }, ensure_ascii=False).encode("utf-8")
    for model_name in ("gemini-3.8-flash-lite-tts", "gemini-2.5-flash-preview-tts"):
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={urllib.parse.quote(api_key)}"
            req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json; charset=utf-8"}, method="POST")
            with urllib.request.urlopen(req, timeout=14) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                inline = data["candidates"][0]["content"]["parts"][0]["inlineData"]
                mime = str(inline.get("mimeType", "")).lower()
                raw = base64.b64decode(inline["data"])
                if len(raw) < 1000:
                    continue
                if "wav" in mime or raw[:4] == b"RIFF":
                    with open(out_wav, "wb") as f:
                        f.write(raw)
                else:
                    with wave.open(out_wav, "wb") as wf:
                        wf.setnchannels(1)
                        wf.setsampwidth(2)
                        wf.setframerate(24000)
                        wf.writeframes(raw)
                return True
        except Exception as e:
            log(f"[Gemini Male TTS {model_name} err] {e}")
    return False


def speak(text: str, lang: str = None):
    clean = normalize_for_speech(text)
    if not clean:
        return
    if not lang:
        lang = detect_lang(clean)
    wav_path = os.path.join(tempfile.gettempdir(), "kowalski_male_reply.wav")
    mp3_path = os.path.join(tempfile.gettempdir(), "kowalski_pc_reply.mp3")
    is_speaking.set()
    try:
        # 1. PRIMARY: Google Gemini Studio Male Voice (Charon) -> Instant native Windows WAV playback!
        if synthesize_gemini_male_wav(clean, wav_path):
            winsound.PlaySound(wav_path, winsound.SND_FILENAME)
        elif synthesize_mp3(clean, lang, mp3_path):
            play_mp3_blocking(mp3_path)
    finally:
        # Flush any buffered mic frames captured during playback (zero self-echo)
        while not audio_queue.empty():
            try:
                audio_queue.get_nowait()
            except queue.Empty:
                break
        time.sleep(0.15)
        is_speaking.clear()


def ask_kowalski_brain(query: str, lang: str) -> str:
    q = query.strip()
    lower = q.lower()

    # Instant 0ms local presence / time responses
    if not q or re.fullmatch(r"(אתה כאן\??|שומע\??|היי|שלום|מה נשמע\??|ты здесь\??|привет|hello|are you there\??)", lower):
        if lang == "ru":
            return "Да, Игорь, Ковальски на связи и слушает. Чем помочь?"
        if lang == "en":
            return "Yes Igor, Kowalski is here and listening. How can I help?"
        return "כן איגור, אני כאן ושומע אותך מצוין. במה לעזור?"

    if re.search(r"(מה השעה|сколько времени|what time)", lower):
        now_str = datetime.now().strftime("%H:%M")
        return f"Сейчас {now_str}, Игорь." if lang == "ru" else f"השעה עכשיו {now_str}, איגור."

    token = read_local_token()
    if not token:
        return "קובלסקי לא מצא את מפתח האבטחה המקומי. בדוק שהשרת בפורט 3000 רץ."

    payload = json.dumps({"text": q}, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        API_URL,
        data=payload,
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "X-Kowalski-Local-Token": token,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return str(data.get("reply") or "קיבלתי איגור.")
    except Exception as e:
        log(f"[Brain Bridge Error] {e}")
        return "לא הצלחתי להתחבר למוח של קובלסקי כרגע, איגור. נסה שוב בעוד רגע."


def audio_callback(indata, frames, time_info, status):
    if is_speaking.is_set():
        return
    try:
        audio_queue.put_nowait(indata.copy().flatten())
    except queue.Full:
        pass


def main():
    with open(PID_FILE, "w", encoding="utf-8") as f:
        f.write(str(os.getpid()))

    log("====================================================")
    log("🎙️ KOWALSKI 360° OFFLINE VOICE DAEMON STARTING...")
    log("====================================================")

    t0 = time.time()
    model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=8)
    log(f"✅ Whisper 'small' (int8, 8 threads) loaded in {time.time() - t0:.2f}s (100% offline)")

    # Quick startup confirmation chime/voice
    speak("קובלסקי דרוך ומאזין לך במחשב, איגור.", "he")

    active_until = 0.0
    speech_chunks = []
    speaking_now = False
    silence_blocks = 0
    silence_limit = int((SILENCE_DURATION * SAMPLE_RATE) / BLOCK_SIZE)
    min_blocks = int((MIN_SPEECH_DURATION * SAMPLE_RATE) / BLOCK_SIZE)
    max_blocks = int((MAX_UTTERANCE_SEC * SAMPLE_RATE) / BLOCK_SIZE)

    with sd.InputStream(samplerate=SAMPLE_RATE, channels=1, dtype="float32", blocksize=BLOCK_SIZE, callback=audio_callback):
        log("🟢 Microphone active & listening 100% offline for wake word: 'קובלסקי' / 'Kowalski' / 'Ковальски'")
        while True:
            try:
                chunk = audio_queue.get(timeout=0.5)
            except queue.Empty:
                continue

            if is_speaking.is_set():
                speech_chunks.clear()
                speaking_now = False
                silence_blocks = 0
                continue

            rms = float(np.sqrt(np.mean(chunk ** 2)))
            if rms > SILENCE_THRESHOLD:
                speaking_now = True
                silence_blocks = 0
                speech_chunks.append(chunk)
                if len(speech_chunks) < max_blocks:
                    continue
            elif speaking_now:
                silence_blocks += 1
                speech_chunks.append(chunk)
                if silence_blocks < silence_limit:
                    continue
            else:
                continue

            # Utterance finished — transcribe offline
            utterance = np.concatenate(speech_chunks)
            chunk_count = len(speech_chunks)
            speech_chunks.clear()
            speaking_now = False
            silence_blocks = 0

            if chunk_count < min_blocks:
                continue

            try:
                t_stt = time.time()
                segments, info = model.transcribe(
                    utterance,
                    language="he",
                    beam_size=1,
                    best_of=1,
                    without_timestamps=True,
                    condition_on_previous_text=False,
                    vad_filter=True,
                    initial_prompt="קובלסקי, איגור, גור מרקטינג, יומן, פגישות, דוח פעילות, מה השעה, CRM",
                )
                heard = " ".join(seg.text.strip() for seg in segments).strip()
                stt_ms = int((time.time() - t_stt) * 1000)
                if not heard or len(heard) < 2:
                    continue

                now = time.time()
                has_wake = bool(WAKE_RE.search(heard))
                in_followup = now < active_until

                if not has_wake and not in_followup:
                    continue

                log(f"👂 Heard ({info.language}, {stt_ms}ms, wake={has_wake}): \"{heard}\"")
                lang = "ru" if info.language == "ru" else ("en" if info.language == "en" else detect_lang(heard))

                if SLEEP_RE.search(heard) and (has_wake or in_followup):
                    active_until = 0.0
                    log("💤 Returning to silent standby")
                    speak("בסדר איגור, אני שקט וממתין שתקרא לי.", "he" if lang != "ru" else "ru")
                    continue

                # Strip wake word from command
                cleaned = WAKE_RE.sub("", heard).strip(" ,.!?:;-")
                t_reply = time.time()
                reply = ask_kowalski_brain(cleaned, lang)
                reply_ms = int((time.time() - t_reply) * 1000)
                log(f"🗣️ Reply ({reply_ms}ms): {reply[:140]}")
                speak(reply, lang)
                active_until = time.time() + FOLLOWUP_WINDOW_SEC
            except Exception as ex:
                log(f"[Transcribe/Handle Error] {ex}")


if __name__ == "__main__":
    main()
