# 🚀 CareerPilot AI

### Discover Your Path. Build Your Skills. Shape Your Future.

CareerPilot AI is an AI-powered career development platform designed to help students explore career opportunities, evaluate their skills, identify skill gaps, and create personalised learning roadmaps.

## 🌟 Features

- **Career Analysis:** Evaluate your current skills and career readiness.
- **Personalised Roadmaps:** Generate structured 12-week learning plans.
- **AI Career Assistant:** Ask career-related questions and receive guidance.
- **Project Recommendations:** Discover projects based on your career interests.
- **Skill Assessment:** Test your technical knowledge through quizzes.
- **Progress Tracker:** Track learning milestones and progress.

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- Uvicorn

### AI Integration
- Google Gemini API

## 📁 Project Structure

```text
CareerPilot-AI/
│
├── backend/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/mahyawanshid27-glitch/CareerPilot-AI.git
cd CareerPilot-AI
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Gemini API

Create a `.env` file inside the backend folder:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Never upload your actual API key to GitHub.

### 4. Start the backend

```bash
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Backend documentation:

http://127.0.0.1:8000/docs

### 5. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed in your terminal, usually:

http://localhost:5173/

## 🎯 Project Objective

CareerPilot AI aims to make career guidance more accessible by combining artificial intelligence, skill assessment, personalised learning recommendations, and progress tracking in one platform.

## 🤖 AI Disclosure

This project integrates the Google Gemini API for AI-powered career analysis, roadmap generation, project recommendations, and conversational career guidance.

A built-in backup guidance system is also provided when AI generation is temporarily unavailable.

## 👩‍💻 Developer

GitHub: [mahyawanshid27-glitch](https://github.com/mahyawanshid27-glitch)

## 📌 Future Scope

- Resume analysis and improvement.
- Internship recommendations.
- Advanced skill-gap analysis.
- Personalised certification recommendations.
- Integration with job opportunities.

---

**CareerPilot AI — Your Career Journey Starts Here!**
