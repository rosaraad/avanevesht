import whisper
from pathlib import Path


MODEL_NAME = "medium"

model = None


def load_whisper_model():
    global model

    if model is None:
        model = whisper.load_model(MODEL_NAME)

    return model


def transcribe_audio(audio_path: str) -> str:
    whisper_model = load_whisper_model()

    result = whisper_model.transcribe(
        str(audio_path),
        language="fa",
        task="transcribe",
        fp16=False,
        temperature=0,
        condition_on_previous_text=False
    )

    return result["text"].strip()