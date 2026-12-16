import tempfile
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi import Request
from pydantic import BaseModel

from app.services.whisper_service import transcribe_audio
from app.services.gemini_service import correct_text


BASE_DIR = Path(__file__).resolve().parent

app = FastAPI(
    title="Persian Speech-to-Text",
    description="Persian speech transcription using Whisper and Gemini"
)

app.mount(
    "/static",
    StaticFiles(directory=BASE_DIR / "static"),
    name="static"
)

templates = Jinja2Templates(
    directory=BASE_DIR / "templates"
)


class CorrectionRequest(BaseModel):
    whisper_text: str
    api_key: str


@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html"
    )


@app.post("/api/transcribe")
def transcribe(file: UploadFile = File(...)):

    allowed_extensions = {
        ".wav", ".mp3", ".m4a", ".ogg", ".flac", ".webm"
    }

    suffix = Path(file.filename or "").suffix.lower()

    if suffix not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="فرمت فایل صوتی پشتیبانی نمی‌شود."
        )

    try:
        audio_bytes = file.file.read()

        if not audio_bytes:
            raise HTTPException(
                status_code=400,
                detail="فایل صوتی خالی است."
            )

        with tempfile.NamedTemporaryFile(
            suffix=suffix,
            delete=False
        ) as temp_file:
            temp_file.write(audio_bytes)
            temp_path = temp_file.name

        try:
            text = transcribe_audio(temp_path)
        finally:
            Path(temp_path).unlink(missing_ok=True)

        return {
            "whisper_text": text
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"خطا در تبدیل صوت به متن: {str(error)}"
        )


@app.post("/api/correct")
def improve_text(data: CorrectionRequest):

    if not data.whisper_text.strip():
        raise HTTPException(
            status_code=400,
            detail="ابتدا باید متن توسط Whisper تولید شود."
        )

    if not data.api_key.strip():
        raise HTTPException(
            status_code=400,
            detail="لطفاً Gemini API Key را وارد کنید."
        )

    try:
        improved_text = correct_text(
            data.whisper_text,
            data.api_key
        )

        return {
            "gemini_text": improved_text
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="خطا در اصلاح متن با Gemini. لطفاً API Key و تنظیمات درخواست را بررسی کنید."
        )