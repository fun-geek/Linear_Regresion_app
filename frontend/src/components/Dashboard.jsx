import React, { useState, useEffect } from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import api from '../api';

const Dashboard = ({ trainResult }) => {
  const [convergencePlot, setConvergencePlot] = useState(null);
  const [evalPlot, setEvalPlot] = useState(null);

  useEffect(() => {
    if (trainResult) {
      api.get('/train_plot').then(res => setConvergencePlot(res.data.image));
      api.get('/eval_plot').then(res => setEvalPlot(res.data.image));
    }
  }, [trainResult]);

  // Flashcard State
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  
  const flashcards = [
    { front: "What is Linear Regression?", back: "A statistical method that models the relationship between a scalar response and one or more explanatory variables." },
    { front: "What is Gradient Descent?", back: "An optimization algorithm used to minimize the cost function by iteratively moving in the direction of steepest descent." },
    { front: "What is Mean Squared Error (MSE)?", back: "The average squared difference between the estimated values and the actual value." },
    { front: "What is a Hyperparameter?", back: "A configuration external to the model whose value cannot be estimated from data (e.g., Learning Rate)." }
  ];

  const handleNextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCardIndex((prev) => (prev + 1) % flashcards.length);
    }, 150);
  };

  // Quiz State
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);

  const questions = [
    {
      questionText: 'What does the "w" represent in the equation y = b + wx?',
      answerOptions: [
        { answerText: 'Bias', isCorrect: false },
        { answerText: 'Weight or Slope', isCorrect: true },
        { answerText: 'Loss', isCorrect: false },
        { answerText: 'Learning Rate', isCorrect: false },
      ],
    },
    {
      questionText: 'Which loss function is commonly used for Linear Regression?',
      answerOptions: [
        { answerText: 'Cross Entropy', isCorrect: false },
        { answerText: 'Hinge Loss', isCorrect: false },
        { answerText: 'Mean Squared Error (MSE)', isCorrect: true },
        { answerText: 'Zero-One Loss', isCorrect: false },
      ],
    },
    {
      questionText: 'What happens if the learning rate is too large?',
      answerOptions: [
        { answerText: 'It will take too long to converge', isCorrect: false },
        { answerText: 'The model will never learn', isCorrect: false },
        { answerText: 'It may overshoot the minimum and fail to converge', isCorrect: true },
        { answerText: 'It will always find the global minimum', isCorrect: false },
      ],
    },
  ];

  const handleAnswerOptionClick = (isCorrect) => {
    if (isCorrect) {
      setScore(score + 1);
    }
    const nextQuestion = currentQuestion + 1;
    if (nextQuestion < questions.length) {
      setCurrentQuestion(nextQuestion);
    } else {
      setShowScore(true);
    }
  };

  const restartQuiz = () => {
    setScore(0);
    setCurrentQuestion(0);
    setShowScore(false);
  };

  return (
    <div className="dashboard-container">
      
      {/* --- CATEGORY 1: INTERACTIVE PERFORMANCE --- */}
      <div style={{ marginBottom: '40px' }}>
        <h2 style={{ color: 'var(--accent-blue)', borderLeft: '4px solid var(--accent-blue)', paddingLeft: '15px', marginBottom: '20px' }}>
          Performance Analytics
        </h2>
        
        <div className="dashboard-grid">
          <div className="dashboard-section card">
            <h3>Model Metrics</h3>
            {trainResult ? (
              <div>
                <p>Performance on test set:</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                  <div className="metric-box">
                    <small>MSE</small>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{trainResult.metrics.MSE.toFixed(4)}</div>
                  </div>
                  <div className="metric-box">
                    <small>R² Score</small>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--accent-green)' }}>{trainResult.metrics.R2.toFixed(4)}</div>
                  </div>
                </div>
                <div style={{ marginTop: '20px' }}>
                  <strong>Final Model Equation:</strong>
                  <div style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', marginTop: '10px', overflowX: 'auto' }}>
                    <BlockMath math={trainResult.formula} />
                  </div>
                </div>
              </div>
            ) : (
              <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>No model trained. Use the Interactive Pipeline to see results here.</p>
            )}
          </div>

          <div className="dashboard-section card">
            <h3>Visual Evaluation</h3>
            {evalPlot ? (
              <img src={`data:image/png;base64,${evalPlot}`} alt="Evaluation" style={{ width: '100%', borderRadius: '8px' }} />
            ) : (
              <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>Predicted vs Actual plot will appear here after training.</p>
            )}
          </div>

          <div className="dashboard-section card" style={{ gridColumn: 'span 2' }}>
            <h3>Training History (Loss Curve)</h3>
            {convergencePlot ? (
              <img src={`data:image/png;base64,${convergencePlot}`} alt="Convergence" style={{ width: '100%', maxHeight: '300px', objectFit: 'contain', borderRadius: '8px' }} />
            ) : (
              <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>Convergence plot will appear here after training.</p>
            )}
          </div>
        </div>
      </div>

      {/* --- CATEGORY 2: LEARNING CENTER --- */}
      <div>
        <h2 style={{ color: 'var(--accent-purple)', borderLeft: '4px solid var(--accent-purple)', paddingLeft: '15px', marginBottom: '20px' }}>
          Learning & Theory
        </h2>

        <div className="dashboard-grid">
          {/* Detailed Concepts from Google ML Course */}
          <div className="dashboard-section card" style={{ gridColumn: 'span 2' }}>
            <h3>Detailed Concepts: Linear Regression</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
              <div>
                <h4>1. The Linear Equation</h4>
                <p>Linear regression models the relationship between features and labels using a linear equation:</p>
                <BlockMath math="y = b + w_1x_1 + w_2x_2 + ... + w_nx_n" />
                <ul>
                  <li><InlineMath math="y" />: Predicted label</li>
                  <li><InlineMath math="b" />: Bias (y-intercept)</li>
                  <li><InlineMath math="w_n" />: Weight of feature n</li>
                  <li><InlineMath math="x_n" />: Feature value</li>
                </ul>
              </div>
              <div>
                <h4>2. Loss Function (MSE)</h4>
                <p>Loss measures how far a model's prediction is from its label. In Linear Regression, we use <strong>Mean Squared Error (MSE)</strong>:</p>
                <BlockMath math="MSE = \frac{1}{N} \sum_{(x,y) \in D} (y - predict(x))^2" />
                <p>This is also known as <strong>L₂ Loss</strong>. Squaring the differences ensures that larger errors are penalized more heavily.</p>
              </div>
            </div>
            <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
              <h4>3. Gradient Descent & Hyperparameters</h4>
              <p>Gradient descent is an iterative optimization algorithm to find the minimum of the loss function. It updates weights by taking steps proportional to the negative of the gradient:</p>
              <BlockMath math="w_{next} = w - \alpha \cdot \frac{\partial L}{\partial w}" />
              <p>The <strong>Learning Rate (<InlineMath math="\alpha" />)</strong> is a crucial hyperparameter. If too small, training is slow. If too large, it may overshoot the minimum.</p>
            </div>
          </div>

          {/* Quiz Section */}
          <div className="dashboard-section card">
            <h3>Knowledge Quiz</h3>
            {showScore ? (
              <div style={{ textAlign: 'center' }}>
                <h2>Score: {score}/{questions.length}</h2>
                <button className="btn" onClick={restartQuiz} style={{ marginTop: '15px' }}>Retry</button>
              </div>
            ) : (
              <div>
                <p>Question {currentQuestion + 1}/{questions.length}</p>
                <p style={{ fontWeight: 'bold', margin: '10px 0' }}>{questions[currentQuestion].questionText}</p>
                {questions[currentQuestion].answerOptions.map((opt, i) => (
                  <button key={i} className="btn quiz-option" onClick={() => handleAnswerOptionClick(opt.isCorrect)}>
                    {opt.answerText}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Flashcards */}
          <div className="dashboard-section card">
            <h3>Interactive Flashcards</h3>
            <div className="flashcard-container" onClick={() => setIsFlipped(!isFlipped)}>
              <div className={`flashcard ${isFlipped ? 'flipped' : ''}`}>
                <div className="flashcard-front">
                  <h4>{flashcards[cardIndex].front}</h4>
                  <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>(Tap to reveal)</p>
                </div>
                <div className="flashcard-back">
                  <p>{flashcards[cardIndex].back}</p>
                </div>
              </div>
            </div>
            <button className="btn btn-secondary" onClick={handleNextCard}>Next Card</button>
          </div>

          {/* YouTube Resources */}
          <div className="dashboard-section card" style={{ gridColumn: 'span 2' }}>
            <h3>Recommended Study Material</h3>
            <div style={{ display: 'flex', gap: '20px' }}>
              <a href="https://developers.google.com/machine-learning/crash-course/linear-regression" target="_blank" className="btn btn-secondary" style={{ flex: 1 }}>
                Google ML Crash Course
              </a>
              <a href="https://www.youtube.com/watch?v=kHwlB_j7Hkc" target="_blank" className="btn btn-secondary" style={{ flex: 1 }}>
                StatQuest Tutorial
              </a>
              <a href="https://www.youtube.com/watch?v=NUXdtN1W1FE" target="_blank" className="btn btn-secondary" style={{ flex: 1 }}>
                Andrew Ng Course
              </a>
            </div>
          </div>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        .metric-box {
          background: var(--bg-tertiary);
          padding: 15px;
          border-radius: 10px;
          text-align: center;
          border: 1px solid var(--border-color);
        }
        .dashboard-container {
          padding-bottom: 50px;
        }
      `}} />

    </div>
  );
};

export default Dashboard;

