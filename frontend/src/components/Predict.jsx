import React, { useState } from 'react';
import api from '../api';
import { BlockMath } from 'react-katex';

export default function Predict({ trainResult, preprocessInfo, targetCol }) {
  const features = preprocessInfo?.columns_after.filter(c => c !== targetCol) || [];
  const [inputValues, setInputValues] = useState(
    features.reduce((acc, f) => ({ ...acc, [f]: 0 }), {})
  );
  const [prediction, setPrediction] = useState(null);

  const handlePredict = async () => {
    const valuesArray = features.map(f => parseFloat(inputValues[f]) || 0);
    try {
      const res = await api.post('/predict', { feature_values: valuesArray });
      setPrediction(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!trainResult) return <div className="card"><p>Please train the model first.</p></div>;

  return (
    <div>
      <div className="card">
        <h2>Make a Prediction</h2>
        <p>Enter values for the features to predict <b>{targetCol}</b>.</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '20px' }}>
          {features.map(f => (
            <div key={f}>
              <label>{f}</label>
              <input 
                type="number" 
                className="input-field" 
                value={inputValues[f]} 
                onChange={e => setInputValues({...inputValues, [f]: e.target.value})} 
                style={{marginTop: '5px'}}
              />
            </div>
          ))}
        </div>
        
        <button className="btn" style={{marginTop: '20px'}} onClick={handlePredict}>
          Predict
        </button>
      </div>

      {prediction && (
        <div className="card" style={{ border: '1px solid var(--accent-blue)' }}>
          <h3>Prediction Result</h3>
          <div style={{ fontSize: '2.5rem', color: 'var(--accent-blue)', margin: '15px 0', fontWeight: 'bold' }}>
            {prediction.prediction.toFixed(4)}
          </div>
          
          <h4 style={{ marginTop: '20px' }}>Step-by-step Computation:</h4>
          <p>The model multiplies each feature value by its corresponding learned weight, and adds the bias.</p>
          <div style={{ padding: '15px', background: 'var(--bg-primary)', borderRadius: '8px', overflowX: 'auto', marginTop: '10px' }}>
            <BlockMath math={`y = ${prediction.math_step}`} />
            <BlockMath math={`y = ${prediction.prediction.toFixed(4)}`} />
          </div>
        </div>
      )}
    </div>
  );
}
