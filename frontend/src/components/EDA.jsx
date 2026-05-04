import React, { useState, useEffect } from 'react';
import api from '../api';

export default function EDA({ preprocessInfo, targetCol }) {
  const [edaImage, setEdaImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchEDA = async () => {
      if (!preprocessInfo || !targetCol) return;
      setLoading(true);
      try {
        const res = await api.get('/eda_plot', { params: { target_column: targetCol } });
        setEdaImage(res.data.image);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchEDA();
  }, [preprocessInfo, targetCol]);

  if (!preprocessInfo) return <div className="card"><p>Please complete preprocessing first.</p></div>;
  if (loading) return <div className="card"><p>Generating plots with Seaborn...</p></div>;
  if (!edaImage) return null;

  return (
    <div>
      <div className="card">
        <h2>Exploratory Data Analysis</h2>
        <p>Pairplots and distributions generated via Seaborn.</p>
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <img src={`data:image/png;base64,${edaImage}`} alt="EDA Plot" style={{ maxWidth: '100%', borderRadius: '8px' }} />
        </div>
      </div>
    </div>
  );
}
