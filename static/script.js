
import { Client, handle_file } from "https://cdn.jsdelivr.net/npm/@gradio/client@1.7.1/dist/index.min.js";

const audioFile = document.getElementById("audioFile");
const fileName = document.getElementById("fileName");
const audioPlayer = document.getElementById("audioPlayer");

const transcribeBtn = document.getElementById("transcribeBtn");
const correctBtn = document.getElementById("correctBtn");

const startRecordBtn = document.getElementById("startRecordBtn");
const stopRecordBtn = document.getElementById("stopRecordBtn");
const recordStatus = document.getElementById("recordStatus");

const whisperText = document.getElementById("whisperText");
const geminiText = document.getElementById("geminiText");

const whisperStatus = document.getElementById("whisperStatus");
const geminiStatus = document.getElementById("geminiStatus");

const whisperResult = document.getElementById("whisperResult");
const geminiResult = document.getElementById("geminiResult");

const apiKeyInput = document.getElementById("apiKey");
const toggleApiKeyBtn = document.getElementById("toggleApiKey");

let selectedFile = null;
let gradioClientPromise = null;
let mediaRecorder = null;
let audioChunks = [];
let audioStream = null;
let audioUrl = null;

function getGradioClient() {
    if (!gradioClientPromise) {
        gradioClientPromise = Client.connect("Rosaarad/persian-speech-to-text");
    }
    return gradioClientPromise;
}

function extractResult(result) {
    if (typeof result?.data?.[0] === "string") {
        return result.data[0];
    }

    if (typeof result?.data === "string") {
        return result.data;
    }

    throw new Error("پاسخ معتبر از سرور دریافت نشد.");
}

function resetResults() {
    whisperText.value = "";
    geminiText.value = "";

    whisperResult.hidden = true;
    geminiResult.hidden = true;

    correctBtn.disabled = true;

    whisperStatus.textContent = "";
    geminiStatus.textContent = "";

    apiKeyInput.value = "";
}

function setSelectedAudio(file) {
    if (!file) return;

    selectedFile = file;
    fileName.textContent = file.name;

    if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
    }

    audioUrl = URL.createObjectURL(file);
    audioPlayer.src = audioUrl;
    audioPlayer.hidden = false;

    resetResults();
}

toggleApiKeyBtn.addEventListener("click", () => {
    const isPassword = apiKeyInput.type === "password";

    apiKeyInput.type = isPassword ? "text" : "password";
    toggleApiKeyBtn.textContent = isPassword ? "مخفی کردن" : "نمایش";
});

audioFile.addEventListener("change", () => {
    const file = audioFile.files[0];

    if (file) {
        setSelectedAudio(file);
        recordStatus.textContent = "";
    }
});

startRecordBtn.addEventListener("click", async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        recordStatus.textContent = "مرورگر شما از قابلیت ضبط صدا پشتیبانی نمی‌کند.";
        return;
    }

    try {
        audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });

        const mimeTypes = [
            "audio/webm;codecs=opus",
            "audio/webm",
            "audio/mp4"
        ];

        const supportedMimeType = mimeTypes.find(type =>
            MediaRecorder.isTypeSupported(type)
        );

        mediaRecorder = supportedMimeType
            ? new MediaRecorder(audioStream, { mimeType: supportedMimeType })
            : new MediaRecorder(audioStream);

        audioChunks = [];

        mediaRecorder.addEventListener("dataavailable", event => {
            if (event.data.size > 0) {
                audioChunks.push(event.data);
            }
        });

        mediaRecorder.addEventListener("stop", () => {
            const mimeType = mediaRecorder.mimeType || "audio/webm";
            const extension = mimeType.includes("mp4") ? "m4a" : "webm";

            const audioBlob = new Blob(audioChunks, { type: mimeType });
            const recordedFile = new File(
                [audioBlob],
                `recording.${extension}`,
                { type: mimeType }
            );

            setSelectedAudio(recordedFile);

            recordStatus.textContent = "ضبط صدا با موفقیت انجام شد.";

            audioStream?.getTracks().forEach(track => track.stop());
            audioStream = null;

            startRecordBtn.disabled = false;
            stopRecordBtn.disabled = true;
        });

        mediaRecorder.addEventListener("error", () => {
            recordStatus.textContent = "خطا در ضبط صدا رخ داد.";

            audioStream?.getTracks().forEach(track => track.stop());
            audioStream = null;

            startRecordBtn.disabled = false;
            stopRecordBtn.disabled = true;
        });

        mediaRecorder.start();

        startRecordBtn.disabled = true;
        stopRecordBtn.disabled = false;

        recordStatus.textContent = "در حال ضبط صدا...";

        audioPlayer.hidden = true;
        selectedFile = null;
        resetResults();

    } catch (error) {
        recordStatus.textContent = "دسترسی به میکروفون امکان‌پذیر نیست: " + error.message;
    }
});

stopRecordBtn.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.stop();
        recordStatus.textContent = "در حال آماده‌سازی فایل صوتی...";
    }
});

transcribeBtn.addEventListener("click", async () => {
    if (!selectedFile) {
        whisperStatus.textContent = "لطفاً ابتدا یک فایل صوتی انتخاب یا ضبط کنید.";
        return;
    }

    transcribeBtn.disabled = true;
    correctBtn.disabled = true;

    whisperStatus.textContent = "در حال تبدیل صوت به متن با Whisper...";
    whisperResult.hidden = true;
    geminiResult.hidden = true;

    try {
        const client = await getGradioClient();

        const result = await client.predict("/transcribe", {
            audio_file: handle_file(selectedFile),
            file_name: selectedFile.name
        });

        const text = extractResult(result);

        whisperText.value = text;
        whisperResult.hidden = false;

        correctBtn.disabled = !text.trim();

        whisperStatus.textContent = "تبدیل صوت با موفقیت انجام شد.";

    } catch (error) {
        whisperStatus.textContent = "خطا: " + (error?.message || error);

    } finally {
        transcribeBtn.disabled = false;
    }
});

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
        const client = await getGradioClient();

        const result = await client.predict("/correct", {
            whisper_text: text,
            api_key: apiKey
        });

        geminiText.value = extractResult(result);
        geminiResult.hidden = false;

        geminiStatus.textContent = "متن با موفقیت توسط Gemini اصلاح شد.";

    } catch (error) {
        geminiStatus.textContent = "خطا: " + (error?.message || error);

    } finally {
        correctBtn.disabled = false;
    }
});

window.copyText = async function(elementId) {
    const text = document.getElementById(elementId).value;

    try {
        await navigator.clipboard.writeText(text);
    } catch (error) {
        console.error("Copy failed:", error);
    }
};

window.addEventListener("beforeunload", () => {
    audioStream?.getTracks().forEach(track => track.stop());

    if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
    }
});
