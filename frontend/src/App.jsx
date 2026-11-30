import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

// ==========================================
// SKILL SUGGESTIONS
// ==========================================

const skillOptions = [
  "C", "C++", "Java", "Python", "JavaScript",
  "HTML", "CSS", "React", "SQL", "Data Structures",
  "Machine Learning", "Deep Learning", "NumPy",
  "Pandas", "Scikit-learn", "TensorFlow",
  "IoT", "Arduino", "ESP32", "Git and GitHub",
];

// ==========================================
// INTEREST SUGGESTIONS
// ==========================================

const interestOptions = [
  "Artificial Intelligence",
  "Machine Learning",
  "Data Science",
  "Web Development",
  "App Development",
  "Cybersecurity",
  "Cloud Computing",
  "Internet of Things",
  "Robotics",
  "Software Development",
  "Data Analytics",
  "Game Development",
  "Computer Vision",
  "Natural Language Processing",
  "Blockchain",
  "UI/UX Design",
];

// ==========================================
// DEFAULT PROGRESS MILESTONES
// ==========================================

const defaultMilestones = [
  {
    id: 1,
    title: "Learn Python fundamentals",
    description: "Understand variables, loops, functions and OOP.",
    completed: false,
  },
  {
    id: 2,
    title: "Practice Data Structures and Algorithms",
    description: "Practice arrays, stacks, queues, trees and sorting.",
    completed: false,
  },
  {
    id: 3,
    title: "Learn NumPy and Pandas",
    description: "Develop skills in Python data analysis.",
    completed: false,
  },
  {
    id: 4,
    title: "Study Machine Learning fundamentals",
    description: "Understand regression, classification and model training.",
    completed: false,
  },
  {
    id: 5,
    title: "Build your first AI/ML project",
    description: "Apply your knowledge through a practical project.",
    completed: false,
  },
  {
    id: 6,
    title: "Upload projects to GitHub",
    description: "Document and publish your projects.",
    completed: false,
  },
];

// ==========================================
// SKILL QUIZ QUESTIONS
// ==========================================

const quizQuestions = [
  {
    question: "What does AI stand for?",
    options: [
      "Automated Internet",
      "Artificial Intelligence",
      "Advanced Information",
      "Automatic Integration",
    ],
    answer: "Artificial Intelligence",
  },
  {
    question: "Which language is commonly used in Machine Learning?",
    options: ["HTML", "CSS", "Python", "XML"],
    answer: "Python",
  },
  {
    question: "What is the purpose of a dataset?",
    options: [
      "To store training data",
      "To design websites",
      "To create hardware",
      "To browse the internet",
    ],
    answer: "To store training data",
  },
  {
    question: "Which library is commonly used for Machine Learning?",
    options: ["React", "Scikit-learn", "Bootstrap", "Express"],
    answer: "Scikit-learn",
  },
  {
    question: "What does IoT stand for?",
    options: [
      "Internet of Things",
      "Input of Technology",
      "Integration of Tools",
      "Internet of Technology",
    ],
    answer: "Internet of Things",
  },
];

// ==========================================
// HELPER FUNCTION
// ==========================================

const parseTags = (value = "") =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

// ==========================================
// MAIN APP
// ==========================================

function App() {
  const [page, setPage] = useState("home");

  // ==========================================
  // STUDENT PROFILE
  // ==========================================

  const [profile, setProfile] = useState({
    name: "",
    education: "B.Tech",
    year: "Second Year",
    skills: "",
    interests: "",
    career_goal: "AI/ML Engineer",
    experience: "Beginner",
  });

  // ==========================================
  // AI RESPONSE STATUS
  // ==========================================

  const [aiResponseStatus, setAiResponseStatus] = useState({
    analysis: false,
    roadmap: false,
    projects: false,
  });

  // ==========================================
  // AI CAREER ANALYSIS
  // ==========================================

  const [aiAnalysis, setAiAnalysis] = useState("");
  const [readinessScore, setReadinessScore] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  // ==========================================
  // CAREER ROADMAP
  // ==========================================

  const [roadmap, setRoadmap] = useState("");
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [roadmapError, setRoadmapError] = useState("");

  // ==========================================
  // PROJECT RECOMMENDATIONS
  // ==========================================

  const [projects, setProjects] = useState("");
  const [projectLoading, setProjectLoading] = useState(false);
  const [projectError, setProjectError] = useState("");

  // ==========================================
  // PROGRESS TRACKER
  // ==========================================

  const [milestones, setMilestones] = useState(() => {
    try {
      const saved = localStorage.getItem("careerPilotMilestones");
      return saved ? JSON.parse(saved) : defaultMilestones;
    } catch {
      return defaultMilestones;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        "careerPilotMilestones",
        JSON.stringify(milestones)
      );
    } catch (error) {
      console.error("Unable to save progress:", error);
    }
  }, [milestones]);

  // ==========================================
  // AI CHATBOT
  // ==========================================

  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      text: "Hi! 👋 I'm CareerPilot AI. Ask me anything about careers, skills, projects, internships or learning roadmaps!",
      fallback: false,
    },
  ]);

  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // ==========================================
  // SKILL QUIZ
  // ==========================================

  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // ==========================================
  // PROFILE INPUT HANDLING
  // ==========================================

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // QUICK SKILL AND INTEREST SELECTION
  // ==========================================

  const toggleProfileTag = (field, tag) => {
    setProfile((previous) => {
      const currentTags = parseTags(previous[field]);

      const alreadySelected = currentTags.some(
        (item) => item.toLowerCase() === tag.toLowerCase()
      );

      const updatedTags = alreadySelected
        ? currentTags.filter(
            (item) => item.toLowerCase() !== tag.toLowerCase()
          )
        : [...currentTags, tag];

      return {
        ...previous,
        [field]: updatedTags.join(", "),
      };
    });
  };

  const isTagSelected = (field, tag) =>
    parseTags(profile[field]).some(
      (item) => item.toLowerCase() === tag.toLowerCase()
    );

  // ==========================================
  // CAREER ANALYSIS
  // ==========================================

  const analyzeCareer = async (e) => {
    e.preventDefault();

    setAnalysisLoading(true);
    setAnalysisError("");

    try {
      const response = await fetch(
        "https://careerpilot-ai-5gns.onrender.com/analyze-career",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(profile),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.detail || "Career analysis failed.");
      }

      setAiAnalysis(data.analysis || "");
      setReadinessScore(data.readiness_score ?? null);

      setAiResponseStatus((previous) => ({
        ...previous,
        analysis: Boolean(data.fallback),
      }));

      setPage("dashboard");
    } catch (error) {
      console.error(error);
      setAnalysisError(
        "Unable to connect to CareerPilot AI. Check whether your backend is running."
      );
    } finally {
      setAnalysisLoading(false);
    }
  };

  // ==========================================
  // GENERATE CAREER ROADMAP
  // ==========================================

  const generateRoadmap = async () => {
    setRoadmapLoading(true);
    setRoadmapError("");
    setRoadmap("");

    try {
      const response = await fetch(
        "https://careerpilot-ai-5gns.onrender.com/generate-roadmap",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(profile),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.detail || "Roadmap generation failed.");
      }

      setRoadmap(data.roadmap || "");

      setAiResponseStatus((previous) => ({
        ...previous,
        roadmap: Boolean(data.fallback),
      }));
    } catch (error) {
      console.error(error);
      setRoadmapError(
        "Unable to generate your roadmap. Check your backend."
      );
    } finally {
      setRoadmapLoading(false);
    }
  };

  // ==========================================
  // GENERATE PROJECT RECOMMENDATIONS
  // ==========================================

  const generateProjects = async () => {
    setProjectLoading(true);
    setProjectError("");
    setProjects("");

    try {
      const response = await fetch(
        "https://careerpilot-ai-5gns.onrender.com/recommend-projects",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...profile,
            name: profile.name || "Student",
            skills: profile.skills || "Beginner",
            interests: profile.interests || "Not specified",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.detail || "Project generation failed.");
      }

      setProjects(data.projects || "");

      setAiResponseStatus((previous) => ({
        ...previous,
        projects: Boolean(data.fallback),
      }));
    } catch (error) {
      console.error(error);
      setProjectError(
        "Unable to generate project ideas. Check your backend."
      );
    } finally {
      setProjectLoading(false);
    }
  };

  // ==========================================
  // AI CHATBOT
  // ==========================================

  const sendChatMessage = async (e) => {
    e.preventDefault();

    const message = chatInput.trim();

    if (!message || chatLoading) return;

    setChatMessages((previous) => [
      ...previous,
      {
        role: "user",
        text: message,
      },
    ]);

    setChatInput("");
    setChatLoading(true);

    try {
      const response = await fetch(
        "https://careerpilot-ai-5gns.onrender.com/career-chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...profile,
            message,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.detail || "Chat request failed.");
      }

      setChatMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: data.reply,
          fallback: Boolean(data.fallback),
        },
      ]);
    } catch (error) {
      console.error(error);

      setChatMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: "Sorry! I couldn't connect to CareerPilot AI. Please check your backend.",
          fallback: false,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // ==========================================
  // PROGRESS TRACKER FUNCTIONS
  // ==========================================

  const toggleMilestone = (id) => {
    setMilestones((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  const completedCount = milestones.filter(
    (item) => item.completed
  ).length;

  const progressPercentage = milestones.length
    ? Math.round((completedCount / milestones.length) * 100)
    : 0;

  const resetProgress = () => {
    setMilestones(
      defaultMilestones.map((item) => ({
        ...item,
        completed: false,
      }))
    );
  };

  // ==========================================
  // SKILL QUIZ FUNCTIONS
  // ==========================================

  const handleQuizAnswer = (index, answer) => {
    setQuizAnswers((previous) => ({
      ...previous,
      [index]: answer,
    }));
  };

  const calculateQuizScore = () =>
    quizQuestions.filter(
      (question, index) => quizAnswers[index] === question.answer
    ).length;

  const resetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  // ==========================================
  // REUSABLE PAGE HEADING
  // ==========================================

  const PageHeading = ({ tag, title, description }) => (
    <div className="section-heading">
      <p className="section-tag">{tag}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );

  // ==========================================
  // AI STATUS LABEL
  // ==========================================

  const AIStatus = ({ fallback }) => (
    <span className="ai-badge">
      {fallback ? "⚙️ Backup Guidance" : "✨ Gemini AI"}
    </span>
  );

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="app-container">
      {/* PART 2 CONTINUES HERE */}
            {/* NAVBAR */}

      <nav className="navbar">
        <div className="logo" onClick={() => setPage("home")}>
          🚀 CareerPilot <span>AI</span>
        </div>

        <div className="nav-links">
          {[
            ["Home", "home"],
            ["Career Analysis", "analysis"],
            ["Dashboard", "dashboard"],
            ["📚 Roadmap", "roadmap"],
            ["💡 Project Ideas", "projects"],
            ["📊 Progress", "progress"],
            ["Skill Quiz", "quiz"],
            ["💬 AI Chatbot", "chat"],
          ].map(([label, value]) => (
            <button
              key={value}
              className={page === value ? "active-nav" : ""}
              onClick={() => setPage(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* HOME PAGE */}

      {page === "home" && (
        <section className="hero-section">
          <div className="hero-content">
            <p className="hero-tag">
              YOUR PERSONAL AI CAREER COMPANION
            </p>

            <h1>
              Discover Your Path.
              <br />
              Build Your <span>Skills.</span>
              <br />
              Shape Your Future.
            </h1>

            <p className="hero-description">
              Take control of your career with AI-powered guidance.
              Discover opportunities, identify skill gaps, explore
              learning roadmaps and prepare for your future.
            </p>

            <div className="hero-buttons">
              <button
                className="primary-button"
                onClick={() => setPage("analysis")}
              >
                Start Career Analysis →
              </button>

              <button
                className="secondary-button"
                onClick={() => setPage("chat")}
              >
                Talk to AI Assistant
              </button>
            </div>
          </div>

          <div className="hero-card">
            <div className="hero-icon">🤖</div>
            <h2>CareerPilot AI</h2>
            <p>Your intelligent partner for career growth.</p>

            {[
              "✨ Personalized Career Guidance",
              "🎯 Skill Gap Analysis",
              "📚 Learning Roadmaps",
              "💡 AI Project Recommendations",
              "💬 AI Career Assistant",
            ].map((item) => (
              <div className="hero-feature" key={item}>
                {item}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CAREER ANALYSIS */}

      {page === "analysis" && (
        <section className="profile-section">
          <PageHeading
            tag="PERSONALIZED CAREER GUIDANCE"
            title={<>Let's Build Your <span>Career Path</span></>}
            description="Tell us about yourself so our AI can understand your goals and recommend the right direction."
          />

          <form className="profile-form" onSubmit={analyzeCareer}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Education</label>
                <select
                  name="education"
                  value={profile.education}
                  onChange={handleProfileChange}
                >
                  {["B.Tech", "B.E", "B.Sc", "BCA", "MCA", "Other"].map(
                    (item) => <option key={item}>{item}</option>
                  )}
                </select>
              </div>

              <div className="form-group">
                <label>Current Academic Year</label>
                <select
                  name="year"
                  value={profile.year}
                  onChange={handleProfileChange}
                >
                  {[
                    "First Year",
                    "Second Year",
                    "Third Year",
                    "Final Year",
                    "Graduate",
                  ].map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Technical Skills</label>
              <p className="suggestion-description">
                Select any skills you already know, or type your own.
              </p>

              <div className="suggestion-list">
                {skillOptions.map((skill) => {
                  const selected = isTagSelected("skills", skill);

                  return (
                    <button
                      type="button"
                      key={skill}
                      className={`suggestion-chip ${
                        selected ? "selected-chip" : ""
                      }`}
                      onClick={() => toggleProfileTag("skills", skill)}
                    >
                      {selected ? "✓ " : "+ "}
                      {skill}
                    </button>
                  );
                })}
              </div>

              <textarea
                name="skills"
                value={profile.skills}
                onChange={handleProfileChange}
                placeholder="Your selected skills will appear here."
                rows="3"
                required
              />
            </div>

            <div className="form-group">
              <label>Your Interests</label>
              <p className="suggestion-description">
                Select the fields that interest you, or type your own.
              </p>

              <div className="suggestion-list">
                {interestOptions.map((interest) => {
                  const selected = isTagSelected("interests", interest);

                  return (
                    <button
                      type="button"
                      key={interest}
                      className={`suggestion-chip ${
                        selected ? "selected-chip" : ""
                      }`}
                      onClick={() =>
                        toggleProfileTag("interests", interest)
                      }
                    >
                      {selected ? "✓ " : "+ "}
                      {interest}
                    </button>
                  );
                })}
              </div>

              <textarea
                name="interests"
                value={profile.interests}
                onChange={handleProfileChange}
                placeholder="Your selected interests will appear here."
                rows="3"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Career Goal</label>
                <select
                  name="career_goal"
                  value={profile.career_goal}
                  onChange={handleProfileChange}
                >
                  {[
                    "AI/ML Engineer",
                    "Software Developer",
                    "Data Scientist",
                    "Cybersecurity Engineer",
                    "Cloud Engineer",
                    "IoT Engineer",
                    "Not Sure",
                  ].map((item) => (
                    <option key={item} value={item}>
                      {item === "Not Sure" ? "Not Sure Yet" : item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Experience Level</label>
                <select
                  name="experience"
                  value={profile.experience}
                  onChange={handleProfileChange}
                >
                  {["Beginner", "Intermediate", "Advanced"].map(
                    (item) => <option key={item}>{item}</option>
                  )}
                </select>
              </div>
            </div>

            {analysisError && (
              <p className="error-message">{analysisError}</p>
            )}

            <button
              type="submit"
              className="primary-button full-width"
              disabled={analysisLoading}
            >
              {analysisLoading
                ? "Generating Your Career Analysis..."
                : "✨ Generate Career Analysis"}
            </button>
          </form>
        </section>
      )}

      {/* DASHBOARD */}

      {page === "dashboard" && (
        <section className="dashboard-section">
          <PageHeading
            tag="YOUR PERSONAL DASHBOARD"
            title={<>Welcome, <span>{profile.name || "Student"}</span>!</>}
            description="Track your career development and explore your personalized recommendations."
          />

          <div className="dashboard-grid">
            {[
              ["🎓", "Education", profile.education],
              ["📅", "Academic Year", profile.year],
              ["🎯", "Career Goal", profile.career_goal],
              ["💡", "Experience", profile.experience],
            ].map(([icon, title, value]) => (
              <div className="dashboard-card" key={title}>
                <div className="dashboard-card-icon">{icon}</div>
                <h3>{title}</h3>
                <p>{value}</p>
              </div>
            ))}
          </div>

          {readinessScore !== null && (
            <div className="readiness-score-card">
              <h2>Your Career Readiness Score</h2>

              <div className="score-number">
                {readinessScore}<span>/100</span>
              </div>

              <div className="score-progress">
                <div
                  className="score-progress-fill"
                  style={{ width: `${readinessScore}%` }}
                />
              </div>

              <p>
                Your score is an estimate based on your profile.
              </p>
            </div>
          )}

          <div className="ai-result-card">
            <div className="result-heading">
              <div>
                <p className="section-tag">CAREER ANALYSIS</p>
                <h2>Your Personalized Career Analysis</h2>
              </div>

              <AIStatus fallback={aiResponseStatus.analysis} />
            </div>

            {aiResponseStatus.analysis && (
              <p className="fallback-notice">
                ⚙️ Gemini is temporarily unavailable. This report uses
                CareerPilot's built-in guidance instead.
              </p>
            )}

            {aiAnalysis ? (
              <div className="ai-analysis-text">
                <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
              </div>
            ) : (
              <div className="empty-state">
                <h3>No Career Analysis Yet</h3>
                <p>Complete your career profile to generate your report.</p>
                <button
                  className="primary-button"
                  onClick={() => setPage("analysis")}
                >
                  Generate Analysis
                </button>
              </div>
            )}
          </div>

          <div className="dashboard-actions">
            {[
              ["Update Profile", "analysis"],
              ["💬 Ask CareerPilot AI", "chat"],
              ["📚 View Career Roadmap", "roadmap"],
              ["💡 Explore Projects", "projects"],
              ["📊 Track My Progress", "progress"],
            ].map(([label, destination]) => (
              <button
                key={destination}
                className="secondary-button"
                onClick={() => setPage(destination)}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ROADMAP */}

      {page === "roadmap" && (
        <section className="roadmap-section">
          <PageHeading
            tag="YOUR PERSONALIZED LEARNING JOURNEY"
            title={<>Your Career <span>Roadmap</span></>}
            description="Generate a personalized 12-week learning plan based on your career goal and skills."
          />

          <div className="roadmap-profile-card">
            <h2>Your Career Profile</h2>

            <div className="roadmap-profile-details">
              <p><strong>Name:</strong> {profile.name || "Student"}</p>
              <p><strong>Career Goal:</strong> {profile.career_goal}</p>
              <p><strong>Education:</strong> {profile.education}</p>
              <p><strong>Academic Year:</strong> {profile.year}</p>
              <p><strong>Current Skills:</strong> {profile.skills || "Not specified"}</p>
              <p><strong>Experience:</strong> {profile.experience}</p>
              <p><strong>Interests:</strong> {profile.interests || "Not specified"}</p>
            </div>

            <button
              className="primary-button"
              onClick={generateRoadmap}
              disabled={roadmapLoading}
            >
              {roadmapLoading ? "Creating Your Roadmap..." : "✨ Generate My Career Roadmap"}
            </button>
          </div>

          {roadmapError && (
            <p className="error-message">{roadmapError}</p>
          )}

          {roadmapLoading && (
            <div className="roadmap-loading">
              <h3>🤖 CareerPilot AI is planning your future...</h3>
              <p>Creating your personalized learning journey.</p>
            </div>
          )}

          {roadmap && (
            <div className="roadmap-result-card">
              <div className="result-heading">
                <h2>Your Personalized Learning Plan</h2>
                <AIStatus fallback={aiResponseStatus.roadmap} />
              </div>

              {aiResponseStatus.roadmap && (
                <p className="fallback-notice">
                  ⚙️ This roadmap uses CareerPilot's built-in guidance
                  because Gemini is temporarily unavailable.
                </p>
              )}

              <div className="ai-analysis-text">
                <ReactMarkdown>{roadmap}</ReactMarkdown>
              </div>

              <button
                className="secondary-button"
                onClick={generateRoadmap}
                disabled={roadmapLoading}
              >
                🔄 Regenerate Roadmap
              </button>
            </div>
          )}
        </section>
      )}

      {/* PROJECT RECOMMENDATIONS */}

      {page === "projects" && (
        <section className="roadmap-section">
          <PageHeading
            tag="BUILD YOUR EXPERIENCE"
            title={<>AI Project <span>Recommendations</span></>}
            description="Discover practical projects based on your skills, interests and career goals."
          />

          <div className="roadmap-profile-card">
            <h2>Your Student Profile</h2>

            <div className="roadmap-profile-details">
              <p><strong>Name:</strong> {profile.name || "Student"}</p>
              <p><strong>Career Goal:</strong> {profile.career_goal}</p>
              <p><strong>Skills:</strong> {profile.skills || "Not specified"}</p>
              <p><strong>Interests:</strong> {profile.interests || "Not specified"}</p>
              <p><strong>Experience:</strong> {profile.experience}</p>
            </div>

            <button
              className="primary-button"
              onClick={generateProjects}
              disabled={projectLoading}
            >
              {projectLoading ? "Generating Projects..." : "✨ Generate My Project Ideas"}
            </button>
          </div>

          {projectError && (
            <p className="error-message">{projectError}</p>
          )}

          {projectLoading && (
            <div className="roadmap-loading">
              <h3>🤖 CareerPilot AI is finding projects for you...</h3>
              <p>Preparing project recommendations.</p>
            </div>
          )}

          {projects && (
            <div className="roadmap-result-card">
              <div className="result-heading">
                <h2>Your Recommended Projects</h2>
                <AIStatus fallback={aiResponseStatus.projects} />
              </div>

              {aiResponseStatus.projects && (
                <p className="fallback-notice">
                  ⚙️ These recommendations use CareerPilot's built-in
                  guidance because Gemini is temporarily unavailable.
                </p>
              )}

              <div className="ai-analysis-text">
                <ReactMarkdown>{projects}</ReactMarkdown>
              </div>

              <button
                className="secondary-button"
                onClick={generateProjects}
                disabled={projectLoading}
              >
                🔄 Generate New Recommendations
              </button>
            </div>
          )}
        </section>
      )}

      {/* PROGRESS TRACKER */}

      {page === "progress" && (
        <section className="progress-section">
          <PageHeading
            tag="YOUR LEARNING JOURNEY"
            title={<>Track Your <span>Progress</span></>}
            description="Every small step takes you closer to your dream career."
          />

          <div className="progress-overview-card">
            <div className="progress-overview-heading">
              <div>
                <p className="section-tag">OVERALL COMPLETION</p>
                <h2>Your Learning Progress</h2>
              </div>

              <div className="progress-percentage">
                {progressPercentage}%
              </div>
            </div>

            <div className="progress-track">
              <div
                className="progress-track-fill"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            <div className="progress-stats">
              <div><h3>{completedCount}</h3><p>Completed</p></div>
              <div><h3>{milestones.length - completedCount}</h3><p>Remaining</p></div>
              <div><h3>{milestones.length}</h3><p>Total Milestones</p></div>
            </div>

            <p className="progress-message">
              {progressPercentage === 100
                ? "🎉 Amazing! You completed all your learning milestones!"
                : progressPercentage >= 50
                ? "🔥 Great progress! Keep moving forward."
                : "🌱 Every expert starts somewhere. Keep learning!"}
            </p>
          </div>

          <div className="milestones-container">
            <div className="milestones-heading">
              <div>
                <p className="section-tag">YOUR ACTION PLAN</p>
                <h2>Learning Milestones</h2>
              </div>

              <button className="secondary-button" onClick={resetProgress}>
                Reset Progress
              </button>
            </div>

            <div className="milestone-list">
              {milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className={`milestone-card ${
                    milestone.completed ? "milestone-completed" : ""
                  }`}
                >
                  <label className="milestone-checkbox">
                    <input
                      type="checkbox"
                      checked={milestone.completed}
                      onChange={() => toggleMilestone(milestone.id)}
                    />
                    <span className="custom-checkbox" />
                  </label>

                  <div className="milestone-content">
                    <h3>{milestone.title}</h3>
                    <p>{milestone.description}</p>
                    <span className="milestone-status">
                      {milestone.completed ? "✓ Completed" : "○ Pending"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="progress-footer-card">
            <h2>Keep Building Your Future! 🚀</h2>
            <p>Consistency matters more than speed.</p>

            <button
              className="primary-button"
              onClick={() => setPage("roadmap")}
            >
              View My Career Roadmap →
            </button>
          </div>
        </section>
      )}

      {/* AI CHATBOT */}

      {page === "chat" && (
        <section className="chat-section">
          <PageHeading
            tag="YOUR PERSONAL AI ASSISTANT"
            title={<>Chat with <span>CareerPilot AI</span></>}
            description="Ask questions about careers, technical skills, projects, internships and learning roadmaps."
          />

          <div className="chat-container">
            <div className="chat-header">
              <div className="chat-avatar">🤖</div>
              <div>
                <h3>CareerPilot Assistant</h3>
                <p>● Career Guidance Assistant</p>
              </div>
            </div>

            <div className="chat-messages">
              {chatMessages.map((message, index) => (
                <div
                  key={index}
                  className={`chat-message ${
                    message.role === "user" ? "user-message" : "assistant-message"
                  }`}
                >
                  <div className="message-avatar">
                    {message.role === "user" ? "👤" : "🤖"}
                  </div>

                  <div className="message-content">
                    <div className="message-role">
                      {message.role === "user" ? "You" : "CareerPilot AI"}
                    </div>

                    <div className="message-text">
                      {message.role === "assistant" ? (
                        <>
                          <ReactMarkdown>{message.text}</ReactMarkdown>
                          {message.fallback && (
                            <p className="fallback-notice">
                              ⚙️ Built-in guidance — Gemini is temporarily unavailable.
                            </p>
                          )}
                        </>
                      ) : (
                        <p>{message.text}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="chat-message assistant-message">
                  <div className="message-avatar">🤖</div>
                  <div className="message-content">
                    <div className="message-role">CareerPilot AI</div>
                    <p className="typing-indicator">Thinking...</p>
                  </div>
                </div>
              )}
            </div>

            <form className="chat-input-form" onSubmit={sendChatMessage}>
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask anything about your career..."
                disabled={chatLoading}
              />

              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
              >
                {chatLoading ? "..." : "Send ➤"}
              </button>
            </form>

            <p className="chat-disclaimer">
              CareerPilot AI may use Gemini or built-in fallback guidance.
              Always verify important information.
            </p>
          </div>
        </section>
      )}

      {/* SKILL QUIZ */}

      {page === "quiz" && (
        <section className="quiz-section">
          <PageHeading
            tag="TEST YOUR KNOWLEDGE"
            title={<>Technical <span>Skill Quiz</span></>}
            description="Test your basic knowledge of AI, programming, Machine Learning and IoT."
          />

          <div className="quiz-container">
            {quizQuestions.map((question, index) => (
              <div className="quiz-question-card" key={index}>
                <h3>{index + 1}. {question.question}</h3>

                <div className="quiz-options">
                  {question.options.map((option) => (
                    <label
                      key={option}
                      className={`quiz-option ${
                        quizAnswers[index] === option ? "selected-option" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${index}`}
                        checked={quizAnswers[index] === option}
                        onChange={() => handleQuizAnswer(index, option)}
                        disabled={quizSubmitted}
                      />
                      {option}
                    </label>
                  ))}
                </div>

                {quizSubmitted && (
                  <p
                    className={
                      quizAnswers[index] === question.answer
                        ? "correct-answer"
                        : "wrong-answer"
                    }
                  >
                    {quizAnswers[index] === question.answer
                      ? "✓ Correct answer!"
                      : `✗ Correct answer: ${question.answer}`}
                  </p>
                )}
              </div>
            ))}

            {!quizSubmitted ? (
              <button
                className="primary-button full-width"
                onClick={() => setQuizSubmitted(true)}
                disabled={Object.keys(quizAnswers).length !== quizQuestions.length}
              >
                Submit Quiz
              </button>
            ) : (
              <div className="quiz-result">
                <h2>Your Result</h2>
                <div className="quiz-score">
                  {calculateQuizScore()} / {quizQuestions.length}
                </div>

                <p>
                  {calculateQuizScore() >= 4
                    ? "Excellent work! Keep learning and improving."
                    : "Good attempt! Review the topics and try again."}
                </p>

                <button className="primary-button" onClick={resetQuiz}>
                  Try Again
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* FOOTER */}

      <footer className="footer">
        <h2>🚀 CareerPilot <span>AI</span></h2>
        <p>Discover Your Path. Build Your Skills. Shape Your Future.</p>
        <p className="footer-small">
          © 2026 CareerPilot AI | AI-Powered Career Development Platform
        </p>
      </footer>
    </div>
  );
}

export default App;