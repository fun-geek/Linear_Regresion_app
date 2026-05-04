import { useState } from 'react'
import 'katex/dist/katex.min.css'
import './index.css'

import Upload from './components/Upload'
import Preprocess from './components/Preprocess'
import EDA from './components/EDA'
import Train from './components/Train'
import Predict from './components/Predict'
import Dashboard from './components/Dashboard'

function App() {
  const [activeTab, setActiveTab] = useState('pipeline');
  const [currentStep, setCurrentStep] = useState(1);
  
  // App State
  const [datasetInfo, setDatasetInfo] = useState(null);
  const [preprocessInfo, setPreprocessInfo] = useState(null);
  const [targetCol, setTargetCol] = useState('');
  const [trainResult, setTrainResult] = useState(null);

  const steps = [
    { id: 1, name: 'Upload' },
    { id: 2, name: 'Preprocess' },
    { id: 3, name: 'EDA' },
    { id: 4, name: 'Train' },
    { id: 5, name: 'Predict' }
  ];

  return (
    <div className="app-container">
      <header className="header">
        <h1>Linear Regression Learning System</h1>
        <p>An interactive, step-by-step guide to understanding ML</p>
      </header>

      <div className="nav-tabs">
        <button 
          className={`nav-tab ${activeTab === 'pipeline' ? 'active' : ''}`}
          onClick={() => setActiveTab('pipeline')}
        >
          Interactive Pipeline
        </button>
        <button 
          className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Learning Dashboard
        </button>
      </div>

      {activeTab === 'pipeline' ? (
        <>
          <div className="pipeline-steps">
            {steps.map(step => (
              <div 
                key={step.id} 
                className={`step ${currentStep === step.id ? 'active' : ''} ${currentStep > step.id ? 'completed' : ''}`}
                onClick={() => setCurrentStep(step.id)}
                style={{ cursor: 'pointer' }}
                title={step.name}
              >
                {step.id}
              </div>
            ))}
          </div>

          <main className="content">
            {currentStep === 1 && (
              <Upload 
                datasetInfo={datasetInfo} 
                setDatasetInfo={setDatasetInfo} 
              />
            )}
            
            {currentStep === 2 && (
              <Preprocess 
                datasetInfo={datasetInfo} 
                preprocessInfo={preprocessInfo} 
                setPreprocessInfo={setPreprocessInfo} 
                targetCol={targetCol}
                setTargetCol={setTargetCol}
              />
            )}
            
            {currentStep === 3 && (
              <EDA 
                preprocessInfo={preprocessInfo} 
                targetCol={targetCol} 
              />
            )}
            
            {currentStep === 4 && (
              <Train 
                preprocessInfo={preprocessInfo} 
                targetCol={targetCol}
                trainResult={trainResult}
                setTrainResult={setTrainResult}
              />
            )}
            
            {currentStep === 5 && (
              <Predict 
                trainResult={trainResult}
                preprocessInfo={preprocessInfo}
                targetCol={targetCol}
              />
            )}
          </main>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px' }}>
            <button 
              className="btn btn-secondary" 
              disabled={currentStep === 1}
              onClick={() => setCurrentStep(c => Math.max(1, c - 1))}
            >
              Previous
            </button>
            <button 
              className="btn" 
              disabled={currentStep === 5 || (currentStep === 1 && !datasetInfo) || (currentStep === 2 && !preprocessInfo) || (currentStep === 4 && !trainResult)}
              onClick={() => setCurrentStep(c => Math.min(5, c + 1))}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <Dashboard trainResult={trainResult} />
      )}
    </div>
  )
}

export default App

