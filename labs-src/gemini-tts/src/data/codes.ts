export const SINGLE = String.raw`import base64
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()
if not os.getenv("GEMINI_API_KEY"):
    raise RuntimeError("Missing GEMINI_API_KEY in environment.")

client = genai.Client(http_options={"api_version": "v1beta"})

interaction = client.interactions.create(
    model="gemini-3.8-flash-tts",
    input=[{
        "type": "user_input",
        "content": [{
            "type": "text",
            "text": "أهلاً يا إسلام! كده شغلت أول موديل TTS بنجاح.",
            "annotations": [{
                "type": "speech_metadata",
                "style": "warm and encouraging, natural Egyptian pace",
            }],
        }],
    }],
    response_format={"type": "audio"},
    generation_config={"speech_config": [{"voice": "Charon"}]},
)

audio_block = interaction.output_audio
if not audio_block or not audio_block.data:
    raise RuntimeError("No audio returned by the model.")

audio_bytes = base64.b64decode(audio_block.data)
with open("hello_islam.wav", "wb") as f:
    f.write(audio_bytes)`;

export const DIALOGUE = String.raw`import base64
from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client(http_options={"api_version": "v1beta"})

turns = [
    {
        "type": "text",
        "text": "يا علاء، الصوت الخام فعلاً بياخد تلاتة ميجا في الدقيقة؟",
        "annotations": [{
            "type": "speech_metadata",
            "speaker": "Islam",
            "style": "curious and upbeat, casual Egyptian Arabic",
        }],
    },
    {
        "type": "text",
        "text": "أيوه بالظبط! <pause short> ولو ما ضغطتوش <laugh> الباقة هتخلص.",
        "annotations": [{
            "type": "speech_metadata",
            "speaker": "Alaa",
            "style": "calm, friendly senior mentor tone",
        }],
    },
]

interaction = client.interactions.create(
    model="gemini-3.8-flash-tts",
    input=[{"type": "user_input", "content": turns}],
    response_format={"type": "audio"},
    generation_config={
        "speech_config": {
            "speakers": [
                {"speaker": "Islam", "voice": "Puck"},
                {"speaker": "Alaa", "voice": "Charon"},
            ]
        }
    },
)

with open("session_intro.wav", "wb") as f:
    f.write(base64.b64decode(interaction.output_audio.data))`;

export const STREAMING = String.raw`import base64
import wave
from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client(http_options={"api_version": "v1beta"})

stream = client.interactions.create(
    model="gemini-3.8-flash-lite-tts",
    input=[{
        "type": "user_input",
        "content": [{
            "type": "text",
            "text": "أول ما أول جزء صوتي يجهز، بنستلمه فوراً قبل الباقي.",
            "annotations": [{
                "type": "speech_metadata",
                "style": "clear and steady",
            }],
        }],
    }],
    response_format={
        "type": "audio",
        "mime_type": "audio/l16",
        "sample_rate": 24000,
    },
    generation_config={"speech_config": [{"voice": "Achird"}]},
    stream=True,
)

with wave.open("streamed_output.wav", "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(24000)
    for event in stream:
        if event.event_type == "step.delta" and event.delta.type == "audio":
            chunk = base64.b64decode(event.delta.data)
            wf.writeframes(chunk)`;

export const STREAMING_LIVE_PLAY = String.raw`import base64
import sounddevice as sd
from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client(http_options={"api_version": "v1beta"})

stream = client.interactions.create(
    model="gemini-3.8-flash-lite-tts",
    input=[{
        "type": "user_input",
        "content": [{
            "type": "text",
            "text": "دلوقتي إنت بتسمعني لايف على السماعة من غير ما نستنى الملف يخلص!",
            "annotations": [{"type": "speech_metadata", "style": "friendly, natural pace"}],
        }],
    }],
    response_format={"type": "audio", "mime_type": "audio/l16", "sample_rate": 24000},
    generation_config={"speech_config": [{"voice": "Achird"}]},
    stream=True,
)

# نفتح قناة مباشرة لكارت الصوت (24kHz · Mono · 16-bit signed PCM)
with sd.RawOutputStream(samplerate=24000, channels=1, dtype="int16") as speaker:
    for event in stream:
        if event.event_type == "step.delta" and event.delta.type == "audio":
            pcm_chunk = base64.b64decode(event.delta.data)
            speaker.write(pcm_chunk)  # السماعة تنطقه فوراً!`;

export const BATCH_API = String.raw`import base64, json, time
from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client(http_options={"api_version": "v1beta"})

# 1) نجهّز ملف JSONL: كل سطر = طلب صوت واحد مستقل
articles = [
    {"id": "ep01", "text": "أهلاً بكم في الحلقة الأولى من بودكاست البرمجة."},
    {"id": "ep02", "text": "النهارده هنتكلم عن ضغط الصوت وتوفير الباقة."},
]
with open("tts_jobs.jsonl", "w", encoding="utf-8") as f:
    for item in articles:
        job = {
            "key": item["id"],
            "request": {
                "model": "gemini-3.8-flash-lite-tts",
                "input": [{"type": "user_input", "content": [{
                    "type": "text", "text": item["text"],
                    "annotations": [{"type": "speech_metadata", "style": "warm and clear"}],
                }]}],
                "response_format": {"type": "audio"},
                "generation_config": {"speech_config": [{"voice": "Charon"}]},
            },
        }
        f.write(json.dumps(job, ensure_ascii=False) + "\n")

# 2) نرفع الملف ونشغّل Batch Job (خصم 50% على التكلفة)
uploaded = client.files.upload(file="tts_jobs.jsonl", config={"mime_type": "jsonl"})
batch_job = client.batches.create(
    model="gemini-3.8-flash-lite-tts",
    src=uploaded.name,
    config={"display_name": "podcast-episodes-batch"},
)

# 3) نتابع الحالة كل شوية لحد ما تخلص (عادة دقايق لحد 24 ساعة)
while batch_job.state.name in ("JOB_STATE_PENDING", "JOB_STATE_RUNNING"):
    time.sleep(30)
    batch_job = client.batches.get(name=batch_job.name)

# 4) ننزل ملف النتائج ونفك كل ملف WAV لوحده
result_bytes = client.files.download(file=batch_job.dest.file_name)
for line in result_bytes.decode("utf-8").splitlines():
    row = json.loads(line)
    wav_data = base64.b64decode(row["response"]["output_audio"]["data"])
    with open(f"{row['key']}.wav", "wb") as out:
        out.write(wav_data)`;

export const BAD = String.raw`import base64, wave
from google import genai

client = genai.Client(api_key="AIzaSy-EXPOSED-KEY-EXAMPLE")  # (1)
raw_article = open("article.txt", encoding="utf-8").read()

while True:  # (2)
    try:
        res = client.interactions.create(
            model="gemini-2.5-flash-preview-tts",  # (3)
            input=[{"type": "user_input", "content": [{
                "type": "text",
                "text": "Read warmly: " + raw_article,  # (4)
            }]}],
            response_format={"type": "audio"},
            generation_config={"speech_config": [{"voice": "Charon"}]},
        )
        break
    except Exception:
        continue

with wave.open("out.wav", "wb") as wf:  # (5)
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(16000)
    wf.writeframes(base64.b64decode(res.output_audio.data))`;

export const GOOD = String.raw`import base64, io, os, random, re, time, wave
from dotenv import load_dotenv
from google import genai
from google.genai import errors

RETRYABLE_CODES = {408, 429, 500, 502, 503, 504}
MODEL_ID = "gemini-3.8-flash-lite-tts"

def normalize_for_speech(text: str) -> str:
    text = re.sub(r"https?://\S+", "الرابط في المرفق", text)
    return re.sub(r"\s+", " ", text).strip()

def chunk_by_sentence(text: str, max_chars: int = 900) -> list[str]:
    sentences = re.split(r"(?<=[.!؟])\s+", text)
    chunks, current = [], ""
    for s in sentences:
        if len(s) > max_chars:
            raise ValueError("Sentence exceeds safe chunk length.")
        if current and len(current) + len(s) + 1 > max_chars:
            chunks.append(current)
            current = s
        else:
            current = f"{current} {s}".strip()
    if current:
        chunks.append(current)
    return chunks

def synthesize_chunk(client, text: str, voice: str, retries: int = 4):
    style_meta = [{"type": "speech_metadata", "style": "warm and clear"}]
    for attempt in range(retries):
        try:
            res = client.interactions.create(
                model=MODEL_ID,
                input=[{"type": "user_input", "content": [{
                    "type": "text", "text": text, "annotations": style_meta,
                }]}],
                response_format={"type": "audio"},
                generation_config={"speech_config": [{"voice": voice}]},
            )
            if not res.output_audio or not res.output_audio.data:
                raise RuntimeError("Empty audio response.")
            return base64.b64decode(res.output_audio.data)
        except errors.APIError as exc:
            code = getattr(exc, "code", None)
            if code not in RETRYABLE_CODES or attempt == retries - 1:
                raise
            delay = (2 ** attempt) + random.uniform(0.0, 0.5)
            time.sleep(delay)

def article_to_wav(raw_text: str, out_path: str, voice: str = "Charon"):
    load_dotenv()
    if not os.getenv("GEMINI_API_KEY"):
        raise RuntimeError("Set GEMINI_API_KEY in environment first.")
    client = genai.Client(http_options={"api_version": "v1beta"})
    chunks = chunk_by_sentence(normalize_for_speech(raw_text))
    frames, params, silence = [], None, b""
    for ch in chunks:
        wav_bytes = synthesize_chunk(client, ch, voice)
        with wave.open(io.BytesIO(wav_bytes), "rb") as wf_in:
            if params is None:
                params = wf_in.getparams()
                silence = b"\x00\x00" * int(params.framerate * 0.35)
            frames.append(wf_in.readframes(wf_in.getnframes()))
    with wave.open(out_path, "wb") as wf_out:
        wf_out.setparams(params)
        wf_out.writeframes(silence.join(frames))`;
