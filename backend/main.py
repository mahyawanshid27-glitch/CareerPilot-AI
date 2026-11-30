# =========================================================
# 1. IMPORTS
# =========================================================

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from dotenv import load_dotenv

import os
import re
import asyncio
import logging


# =========================================================
# 2. LOGGING
# =========================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(name)s - %(message)s"
)

logger = logging.getLogger("CareerPilotAI")


# =========================================================
# 3. ENVIRONMENT VARIABLES
# =========================================================

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

client = None

if api_key:
    try:
        client = genai.Client(api_key=api_key)
        logger.info("Gemini API client initialized successfully.")

    except Exception:
        logger.exception("Gemini initialization failed.")

else:
    logger.warning("Gemini API key not found.")


# =========================================================
# 4. FASTAPI INITIALIZATION
# =========================================================

app = FastAPI(
    title="CareerPilot AI",
    description="AI-powered Career Development Platform",
    version="2.0.0"
)


# =========================================================
# 5. CORS CONFIGURATION
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://career-pilot-ai-eta-lime.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# =========================================================
# 6. REQUEST MODELS
# =========================================================

class CareerRequest(BaseModel):
    name: str = "Student"
    education: str = "B.Tech"
    year: str = "Second Year"
    skills: str = "Beginner"
    interests: str = "Not specified"
    career_goal: str = "AI/ML Engineer"
    experience: str = "Beginner"


class ChatRequest(BaseModel):
    name: str = "Student"
    education: str = "B.Tech"
    year: str = "Second Year"
    skills: str = "Beginner"
    interests: str = "Not specified"
    career_goal: str = "AI/ML Engineer"
    experience: str = "Beginner"
    message: str


class RoadmapRequest(BaseModel):
    name: str = "Student"
    career_goal: str
    skills: str = "Beginner"
    interests: str = "Not specified"
    experience: str = "Beginner"


class ProjectRequest(BaseModel):
    name: str = "Student"
    career_goal: str
    skills: str = "Beginner"
    interests: str = "Not specified"
    experience: str = "Beginner"


# =========================================================
# 7. GEMINI AI HELPER
# =========================================================

async def generate_ai_response(prompt: str):

    if client is None:
        raise RuntimeError(
            "Gemini API is not configured."
        )

    max_retries = 3

    for attempt in range(max_retries):

        try:

            logger.info(
                "Gemini request: attempt %s/%s",
                attempt + 1,
                max_retries
            )

            response = await asyncio.wait_for(

                asyncio.to_thread(
                    client.models.generate_content,
                    model="gemini-3.6-flash",
                    contents=prompt
                ),

                timeout=90
            )

            if not response or not response.text:
                raise RuntimeError(
                    "Gemini returned an empty response."
                )

            logger.info("Gemini response received.")

            return response.text

        except asyncio.TimeoutError:

            logger.error("Gemini request timed out.")

            if attempt == max_retries - 1:
                raise RuntimeError(
                    "Gemini request timed out."
                )

        except Exception as e:

            error_message = str(e)

            logger.error(
                "Gemini error: %s",
                error_message
            )

            daily_quota_exhausted = any(
                phrase in error_message.lower()
                for phrase in [
                    "requests per day limit exceeded",
                    "per_day",
                    "quota exceeded"
                ]
            )

            if daily_quota_exhausted:
                raise RuntimeError(
                    "Gemini daily API quota exhausted. "
                    "Please try again after the quota resets."
                )

            temporary_error = any(
                code in error_message
                for code in [
                    "503",
                    "500",
                    "UNAVAILABLE"
                ]
            )

            if not temporary_error:
                raise RuntimeError(error_message)

            if attempt == max_retries - 1:
                raise RuntimeError(
                    "Gemini is temporarily unavailable."
                )

        wait_time = 2 ** (attempt + 1)

        logger.info(
            "Retrying in %s seconds...",
            wait_time
        )

        await asyncio.sleep(wait_time)

    raise RuntimeError("Gemini request failed.")


# =========================================================
# 8. FALLBACK NOTICE
# =========================================================

def fallback_notice():

    return (
        "Gemini AI is temporarily unavailable or its API quota "
        "has been exhausted. This is a built-in fallback response, "
        "not a live AI-generated response."
    )


# =========================================================
# 9. FALLBACK CAREER ANALYSIS
# =========================================================

def fallback_career_analysis(request):

    goal = request.career_goal

    return f"""
# Career Analysis for {request.name}

## 1. Career Goal Overview

Your selected career goal is **{goal}**.

This career requires technical knowledge, practical experience,
problem-solving ability and continuous learning.

## 2. Current Skill Assessment

Your current skills:

{request.skills}

Your experience level: {request.experience}

Your education: {request.education}

## 3. Strengths

- You have identified a career direction.
- You are building your technical foundation.
- You have an opportunity to develop practical projects.
- Your current skills can support further learning.

## 4. Missing Skills and Knowledge Gaps

For an AI/ML-oriented career, consider learning:

- Python programming
- Data Structures and Algorithms
- Mathematics and Statistics
- NumPy and Pandas
- Machine Learning
- Deep Learning
- Model deployment

For other career goals, adapt these topics to the
technical requirements of your chosen field.

## 5. Recommended Technical Skills

Start with:

1. Programming fundamentals
2. Data Structures and Algorithms
3. Git and GitHub
4. Problem-solving
5. Career-specific technologies

## 6. Recommended Certifications

Explore beginner-friendly courses from:

- Microsoft Learn
- Google Skills
- IBM SkillsBuild
- SWAYAM

Check course availability and certification requirements.

## 7. Internship Preparation

- Build at least two meaningful projects.
- Maintain an updated GitHub profile.
- Prepare your technical resume.
- Practise coding interview questions.
- Participate in hackathons.

## 8. Project Recommendations

- Beginner: Personal portfolio website.
- Intermediate: Career recommendation system.
- Advanced: AI-powered career development platform.

## 9. Career Opportunities

Depending on your skills and specialisation,
explore internships and entry-level roles related to {goal}.

## 10. Immediate Next Steps

1. Strengthen your programming fundamentals.
2. Practise DSA regularly.
3. Select one career-specific technology.
4. Build a small project.
5. Upload your work to GitHub.

Keep learning consistently. Practical experience
is essential for career development.
"""


# =========================================================
# 10. FALLBACK CAREER CHAT
# =========================================================

def fallback_chat(request):

    message = request.message.lower()

    if any(
        word in message
        for word in ["roadmap", "plan", "schedule"]
    ):

        return f"""
# Your Career Learning Plan

Your goal: {request.career_goal}

### Phase 1: Foundation

- Strengthen programming fundamentals.
- Learn basic problem-solving.
- Practise Data Structures and Algorithms.

### Phase 2: Skill Development

- Study technologies relevant to {request.career_goal}.
- Complete beginner courses.
- Practise with small exercises.

### Phase 3: Practical Experience

- Build two or three projects.
- Upload them to GitHub.
- Prepare your resume.
- Start applying for internships.

### Daily Recommendation

- 1 hour: Learning.
- 1 hour: Coding practice.
- 30 minutes: Project development.

Stay consistent and track your progress.
"""

    elif any(
        word in message
        for word in ["project", "projects"]
    ):

        return """
# Project Suggestions

### Beginner

1. Personal Portfolio Website
2. Student Management System

### Intermediate

3. AI Career Recommendation System
4. Student Performance Prediction

### Advanced

5. Intelligent Resume Analyzer
6. AI-powered CareerPilot Platform

For every project, include documentation,
a README file and screenshots in GitHub.
"""

    elif any(
        word in message
        for word in ["skill", "skills", "learn"]
    ):

        return f"""
# Skills to Develop

Your selected goal is {request.career_goal}.

Start with:

1. Programming fundamentals.
2. Data Structures and Algorithms.
3. Git and GitHub.
4. Problem-solving.
5. Career-specific technologies.

Choose one new skill at a time.
Practise it through small projects.
"""

    else:

        return f"""
Hello {request.name}!

I'm CareerPilot AI, your career guidance assistant.

Your current career goal is {request.career_goal}.

Based on your profile:

Skills: {request.skills}

Experience: {request.experience}

My recommendation:

1. Strengthen your programming fundamentals.
2. Practise DSA consistently.
3. Build practical projects.
4. Maintain your GitHub portfolio.
5. Prepare for internships.

Your question was:

{request.message}

For a more detailed answer, try again when Gemini AI
is available. This response is generated by the
built-in fallback system.
"""


# =========================================================
# 11. PERSONALIZED FALLBACK ROADMAP
# =========================================================

def fallback_roadmap(request):

    career_goal = request.career_goal
    experience = request.experience
    skills = request.skills
    name = request.name or "Student"

    career_topics = {

        "AI/ML Engineer": [

            ("Python for AI/ML",
             "Revise Python, OOP, functions and data structures."),

            ("NumPy and Pandas",
             "Learn arrays, data manipulation and data cleaning."),

            ("Mathematics for ML",
             "Study linear algebra, probability and statistics."),

            ("Data Visualisation",
             "Practise Matplotlib and Seaborn."),

            ("Machine Learning Basics",
             "Understand supervised and unsupervised learning."),

            ("Regression and Classification",
             "Build models using Scikit-learn."),

            ("Model Evaluation",
             "Learn accuracy, precision, recall and F1-score."),

            ("Deep Learning Introduction",
             "Understand neural networks and TensorFlow or PyTorch."),

            ("Mini AI/ML Project",
             "Build a prediction or classification application."),

            ("Advanced Project Development",
             "Improve your model and test its performance."),

            ("GitHub Portfolio",
             "Upload your project with documentation."),

            ("Internship Preparation",
             "Prepare your resume and practise technical interviews.")
        ],

        "Software Developer": [

            ("Programming Fundamentals",
             "Strengthen Java, C++ or Python."),

            ("Object-Oriented Programming",
             "Practise classes, objects and inheritance."),

            ("Data Structures",
             "Learn arrays, linked lists, stacks and queues."),

            ("Algorithms",
             "Practise searching, sorting and recursion."),

            ("Database Fundamentals",
             "Learn SQL and database operations."),

            ("Frontend Development",
             "Practise HTML, CSS and JavaScript."),

            ("Backend Development",
             "Learn APIs and server-side programming."),

            ("Framework Fundamentals",
             "Explore React or another suitable framework."),

            ("Software Project Planning",
             "Design a real-world application."),

            ("Application Development",
             "Build and test your application."),

            ("GitHub Portfolio",
             "Publish your project and documentation."),

            ("Interview Preparation",
             "Practise DSA and technical interviews.")
        ],

        "Data Scientist": [

            ("Python Fundamentals",
             "Learn Python, functions and OOP."),

            ("NumPy and Pandas",
             "Practise data manipulation."),

            ("Statistics",
             "Understand probability and descriptive statistics."),

            ("Data Cleaning",
             "Handle missing values and inconsistent data."),

            ("Data Visualisation",
             "Learn Matplotlib and Seaborn."),

            ("Exploratory Data Analysis",
             "Explore real-world datasets."),

            ("Machine Learning",
             "Learn regression and classification."),

            ("Model Evaluation",
             "Evaluate models using suitable metrics."),

            ("Data Science Project",
             "Analyse a real-world dataset."),

            ("Advanced Analysis",
             "Improve your project and findings."),

            ("Portfolio Development",
             "Publish notebooks and projects."),

            ("Career Preparation",
             "Prepare your resume and interviews.")
        ],

        "Cybersecurity Engineer": [

            ("Computer Fundamentals",
             "Understand operating systems and hardware."),

            ("Networking Basics",
             "Learn TCP/IP, DNS and HTTP."),

            ("Linux Fundamentals",
             "Practise Linux commands and permissions."),

            ("Python for Security",
             "Learn scripting and automation."),

            ("Security Fundamentals",
             "Understand encryption and authentication."),

            ("Web Security",
             "Study common web security vulnerabilities."),

            ("Network Security",
             "Learn firewalls and network monitoring."),

            ("Security Tools",
             "Explore Wireshark and other legal learning tools."),

            ("Security Lab",
             "Practise in authorised training environments."),

            ("Security Project",
             "Build a basic security monitoring project."),

            ("Documentation",
             "Document your learning and project."),

            ("Career Preparation",
             "Explore certifications and entry-level roles.")
        ],

        "Cloud Engineer": [

            ("Computer Networking",
             "Learn IP addressing, DNS and HTTP."),

            ("Linux Fundamentals",
             "Practise Linux commands."),

            ("Python Basics",
             "Learn scripting and automation."),

            ("Cloud Computing",
             "Understand IaaS, PaaS and SaaS."),

            ("Cloud Platforms",
             "Explore AWS, Azure or Google Cloud."),

            ("Virtualisation",
             "Understand virtual machines and containers."),

            ("Storage and Databases",
             "Learn cloud storage concepts."),

            ("Cloud Networking",
             "Study virtual networks and security groups."),

            ("Deployment Basics",
             "Deploy a small application."),

            ("Cloud Project",
             "Build a cloud-hosted application."),

            ("Portfolio Development",
             "Document your project."),

            ("Career Preparation",
             "Prepare for cloud-related internships.")
        ],

        "IoT Engineer": [

            ("Programming Fundamentals",
             "Revise C, C++ and Python."),

            ("Electronics Basics",
             "Understand sensors and actuators."),

            ("Microcontrollers",
             "Practise Arduino and ESP32."),

            ("Sensor Integration",
             "Connect and read sensor data."),

            ("Communication Protocols",
             "Learn MQTT, HTTP and CoAP."),

            ("Wireless Technologies",
             "Understand Wi-Fi, BLE and ZigBee."),

            ("IoT Cloud Platforms",
             "Explore ThingSpeak and cloud integration."),

            ("Data Processing",
             "Collect and analyse sensor data."),

            ("IoT Project Planning",
             "Choose a real-world problem."),

            ("IoT Project Development",
             "Build and test your solution."),

            ("GitHub Documentation",
             "Upload code and project details."),

            ("Career Preparation",
             "Prepare your resume and project demonstration.")
        ]
    }

    default_topics = [

        ("Programming Fundamentals",
         "Strengthen your programming basics."),

        ("Core Technical Skills",
         "Learn technologies related to your career."),

        ("Data Structures",
         "Practise fundamental data structures."),

        ("Problem Solving",
         "Solve practical technical problems."),

        ("Tools and Technologies",
         "Explore relevant development tools."),

        ("Practical Learning",
         "Complete guided exercises."),

        ("Advanced Concepts",
         "Study important advanced topics."),

        ("Skill Assessment",
         "Identify your strengths and gaps."),

        ("Project Planning",
         "Choose a practical project."),

        ("Project Development",
         "Build and test your application."),

        ("Portfolio Development",
         "Publish your project on GitHub."),

        ("Career Preparation",
         "Prepare your resume and interviews.")
    ]

    topics = career_topics.get(
        career_goal,
        default_topics
    )

    roadmap = f"""
# Your Personalised 12-Week Career Roadmap

**Student:** {name}

**Career Goal:** {career_goal}

**Current Experience:** {experience}

**Existing Skills:** {skills}

This roadmap is organised into three phases to help you
progress from fundamentals to practical project development.
"""

    phases = [

        ("PHASE 1: FOUNDATION", 0, 4),

        ("PHASE 2: SKILL DEVELOPMENT", 4, 8),

        ("PHASE 3: PROJECTS AND CAREER PREPARATION", 8, 12)

    ]

    for phase_name, start, end in phases:

        roadmap += f"\n## {phase_name}\n"

        for index in range(start, end):

            title, description = topics[index]

            roadmap += f"""
### Week {index + 1}: {title}

- {description}
- Practise the concepts you learn.
- Make notes and complete small exercises.

"""

    roadmap += """
## Recommended Tools

- VS Code
- Git and GitHub
- Python and Java
- Relevant libraries and frameworks
- Online documentation and learning resources

## Final Deliverables

- Improved technical skills.
- One completed practical project.
- Updated GitHub portfolio.
- Updated resume.
- Internship preparation.

**Remember:** Consistent practice and project development
are more important than rushing through the roadmap.
"""

    return roadmap


# =========================================================
# 12. FALLBACK PROJECT RECOMMENDATIONS
# =========================================================

def fallback_projects(request):

    goal = request.career_goal

    return f"""
# Project Recommendations

Career Goal: {goal}

## BEGINNER PROJECTS

### 1. Personal Portfolio Website

Difficulty: Beginner

Technologies:
- HTML
- CSS
- JavaScript

Features:
- Personal introduction.
- Skills section.
- Projects section.
- Contact information.

Why valuable:
Demonstrates basic web development skills.

### 2. Student Management System

Difficulty: Beginner

Technologies:
- Python
- SQLite

Features:
- Add students.
- Update records.
- Search student information.

Why valuable:
Develops programming and database fundamentals.

## INTERMEDIATE PROJECTS

### 3. Career Recommendation System

Difficulty: Intermediate

Technologies:
- Python
- Pandas
- Scikit-learn

Features:
- Student profile input.
- Skill matching.
- Career recommendations.

Why valuable:
Introduces data processing and recommendation systems.

### 4. Student Performance Prediction

Difficulty: Intermediate

Technologies:
- Python
- Pandas
- Scikit-learn
- Matplotlib

Features:
- Student data analysis.
- Performance prediction.
- Visual reports.

Why valuable:
Introduces machine learning workflows.

## ADVANCED PROJECTS

### 5. Intelligent Resume Analyzer

Difficulty: Advanced

Technologies:
- Python
- NLP
- FastAPI
- React

Features:
- Resume analysis.
- Skill extraction.
- Missing skill identification.

Why valuable:
Combines software development and AI.

### 6. AI Career Development Platform

Difficulty: Advanced

Technologies:
- React
- Python
- FastAPI
- Gemini API

Features:
- Career analysis.
- AI chatbot.
- Learning roadmap.
- Project recommendations.

Why valuable:
Demonstrates full-stack development and AI integration.

## Recommendation

Choose projects based on your current skills and gradually
increase their complexity.

Build, document and publish every completed project.
"""


# =========================================================
# 13. HOME ROUTE
# =========================================================

@app.get("/")
async def home():

    return {
        "success": True,

        "message": "CareerPilot AI Backend is Running!",

        "features": [
            "Career Analysis",
            "AI Career Chatbot",
            "Career Roadmap",
            "AI Project Recommendations",
            "Fallback System"
        ]
    }


# =========================================================
# 14. AI CAREER ANALYSIS
# =========================================================

@app.post("/analyze-career")
async def analyze_career(request: CareerRequest):

    logger.info("Career analysis request received.")

    prompt = f"""
You are CareerPilot AI, an expert career counsellor.

Analyse this student:

Name: {request.name}
Education: {request.education}
Year: {request.year}
Skills: {request.skills}
Interests: {request.interests}
Career Goal: {request.career_goal}
Experience: {request.experience}

Provide:

1. Career Goal Overview
2. Current Skill Assessment
3. Strengths
4. Missing Skills
5. Recommended Technical Skills
6. Certifications
7. Internship Preparation
8. Project Recommendations
9. Career Opportunities
10. Immediate Next Steps

Calculate a realistic career readiness score from 0 to 100.

Your FIRST line must follow this format:

CAREER_READINESS_SCORE: 65

Replace 65 with your calculated score.

Be realistic, encouraging and specific.
"""

    try:

        result = await generate_ai_response(prompt)

        score_match = re.search(
            r"CAREER_READINESS_SCORE:\s*(\d+)",
            result
        )

        score = 0

        if score_match:

            score = max(
                0,
                min(100, int(score_match.group(1)))
            )

            result = re.sub(
                r"CAREER_READINESS_SCORE:\s*\d+\s*",
                "",
                result,
                count=1
            ).strip()

        return {
            "success": True,
            "fallback": False,
            "student": request.name,
            "career_goal": request.career_goal,
            "readiness_score": score,
            "analysis": result
        }

    except Exception as e:

        logger.warning(
            "Using fallback career analysis: %s",
            str(e)
        )

        return {
            "success": True,
            "fallback": True,
            "notice": fallback_notice(),
            "student": request.name,
            "career_goal": request.career_goal,
            "readiness_score": 35,
            "analysis": fallback_career_analysis(request)
        }


# =========================================================
# 15. AI CAREER CHATBOT
# =========================================================

@app.post("/career-chat")
async def career_chat(request: ChatRequest):

    logger.info("Career chatbot request received.")

    prompt = f"""
You are CareerPilot AI, a friendly AI career mentor.

Student Profile:

Name: {request.name}
Education: {request.education}
Year: {request.year}
Skills: {request.skills}
Interests: {request.interests}
Career Goal: {request.career_goal}
Experience: {request.experience}

Student Question:

{request.message}

Instructions:

1. Give personalised career guidance.
2. Explain concepts simply.
3. Recommend practical steps.
4. Suggest projects and resources.
5. Be supportive and realistic.

Answer directly.
"""

    try:

        result = await generate_ai_response(prompt)

        return {
            "success": True,
            "fallback": False,
            "reply": result
        }

    except Exception as e:

        logger.warning(
            "Using fallback chatbot: %s",
            str(e)
        )

        return {
            "success": True,
            "fallback": True,
            "notice": fallback_notice(),
            "reply": fallback_chat(request)
        }


# =========================================================
# 16. PERSONALIZED CAREER ROADMAP
# =========================================================

@app.post("/generate-roadmap")
async def generate_roadmap(request: RoadmapRequest):

    logger.info("Roadmap request received.")

    prompt = f"""
You are CareerPilot AI, an expert roadmap designer.

Create a personalised 12-week career roadmap.

Name: {request.name}
Career Goal: {request.career_goal}
Skills: {request.skills}
Interests: {request.interests}
Experience: {request.experience}

Divide into three phases:

PHASE 1: FOUNDATION (Weeks 1-4)

PHASE 2: SKILL DEVELOPMENT (Weeks 5-8)

PHASE 3: PROJECTS AND CAREER PREPARATION (Weeks 9-12)

For every week include:

- Learning objectives
- Topics
- Practical exercises
- Tools
- Learning resources
- Weekly deliverables

Also include:

1. Important skills.
2. Recommended projects.
3. Certifications.
4. GitHub guidance.
5. Internship preparation.

Make the roadmap realistic.
"""

    try:

        result = await generate_ai_response(prompt)

        return {
            "success": True,
            "fallback": False,
            "roadmap": result
        }

    except Exception as e:

        logger.warning(
            "Using fallback roadmap: %s",
            str(e)
        )

        return {
            "success": True,
            "fallback": True,
            "notice": fallback_notice(),
            "roadmap": fallback_roadmap(request)
        }


# =========================================================
# 17. AI PROJECT RECOMMENDATIONS
# =========================================================

@app.post("/recommend-projects")
async def recommend_projects(request: ProjectRequest):

    logger.info("Project recommendation request received.")

    prompt = f"""
You are CareerPilot AI, an expert project mentor.

Recommend SIX practical projects.

Name: {request.name}
Career Goal: {request.career_goal}
Skills: {request.skills}
Interests: {request.interests}
Experience: {request.experience}

Divide into:

1. Beginner Projects
2. Intermediate Projects
3. Advanced Projects

For each project include:

- Project Name
- Difficulty
- Problem Statement
- Technologies
- Skills Learned
- Key Features
- Why Valuable

Make projects relevant to the career goal.
"""

    try:

        result = await generate_ai_response(prompt)

        return {
            "success": True,
            "fallback": False,
            "projects": result
        }

    except Exception as e:

        logger.warning(
            "Using fallback project recommendations: %s",
            str(e)
        )

        return {
            "success": True,
            "fallback": True,
            "notice": fallback_notice(),
            "projects": fallback_projects(request)
        }


# =========================================================
# 18. SERVER HEALTH CHECK
# =========================================================

@app.get("/health")
async def health_check():

    return {
        "success": True,

        "backend": "Online",

        "gemini": (
            "Configured" if client else "API key missing"
        ),

        "fallback_system": "Available"
    }


# =========================================================
# 19. SERVER STARTUP
# =========================================================

@app.on_event("startup")
async def startup_event():

    logger.info("===================================")

    logger.info("CareerPilot AI Backend Started")

    logger.info(
        "Gemini: %s",
        "Configured" if client else "Not Connected"
    )

    logger.info("Fallback System: Available")

    logger.info("===================================")