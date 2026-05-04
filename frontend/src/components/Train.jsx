import React, { useState, useEffect } from 'react';
import api from '../api';
import { BlockMath } from 'react-katex';

export default function Train({ preprocessInfo, targetCol, trainResult, setTrainResult }) {
  const [lr, setLr] = useState(0.01);
  const [iter, setIter] = useState(1000);
  const [loading, setLoading] = useState(false);
  const [plotImage, setPlotImage] = useState(null);
  const [evalImage, setEvalImage] = useState(null);

  const [error, setError] = useState('');

  const features = preprocessInfo?.columns_after.filter(c => c !== targetCol) || [];

  const handleTrain = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/train', {
        target_column: targetCol,
        features: features,
        learning_rate: parseFloat(lr),
        iterations: parseInt(iter),
        test_size: 0.2
      });
      setTrainResult(res.data);
      
      const plotRes = await api.get('/train_plot');
      setPlotImage(plotRes.data.image);

      const evalRes = await api.get('/eval_plot');
      setEvalImage(evalRes.data.image);
    } catch (err) {
      setError(err.response?.data?.detail || 'Training failed. Check if all columns are numeric.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!preprocessInfo) return <div className="card"><p>Please complete preprocessing first.</p></div>;

  return (
    <div>
      <div className="card">
        <h2>Train Linear Regression Model</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
          <div>
            <label>Learning Rate ($\alpha$)</label>
            <input type="number" step="0.001" className="input-field" value={lr} onChange={e => setLr(e.target.value)} />
          </div>
          <div>
            <label>Iterations</label>
            <input type="number" step="100" className="input-field" value={iter} onChange={e => setIter(e.target.value)} />
          </div>
        </div>
        <button className="btn" style={{marginTop: '20px'}} onClick={handleTrain} disabled={loading}>
          {loading ? 'Training...' : 'Start Training'}
        </button>
        {error && <p style={{ color: 'var(--accent-red)', marginTop: '15px' }}>{error}</p>}
      </div>

      {trainResult && (
        <>
          <div className="card" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h3>Metrics on Test Set</h3>
              <ul style={{ lineHeight: '2' }}>
                <li><b>MSE:</b> {trainResult.metrics.MSE.toFixed(4)}</li>
                <li><b>MAE:</b> {trainResult.metrics.MAE.toFixed(4)}</li>
                <li><b style={{color: 'var(--accent-green)'}}>R² Score:</b> {trainResult.metrics.R2.toFixed(4)}</li>
              </ul>
            </div>
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h3>Final Hypothesis</h3>
              <div style={{ padding: '15px', background: 'var(--bg-primary)', borderRadius: '8px', overflowX: 'auto' }}>
                <BlockMath math={trainResult.formula} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
            {plotImage && (
              <div className="card">
                <h3>Cost Function Convergence</h3>
                <p>Shows how the error (loss) decreased over time during training.</p>
                <div style={{ marginTop: '20px', textAlign: 'center' }}>
                  <img src={`data:image/png;base64,${plotImage}`} alt="Convergence Plot" style={{ maxWidth: '100%', borderRadius: '8px' }} />
                </div>
              </div>
            )}

            {evalImage && (
              <div className="card">
                <h3>Predicted vs. Actual</h3>
                <p>Standard plot to evaluate the model's performance on the test set.</p>
                <div style={{ marginTop: '20px', textAlign: 'center' }}>
                  <img src={`data:image/png;base64,${evalImage}`} alt="Evaluation Plot" style={{ maxWidth: '100%', borderRadius: '8px' }} />
                </div>
              </div>
            )}
          </div>
        </>
      )}

    </div>
  );
}
