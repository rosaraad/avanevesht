# 🎙️ Persian Speech-to-Text

An AI-powered Persian speech recognition application exploring the impact of **LLM-based post-processing** on transcription quality.

The project compares two approaches:

- **Whisper:** Direct audio transcription.
- **Whisper + Gemini:** Whisper transcription followed by contextual error correction using Google Gemini.

In the second approach, Gemini receives only the Whisper-generated text, not the original audio.

## 🌐 Live Demo

[Persian Speech To Text](https://persian-speech-to-text.onrender.com/)

## ✨ Key Features

- Persian audio transcription using Whisper.
- Contextual transcript correction using Gemini.
- Evaluation using WER, CER, and chrF.

## 🛠️ Built With

- Python
- PyTorch
- OpenAI Whisper
- Google Gemini API
- Pydantic
- JSON
- HTML, CSS, JavaScript
- Pytest

## 📁 Project Structure

```text
persian-stt/
├── app/
│   ├── main.py
│   ├── services/
│   │   ├── whisper_service.py
│   │   └── gemini_service.py
│   ├── static/
│   └── templates/
├── data/
│   └── persian_speech/
├── notebooks/
│   └── persian_stt.ipynb
├── results/
├── requirements.txt
└── README.md
```

## 📊 Evaluation

Both approaches were evaluated on **20 Persian audio samples** against manually prepared reference transcripts.

| Method | WER ↓ | CER ↓ | chrF ↑ |
|:--|--:|--:|--:|
| Whisper | 0.793685 | 0.370548 | 57.906636 |
| Whisper + Gemini | 0.841922 | 0.432196 | 58.129125 |

### Evaluation Metrics

- **WER (Word Error Rate):** Measures word-level insertions, deletions, and substitutions. Lower is better.
- **CER (Character Error Rate):** Measures character-level transcription errors. Lower is better.
- **chrF:** Measures character n-gram similarity between predicted and reference texts. Higher is better.

### Key Findings

- Whisper achieved better WER and CER.
- Whisper + Gemini achieved a slightly higher chrF score.
- Gemini correction did not consistently improve transcription accuracy.

These results suggest that LLM-based post-processing does not necessarily improve ASR performance across all metrics.


## 🚀 Getting Started

**1. Clone the repository**

```bash
git clone https://github.com/rosaraad/persian-speech-to-text.git
cd persian-speech-to-text
```

**2. Create a virtual environment**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

For Windows:

```bash
.venv\Scripts\activate
```

**3. Install dependencies**

```bash
pip install -r requirements.txt
```

**4. Run the application**

```bash
uvicorn app.main:app --reload
```

Open the application at:

```text
http://127.0.0.1:8000
```

A Google Gemini API key is required to perform extraction.

## 👩‍💻 Author

**Rosa Raad**

[GitHub](https://github.com/rosaraad) · [LinkedIn](https://www.linkedin.com/in/rosa-raad/) · [Kaggle](https://www.kaggle.com/rosaraad)