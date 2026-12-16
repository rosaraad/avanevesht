
from google import genai


GEMINI_MODEL = "gemini-3.5-flash-lite"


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


def correct_text(whisper_text: str, api_key: str) -> str:

    if not api_key or not api_key.strip():
        raise ValueError("Gemini API Key is required.")

    if not whisper_text or not whisper_text.strip():
        raise ValueError("Whisper text is empty.")

    client = genai.Client(api_key=api_key.strip())

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=f"""
{SYSTEM_PROMPT}

متن استخراج‌شده توسط Whisper:

{whisper_text}
"""
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response.")

    return response.text.strip()
