import os
import base64
import gzip
import shutil
import tempfile
from pathlib import Path

os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")

import spaces
import torch
import numpy as np
import whisper
from gradio import Server
from gradio.data_classes import FileData
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from google import genai


BASE_DIR = Path(__file__).resolve().parent
MODEL_NAME = "medium"
GEMINI_MODEL = "gemini-3.5-flash-lite"

if torch.cuda.is_available():
    DEVICE = "cuda"
elif torch.backends.mps.is_available():
    DEVICE = "mps"
else:
    DEVICE = "cpu"


SYSTEM_PROMPT = """
شما متخصص اصلاح خطاهای تبدیل گفتار فارسی به متن هستید.

متن ورودی توسط مدل Whisper از یک فایل صوتی فارسی استخراج شده
و ممکن است شامل اشتباهات تشخیص کلمات باشد.

وظیفه شما:
1. متن را از نظر معنایی و دستوری بررسی کن.
2. کلمات یا عبارت‌هایی را که احتمالاً اشتباه تشخیص داده شده‌اند اصلاح کن.
3. منظور اصلی گوینده را حفظ کن.
4. متن را بی‌دلیل بازنویسی یا خلاصه نکن.
5. هیچ اطلاعاتی به متن اضافه نکن.
6. اگر بخشی قابل تشخیص نیست، به‌جای حدس زدن آن را حفظ کن.

فقط متن اصلاح‌شده را برگردان.
هیچ توضیح اضافه‌ای ارائه نده.
"""


def set_alignment_heads_dense(self, dump):
    array = np.frombuffer(
        gzip.decompress(base64.b85decode(dump)),
        dtype=np.bool_
    ).copy()

    mask = torch.from_numpy(array).reshape(
        self.dims.n_text_layer,
        self.dims.n_text_head
    )

    self.register_buffer("alignment_heads", mask, persistent=False)


whisper.model.Whisper.set_alignment_heads = set_alignment_heads_dense

whisper_model = whisper.load_model(MODEL_NAME, device=DEVICE)


app = Server(title="Persian Speech-to-Text")

app.mount(
    "/static",
    StaticFiles(directory=str(BASE_DIR / "static")),
    name="static"
)


@app.get("/", response_class=HTMLResponse)
async def home():
    return (BASE_DIR / "index.html").read_text(encoding="utf-8")


@app.api(name="transcribe", concurrency_limit=1, time_limit=360)
@spaces.GPU(duration=60)
def transcribe(audio_file: FileData, file_name: str) -> str:
    if not audio_file or not audio_file.get("path"):
        raise ValueError("فایل صوتی دریافت نشد.")

    audio_path = Path(audio_file["path"])
    suffix = Path(file_name).suffix.lower()

    allowed_extensions = {
        ".wav", ".mp3", ".m4a", ".ogg", ".flac", ".webm"
    }

    if suffix not in allowed_extensions:
        raise ValueError(
            f"فرمت فایل پشتیبانی نمی‌شود: {suffix or 'نامشخص'}"
        )

    if not audio_path.exists() or audio_path.stat().st_size == 0:
        raise ValueError("فایل صوتی خالی است یا پیدا نشد.")

    with tempfile.NamedTemporaryFile(
        suffix=suffix,
        delete=False
    ) as temp_file:
        temp_path = Path(temp_file.name)

    try:
        shutil.copyfile(audio_path, temp_path)

        result = whisper_model.transcribe(
            str(temp_path),
            language="fa",
            task="transcribe",
            fp16=False,
            temperature=0,
            condition_on_previous_text=False
        )

        return result["text"].strip()

    finally:
        temp_path.unlink(missing_ok=True)


@app.api(name="correct", concurrency_limit=2, time_limit=120)
def correct(whisper_text: str, api_key: str) -> str:
    if not whisper_text or not whisper_text.strip():
        raise ValueError("ابتدا باید متن توسط Whisper تولید شود.")

    if not api_key or not api_key.strip():
        raise ValueError("لطفاً Gemini API Key را وارد کنید.")

    client = genai.Client(api_key=api_key.strip())

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=(
            f"{SYSTEM_PROMPT}\n\n"
            f"متن استخراج‌شده توسط Whisper:\n\n{whisper_text}"
        )
    )

    if not response.text:
        raise ValueError("Gemini پاسخ خالی برگرداند.")

    return response.text.strip()


if __name__ == "__main__":
    app.launch(show_error=True, ssr_mode=False)
