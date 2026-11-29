import { useState } from 'react'
import './App.css'

const questions = [
  {
    question: 'Which keyword is used to define a function in Python?',
    options: ['function', 'def', 'fun', 'define'],
    answer: 'def',
    topic: 'Python Basics'
  },
  {
    question: 'Which data type stores True or False?',
    options: ['int', 'string', 'bool', 'float'],
    answer: 'bool',
    topic: 'Data Types'
  },
  {
    question: 'Which symbol is used for comments in Python?',
    options: ['//', '#', '/*', '--'],
    answer: '#',
    topic: 'Python Syntax'
  },
  {
    question: 'What is the output of 5 // 2 in Python?',
    options: ['2.5', '3', '2', '1'],
    answer: '2',
    topic: 'Operators'
  },
  {
    question: 'Which collection stores key-value pairs?',
    options: ['List', 'Tuple', 'Dictionary', 'Set'],
    answer: 'Dictionary',
    topic: 'Data Structures'
  },
  {
    question: 'Which keyword is used to create a class?',
    options: ['object', 'class', 'struct', 'new'],
    answer: 'class',
    topic: 'OOP'
  },
  {
    question: 'Which loop is used to iterate over a sequence?',
    options: ['repeat', 'foreach', 'for', 'iterate'],
    answer: 'for',
    topic: 'Loops'
  },
  {
    question: 'Which function displays output in Python?',
    options: ['display()', 'echo()', 'print()', 'show()'],
    answer: 'print()',
    topic: 'Python Basics'
  },
  {
    question: 'Which keyword handles exceptions?',
    options: ['catch', 'try', 'error', 'exception'],
    answer: 'try',
    topic: 'Exception Handling'
  },
  {
    question: 'Which library is commonly used for numerical computing in Python?',
    options: ['NumPy', 'React', 'Express', 'Bootstrap'],
    answer: 'NumPy',
    topic: 'Python Libraries'
  }
]

function SkillAssessment({ onBack }) {

  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const score = questions.reduce((total, question, index) => {
    return total +
      (answers[index] === question.answer ? 1 : 0)
  }, 0)

  const percentage = (score / questions.length) * 100

  const handleSubmit = () => {

    if (Object.keys(answers).length !== questions.length) {
      alert('Please answer all questions before submitting.')
      return
    }

    setSubmitted(true)
  }

  const handleRestart = () => {
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <div className="assessment-page">

      <nav className="navbar">

        <div className="logo">
          CareerPilot<span> AI</span>
        </div>

        <button
          className="secondary-button"
          onClick={onBack}
        >
          Back to Dashboard
        </button>

      </nav>

      <main className="assessment-container">

        <div className="assessment-heading">

          <p className="section-label">
            TEST YOUR KNOWLEDGE
          </p>

          <h1>Python Skill Assessment</h1>

          <p>
            Evaluate your Python programming knowledge
            and discover areas for improvement.
          </p>

        </div>

        {!submitted ? (

          <>

            <div className="assessment-info">

              <div>
                <span>📝</span>
                <p>10 Questions</p>
              </div>

              <div>
                <span>⏱️</span>
                <p>Self-paced</p>
              </div>

              <div>
                <span>🎯</span>
                <p>Multiple Choice</p>
              </div>

            </div>

            <div className="question-progress">

              <div className="progress-label">
                <span>Questions answered</span>

                <span>
                  {Object.keys(answers).length}/
                  {questions.length}
                </span>
              </div>

              <div className="assessment-progress-bar">
                <div
                  style={{
                    width: `${Object.keys(answers).length * 10}%`
                  }}
                />
              </div>

            </div>

            {questions.map((question, index) => (

              <section
                className="question-card"
                key={index}
              >

                <p className="question-number">
                  QUESTION {index + 1}
                </p>

                <h3>{question.question}</h3>

                <div className="answer-options">

                  {question.options.map(option => (

                    <button
                      key={option}
                      className={
                        answers[index] === option
                          ? 'answer-option active'
                          : 'answer-option'
                      }
                      onClick={() =>
                        setAnswers({
                          ...answers,
                          [index]: option
                        })
                      }
                    >

                      <span className="option-circle">
                        {answers[index] === option ? '✓' : ''}
                      </span>

                      {option}

                    </button>

                  ))}

                </div>

              </section>

            ))}

            <button
              className="primary-button assessment-submit"
              onClick={handleSubmit}
            >
              Submit Assessment →
            </button>

          </>

        ) : (

          <div className="assessment-result">

            <div className="result-icon">
              🏆
            </div>

            <p className="section-label">
              ASSESSMENT COMPLETED
            </p>

            <h2>Your Results</h2>

            <div className="score-circle">

              <strong>{percentage}%</strong>

              <span>
                {score} / {questions.length} Correct
              </span>

            </div>

            <h3>
              {percentage >= 80
                ? 'Excellent Work!'
                : percentage >= 50
                  ? 'Good Effort!'
                  : 'Keep Practising!'
              }
            </h3>

            <p className="result-description">
              {percentage >= 80
                ? 'You have demonstrated a strong understanding of Python fundamentals.'
                : percentage >= 50
                  ? 'You have a good starting foundation. Work on the topics you missed.'
                  : 'Start by strengthening your Python fundamentals and practise regularly.'
              }
            </p>

            <div className="answer-review">

              <h3>Answer Review</h3>

              {questions.map((question, index) => {

                const correct =
                  answers[index] === question.answer

                return (

                  <div
                    className="review-item"
                    key={index}
                  >

                    <p>
                      <strong>Q{index + 1}.</strong>{' '}
                      {question.question}
                    </p>

                    <p className={correct ? 'correct' : 'incorrect'}>
                      {correct ? '✓ Correct' : '✗ Incorrect'}
                    </p>

                    <small>
                      Correct answer: {question.answer}
                    </small>

                    <small>
                      Topic: {question.topic}
                    </small>

                  </div>

                )

              })}

            </div>

            <button
              className="primary-button"
              onClick={handleRestart}
            >
              Retake Assessment
            </button>

            <button
              className="secondary-button result-back"
              onClick={onBack}
            >
              Return to Dashboard
            </button>

          </div>

        )}

      </main>

    </div>
  )
}

export default SkillAssessment