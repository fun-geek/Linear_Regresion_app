import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Preprocess({ datasetInfo, preprocessInfo, setPreprocessInfo, targetCol, setTargetCol }) {
  const [imputeStrategy, setImputeStrategy] = useState('mean');
  const [scaleMethod, setScaleMethod] = useState('standardization');
  const [encode, setEncode] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (datasetInfo && !targetCol) {
      setTargetCol(datasetInfo.columns[datasetInfo.columns.length - 1]);
    }
  }, [datasetInfo, targetCol, setTargetCol]);

  const handlePreprocess = async () => {
    setLoading(true);
    try {
      const res = await api.post('/preprocess', {
        impute_strategy: imputeStrategy,
        scale_method: scaleMethod,
        target_column: targetCol,
        encode: encode
      });
      setPreprocessInfo(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!datasetInfo) return <div className="card"><p>Please upload a dataset first.</p></div>;

  return (
    <div>
      <div className="card">
        <h2>Preprocessing Configuration</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
          <div>
            <label>Target Column (y)</label>
            <select className="select-field" value={targetCol} onChange={e => setTargetCol(e.target.value)}>
              {datasetInfo.columns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <small style={{display:'block', marginTop:'5px', color:'var(--text-secondary)'}}>The variable you want to predict.</small>
          </div>
          <div>
            <label>Missing Value Strategy</label>
            <select className="select-field" value={imputeStrategy} onChange={e => setImputeStrategy(e.target.value)}>
              <option value="mean">Mean Imputation</option>
              <option value="median">Median Imputation</option>
              <option value="zero">Fill with Zero</option>
            </select>
          </div>
          <div>
            <label>Scaling Method</label>
            <select className="select-field" value={scaleMethod} onChange={e => setScaleMethod(e.target.value)}>
              <option value="standardization">Standardization (Z-score)</option>
              <option value="normalization">Normalization (Min-Max)</option>
              <option value="none">None</option>
            </select>
          </div>
          <div>
            <label>Categorical Encoding</label>
            <div style={{marginTop: '10px'}}>
              <input type="checkbox" checked={encode} onChange={e => setEncode(e.target.checked)} id="encode-check" />
              <label htmlFor="encode-check" style={{marginLeft: '10px'}}>One-Hot Encode strings</label>
            </div>
          </div>
        </div>
        <button className="btn" style={{marginTop: '20px'}} onClick={handlePreprocess} disabled={loading}>
          {loading ? 'Processing...' : 'Apply Preprocessing'}
        </button>
      </div>

      {preprocessInfo && (
        <div className="card">
          <h3>Before vs After</h3>
          {preprocessInfo.imputation_changes.length > 0 && (
            <div style={{marginBottom: '20px'}}>
              <h4>Imputation Changes</h4>
              <ul style={{color: 'var(--text-secondary)'}}>
                {preprocessInfo.imputation_changes.map((c, i) => (
                  <li key={i}>Filled missing values in <b>{c.column}</b> using <b>{c.strategy}</b> (Value: {typeof c.value_used === 'number' ? c.value_used.toFixed(2) : c.value_used})</li>
                ))}
              </ul>
            </div>
          )}
          
          <div style={{ display: 'flex', gap: '20px', overflowX: 'auto' }}>
            <div style={{minWidth: '400px'}}>
              <h4>Original Data (Head)</h4>
              <div className="table-container">
                <table>
                  <thead><tr>{datasetInfo.columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
                  <tbody>
                    {datasetInfo.head.slice(0, 3).map((r, i) => (
                      <tr key={i}>{datasetInfo.columns.map(c => <td key={c}>{r[c]}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div style={{minWidth: '400px'}}>
              <h4>Preprocessed Data (Head)</h4>
              <div className="table-container">
                <table>
                  <thead><tr>{preprocessInfo.columns_after.map(c => <th key={c}>{c}</th>)}</tr></thead>
                  <tbody>
                    {preprocessInfo.head_after.slice(0, 3).map((r, i) => (
                      <tr key={i}>{preprocessInfo.columns_after.map(c => <td key={c}>{r[c] !== null && typeof r[c] === 'number' ? r[c].toFixed(2) : r[c]}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
