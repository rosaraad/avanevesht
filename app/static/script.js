
const audioFile = document.getElementById("audioFile");
const fileName = document.getElementById("fileName");
const audioPlayer = document.getElementById("audioPlayer");

const transcribeBtn = document.getElementById("transcribeBtn");
const correctBtn = document.getElementById("correctBtn");

const whisperText = document.getElementById("whisperText");
const geminiText = document.getElementById("geminiText");

const whisperStatus = document.getElementById("whisperStatus");
const geminiStatus = document.getElementById("geminiStatus");

const whisperResult = document.getElementById("whisperResult");
const geminiResult = document.getElementById("geminiResult");

const apiKeyInput = document.getElementById("apiKey");
const toggleApiKeyBtn = document.getElementById("toggleApiKey");

let selectedFile = null;


// Response Handler

async function getResponseData(response) {
    const responseText = await response.text();

    if (!responseText.trim()) {
        throw new Error(
            `سرور پاسخ خالی برگرداند. Status: ${response.status}`
        );
    }

    try {
        return JSON.parse(responseText);
    } catch {
        throw new Error(
            `پاسخ سرور JSON معتبر نیست. Status: ${response.status}`
        );
    }
}


// Show / Hide API Key

toggleApiKeyBtn.addEventListener("click", () => {
    const isPassword = apiKeyInput.type === "password";

    apiKeyInput.type = isPassword ? "text" : "password";

    toggleApiKeyBtn.textContent = isPassword ? "مخفی کردن" : "نمایش";
});


// Audio File Selection

audioFile.addEventListener("change", () => {
    selectedFile = audioFile.files[0];

    if (!selectedFile) return;

    fileName.textContent = selectedFile.name;

    audioPlayer.src = URL.createObjectURL(selectedFile);
    audioPlayer.hidden = false;

    whisperText.value = "";
    geminiText.value = "";

    whisperResult.hidden = true;
    geminiResult.hidden = true;

    correctBtn.disabled = true;

    whisperStatus.textContent = "";
    geminiStatus.textContent = "";

    apiKeyInput.value = "";
});


// Whisper Transcription

transcribeBtn.addEventListener("click", async () => {
    if (!selectedFile) {
        whisperStatus.textContent = "لطفاً ابتدا یک فایل صوتی انتخاب کنید.";
        return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    transcribeBtn.disabled = true;
    correctBtn.disabled = true;

    whisperStatus.textContent = "در حال تبدیل صوت به متن با Whisper...";

    whisperResult.hidden = true;
    geminiResult.hidden = true;

    try {
        const response = await fetch("/api/transcribe", {
            method: "POST",
            body: formData
        });

        const data = await getResponseData(response);

        if (!response.ok) {
            throw new Error(data.detail || "Transcription failed.");
        }

        if (typeof data.whisper_text !== "string") {
            throw new Error("متن معتبری از Whisper دریافت نشد.");
        }

        whisperText.value = data.whisper_text;

        whisperResult.hidden = false;

        correctBtn.disabled = !data.whisper_text.trim();

        whisperStatus.textContent = "تبدیل صوت با موفقیت انجام شد.";

    } catch (error) {
        whisperStatus.textContent = "خطا: " + error.message;

    } finally {
        transcribeBtn.disabled = false;
    }
});


// Gemini Text Correction

correctBtn.addEventListener("click", async () => {
    const text = whisperText.value.trim();
    const apiKey = apiKeyInput.value.trim();

    if (!text) {
        geminiStatus.textContent = "ابتدا متن Whisper را تولید کنید.";
        return;
    }

    if (!apiKey) {
        geminiStatus.textContent = "لطفاً Gemini API Key را وارد کنید.";
        apiKeyInput.focus();
        return;
    }

    correctBtn.disabled = true;

    geminiStatus.textContent = "Gemini در حال اصلاح متن است...";

    geminiResult.hidden = true;

    try {
        const response = await fetch("/api/correct", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                whisper_text: text,
                api_key: apiKey
            })
        });

        const data = await getResponseData(response);

        if (!response.ok) {
            throw new Error(data.detail || "Text correction failed.");
        }

        if (typeof data.gemini_text !== "string") {
            throw new Error("متن معتبری از Gemini دریافت نشد.");
        }

        geminiText.value = data.gemini_text;

        geminiResult.hidden = false;

        geminiStatus.textContent = "متن با موفقیت توسط Gemini اصلاح شد.";

    } catch (error) {
        geminiStatus.textContent = "خطا: " + error.message;

    } finally {
        correctBtn.disabled = false;
    }
});


// Copy Text

async function copyText(elementId) {
    const text = document.getElementById(elementId).value;

    try {
        await navigator.clipboard.writeText(text);

    } catch (error) {
        console.error("Copy failed:", error);
    }
}
