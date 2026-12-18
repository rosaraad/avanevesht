---
title: Persian Speech to Text
emoji: 🎙️
colorFrom: blue
colorTo: green
sdk: gradio
app_file: app.py
python_version: "3.10"
startup_duration_timeout: 1h
---

# 🎙️ Avanevesht

An AI-powered Persian speech recognition application exploring the impact of **LLM-based post-processing** on transcription quality.

The project compares two approaches:

- **Whisper:** Direct audio transcription.
- **Whisper + Gemini:** Whisper transcription followed by contextual error correction using Google Gemini.

In the second approach, Gemini receives only the Whisper-generated text, not the original audio.

## 🌐 Live Demo

[Try Persian Speech-to-Text](https://rosaarad-persian-speech-to-text.hf.space/)

## 📸 Preview

![Avanevesht Preview](./assets/desktop-preview.png)

## 🎥 Demo

![Avanevesht Demo](./assets/demo.gif)

## ✨ Features

- Persian audio transcription using OpenAI Whisper Medium.
- Contextual transcript correction using Google Gemini.
- Interactive web interface built with Gradio.
- Evaluation using WER, CER, and chrF.

## 🛠️ Built With

- Python
- Gradio
- Hugging Face Spaces
- PyTorch
- OpenAI Whisper
- Google Gemini API
- HTML, CSS, JavaScript

## 📁 Project Structure

```text
persian-speech-to-text/
├── app.py
├── index.html
├── assets/
│   └── demo.gif
│   └── desktop-preview.png
├── static/
│   ├── script.js
│   └── style.css
├── data/
│   └── persian_speech/
│       ├── audio/
│       └── metadata.csv
├── notebooks/
│   └── persian_stt.ipynb
├── results/
│   ├── evaluation_report.xlsx
│   ├── overall_evaluation.csv
│   ├── per_sample_evaluation.csv
│   ├── whisper_gemini_output.txt
│   ├── whisper_gemini_results.csv
│   ├── whisper_output.txt
│   └── whisper_results.csv
├── packages.txt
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
python app.py
```

The Gradio interface will be available at the local URL displayed in the terminal.

A Google Gemini API key is required to use the optional text correction feature.

## ☁️ Deployment

The application is hosted on Hugging Face Spaces using Gradio and ZeroGPU.

- **Hardware:** ZeroGPU
- **Environment Variable:** `GRADIO_SSR_MODE=false`
- **Model:** OpenAI Whisper Medium

The first startup may take several minutes because the Whisper Medium checkpoint needs to be downloaded.

ZeroGPU availability is subject to Hugging Face's daily usage quota and queue.

## 👩‍💻 Author

**Rosa Raad**

[GitHub](https://github.com/rosaraad) · [LinkedIn](https://www.linkedin.com/in/rosa-raad/) · [Kaggle](https://www.kaggle.com/rosaraad)
