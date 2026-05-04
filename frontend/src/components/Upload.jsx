import React, { useState } from 'react';
import api from '../api';
import { Upload as UploadIcon, FileSpreadsheet } from 'lucide-react';

export default function Upload({ datasetInfo, setDatasetInfo }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await api.post('/upload', formData);
      setDatasetInfo({ ...res.data, filename: file.name });
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <UploadIcon size={48} color="var(--accent-blue)" style={{ marginBottom: '20px' }} />
        <h2>Upload Dataset</h2>
        <p style={{ marginBottom: '20px' }}>Select a CSV file containing your dataset to begin.</p>
        
        <input 
          type="file" 
          accept=".csv" 
          onChange={e => setFile(e.target.files[0])}
          style={{ display: 'none' }}
          id="file-upload"
        />
        <label htmlFor="file-upload" className="btn btn-secondary" style={{ marginRight: '10px' }}>
          Choose File
        </label>
        
        {file && <span style={{ marginLeft: '10px', color: 'var(--accent-green)' }}><FileSpreadsheet size={16} style={{ verticalAlign: 'middle', marginRight: '5px' }}/>{file.name}</span>}
        
        <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'center', gap: '15px' }}>
          <button 
            className="btn" 
            onClick={handleUpload} 
            disabled={!file || loading}
          >
            {loading ? 'Uploading...' : 'Upload Data'}
          </button>
          
          <button 
            className="btn btn-secondary" 
            onClick={async () => {
              setLoading(true);
              try {
                const res = await api.post('/demo');
                setDatasetInfo(res.data);
              } catch(err) {
                setError('Failed to load demo data');
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
          >
            Load Demo Data
          </button>
        </div>
        
        {error && <p style={{ color: 'var(--accent-red)', marginTop: '15px' }}>{error}</p>}
      </div>

      {datasetInfo && (
        <div className="card">
          <h3>Dataset Preview</h3>
          <p>Shape: {datasetInfo.shape[0]} rows, {datasetInfo.shape[1]} columns</p>
          <div className="table-container" style={{ marginTop: '15px' }}>
            <table>
              <thead>
                <tr>
                  {datasetInfo.columns.map(col => (
                    <th key={col}>{col} <br/><small style={{color: 'var(--text-secondary)'}}>{datasetInfo.dtypes[col]}</small></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {datasetInfo.head.map((row, i) => (
                  <tr key={i}>
                    {datasetInfo.columns.map(col => (
                      <td key={col}>{row[col] !== null ? row[col].toString() : 'NaN'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
