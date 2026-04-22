import React from 'react';
import { BarChart3, Info } from 'lucide-react';

const Insights = () => {
  const images = [
    { src: 'fraud_eda.png', title: 'Exploratory Data Analysis', desc: 'Distribution of claims, age, and deductible amount by fraud status.' },
    { src: 'fraud_feature_importance.png', title: 'Feature Importances', desc: 'Top 15 most important features according to the Random Forest model.' },
    { src: 'fraud_correlation.png', title: 'Correlation Heatmap', desc: 'Correlation matrix of all features.' },
    { src: 'fraud_model_comparison.png', title: 'Model Comparison', desc: 'Accuracy, Precision, Recall, and F1-Score across 4 models.' },
    { src: 'fraud_confusion_matrices.png', title: 'Confusion Matrices', desc: 'Visualizing True Positives, False Positives for the models.' }
  ];

  return (
    <div style={{ paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <BarChart3 color="var(--accent)" /> Model Insights & Analytics
          </h2>
          <p style={{ color: 'var(--text-muted)' }}>Visualizations generated during the Python training phase</p>
        </div>
        
        <div style={{ background: 'var(--glass-overlay)', border: '1px solid var(--accent)', padding: '12px 20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Info color="var(--accent)" />
          <div>
            <div style={{ fontSize: '14px', fontWeight: 600 }}>Trained on XGBoost & Decision Trees</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Using SMOTE for class balancing</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '30px' }}>
        {images.map((img, i) => (
           <div key={i} className="glass-card animate-fade-in" style={{ padding: '20px', display: 'flex', flexDirection: 'column' }}>
             <h3 style={{ marginBottom: '6px', fontSize: '18px' }}>{img.title}</h3>
             <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>{img.desc}</p>
             <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'var(--glass-overlay)', borderRadius: '12px', padding: '16px', border: '1px solid var(--border)' }}>
                <img 
                  src={`http://localhost:3000/api/graphs/${img.src}`} 
                  alt={img.title} 
                  style={{ maxWidth: '100%', maxHeight: '350px', objectFit: 'contain', borderRadius: '8px' }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<div style="color:var(--text-muted);font-size:13px;text-align:center">Image not generated or backend not serving.</div>';
                  }}
                />
             </div>
           </div>
        ))}
      </div>
    </div>
  );
};

export default Insights;
