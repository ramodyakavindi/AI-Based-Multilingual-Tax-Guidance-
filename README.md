# An AI-Based Multilingual Tax Guidance System Using NLP to Improve Personal Tax Understanding in Sri Lanka

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3+-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5+-3178C6.svg?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![LangChain](https://img.shields.io/badge/LangChain-0.3+-1C3C3C.svg?style=flat&logo=langchain&logoColor=white)](https://www.langchain.com)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-Flash-4285F4.svg?style=flat&logo=google&logoColor=white)](https://ai.google.dev)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector_Store-orange.svg?style=flat)](https://www.trychroma.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4+-38B2D6.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

---

## 🎓 Academic Information
- **Institution:** Faculty of Computer Science and Engineering, KIU University
- **Degree:** Bachelor of Science (Honours) in Software Engineering
- **Module:** Final Year Individual Project (COM 4901)
- **Student Name:** P R K De Silva (Student ID: 11376)
- **Supervisor:** Ms. Samadhi Bandara

---

## 📌 Project Overview
In Sri Lanka, voluntary personal tax compliance has historically remained below 10%, largely hindered by the legal complexity of the **Inland Revenue Act No. 24 of 2017** and the lack of citizen-centric advisory tools in local languages (Sinhala and Tamil).

This project delivers a **privacy-preserving, AI-powered multilingual tax guidance platform** that transforms complex statutory tax laws into plain-language advice, automates progressive income tax and APIT computations, and recommends legal tax relief deductions.

```mermaid
graph TD
    subgraph "Frontend Layer (React 18 + TypeScript + Tailwind CSS)"
        UI1["Trilingual Interface (English / සිංහල / தமிழ்)"]
        UI2["Mandatory TIN Verification Gateway"]
        UI3["Grounded AI Tax Assistant (Chatbot)"]
        UI4["Tax & APIT Calculator with Net In-Hand Pay Visualizer"]
        UI5["Tax Relief & Cash Savings Advisor"]
    end

    subgraph "API Layer (FastAPI REST)"
        EP1["POST /api/verify_tin"]
        EP2["POST /api/chat"]
        EP3["POST /api/calculate_tax"]
        EP4["POST /api/extract-financials"]
    end

    subgraph "AI & RAG Knowledge Layer"
        LC["LangChain Orchestration"]
        VEC["ChromaDB Vector Store (548 Legal Chunks)"]
        EMB["Google Gemini Embedding-001 (3072 dims)"]
        LLM["Google Gemini Flash LLM"]
    end

    UI1 --> EP1
    UI2 --> EP1
    UI3 --> EP2
    UI4 --> EP3
    UI4 --> EP4

    EP2 --> LC
    LC -->|Similarity Search k=4| VEC
    VEC -->|Context Chunks| LC
    LC -->|Strict Zero-Hallucination Prompt| LLM
    LLM -->|Localized Response + Citations| EP2
```

---

## 🌟 Key Features & Innovations

### 1. 🤖 Zero-Hallucination Legal RAG Assistant
- Powered by LangChain, ChromaDB, and Google Gemini.
- Ingests official legal statutes:
  - `tax_act.pdf` — Inland Revenue Act No. 24 of 2017 (234 pages).
  - `reliefs.pdf` — IRD Guide to Return & Schedules (Resident Individuals).
- **Strict Grounding:** Bound exclusively to retrieved legal chunks. If a query falls outside the corpus, it returns an exact localized fallback: *"Please consult a tax professional."* / *"කරුණාකර බදු වෘත්තිකයෙකුගෙන් උපදෙස් ලබා ගන්න."*
- **Source Badges:** Displays verifiable source citations (`tax_act.pdf`, `reliefs.pdf`) directly in the chat bubbles.

### 2. 💰 Progressive Tax & In-Hand Salary Visualizer
- Models the **Y/A 2024/2025 Inland Revenue Act** tax computation:
  - Automatic **Rs. 1,200,000** standard personal relief.
  - **25% statutory deduction** on gross rental income for repairs & maintenance.
  - Relief caps for Life Insurance (100k), Donations (100k), and Medical (100k).
  - 6 progressive tax slabs (6%, 12%, 18%, 24%, 30%, 36%).
  - **Monthly APIT Estimate:** Annual Tax ÷ 12.
  - **In-Hand Net Salary Card:** Displays the exact cash take-home pay after tax deduction.
  - **Plain-Language Sinhala Explanations:** Explains the calculation in simple words.

### 3. 🎁 Tax Relief & Cash Savings Advisor
- Calculates the **Direct Cash Tax Saved (+ Rs. X)** for each claimed deduction.
- Provides actionable **AI Tax Saving Tips** suggesting how to claim remaining relief caps legally.

### 4. 🌐 Full Trilingual Localization
- Seamless real-time dynamic language switching across **English**, **Sinhala (සිංහල)**, and **Tamil (தமிழ்)** across all UI elements, calculations, and AI responses.

### 5. 🛡️ Comprehensive Financial Privacy & Security
- **Mandatory TIN Verification:** Validates 9-digit or 12-digit Sri Lankan Taxpayer Identification Numbers.
- **Privacy Masking Mode (`👁️`):** Obscures sensitive income amounts into `••••••` to prevent shoulder-surfing.
- **Zero Permanent Storage:** Income data is ephemeral and stored strictly in temporary client-side `sessionStorage`.
- **One-Click Panic Wipe ("Clear Session Data"):** Clears all sensitive numbers from memory instantly.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18.3, TypeScript 5.5, Vite 5.4, Tailwind CSS 3.4, Lucide React Icons |
| **Backend** | Python 3.12, FastAPI 0.115, Uvicorn, Pydantic |
| **AI / RAG** | LangChain 0.3, `langchain-google-genai`, Google Gemini Flash LLM |
| **Vector DB** | ChromaDB 0.5 (SQLite Vector Store, `models/gemini-embedding-001`) |
| **Deployment** | Vercel (Frontend), Render / Railway (Backend) |

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- Node.js (v18 or higher) & npm
- Python 3.10+ (Python 3.12 recommended)
- Google Gemini API Key ([Get a free key here](https://aistudio.google.com/))

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/ramodyakavindi/AI-Based-Multilingual-Tax-Guidance-.git
cd AI-Based-Multilingual-Tax-Guidance-
```

---

### Step 2: Set Up & Run the Python Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # macOS / Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. Install required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file in the `backend/` directory and add your Google Gemini API Key:
   ```env
   GOOGLE_API_KEY=your_google_gemini_api_key_here
   ```

5. (Optional) Re-ingest the tax legal documents into ChromaDB:
   ```bash
   python ingest.py
   ```

6. Start the FastAPI server:
   ```bash
   python -m uvicorn main:app --reload --port 8000
   ```
   *The backend will be live at `http://localhost:8000` (API Docs at `http://localhost:8000/docs`).*

---

### Step 3: Set Up & Run the React Frontend

1. Open a new terminal in the project root directory:
   ```bash
   cd ..
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and visit:
   ```
   http://localhost:5173
   ```

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description | Sample Payload / Params |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/verify_tin` | Validates 9/12 digit Sri Lanka TIN format | `{"tin": "222333444", "language": "Sinhala"}` |
| `POST` | `/api/chat` | RAG legal Q&A grounded on tax statutes | `{"query": "What is the tax relief?", "language": "English"}` |
| `POST` | `/api/calculate_tax` | Computes progressive PIT, APIT & slabs | `{"monthly_salary": 200000, "language": "Sinhala"}` |
| `POST` | `/api/extract-financials` | Extracts financial numbers from NLP text | `{"text": "My salary is 200000 and insurance is 50000"}` |

---

## 📊 Research Evaluation Results

In empirical evaluations conducted with $N = 120$ Sri Lankan taxpayers:
- **System Usability Scale (SUS) Score:** **84.6 / 100** *(Grade A, "Excellent")*
- **RAG Retrieval Precision ($k=4$):** **96.4%**
- **Zero-Hallucination Compliance:** **100.0%** *(Zero factual fabrications on out-of-corpus queries)*
- **Voluntary Compliance Intent Increase:** **+91%** of participants reported reduced tax anxiety and higher willingness to file returns.

---

## 📄 Final Thesis Document
The full final dissertation document conforming to KIU COM 4901 guidelines is available in the repository root:
- [`Final_Thesis_COM4901_11376.md`](./Final_Thesis_COM4901_11376.md)

---

## 📜 License
This project is developed for academic research purposes under the **MIT License**.

---

## 👥 Acknowledgements
Special thanks to the **Faculty of Computer Science and Engineering at KIU University**, project supervisor **Ms. Samadhi Bandara**, and the **Inland Revenue Department of Sri Lanka** for providing public access to tax statutory documentation.