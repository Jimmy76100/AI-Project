import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Database, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

const DataExplorer = () => {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fraudFilter, setFraudFilter] = useState('all');

  const fetchPage = async (p, filter) => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:3000/api/data?page=${p}&size=15&fraud=${filter}`);
      setData(res.data.rows);
      setTotal(res.data.total);
      setPage(p);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPage(0, fraudFilter);
  }, [fraudFilter]);

  return (
    <div className="glass-card animate-fade-in" style={{ padding: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Database color="var(--accent)" /> Training Data Explorer
        </h2>
        
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <Filter size={18} color="var(--text-muted)" />
          <select 
            value={fraudFilter} 
            onChange={(e) => setFraudFilter(e.target.value)}
            style={{ width: '160px' }}
          >
            <option value="all">All Records</option>
            <option value="1">Fraud Only</option>
            <option value="0">Legitimate Only</option>
          </select>
          <div style={{ background: 'var(--glass-overlay)', padding: '8px 12px', borderRadius: '8px', fontSize: '13px' }}>
            Total: <strong>{total}</strong>
          </div>
        </div>
      </div>

      <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid var(--border)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
          <thead style={{ background: 'var(--glass-overlay)' }}>
             <tr>
               {['ID', 'Age', 'Make', 'Area', 'Sex', 'Driver Rtg', 'Vehicle Price', 'Past Claims', 'Fraud?'].map(h => (
                 <th key={h} style={{ padding: '14px', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>{h}</th>
               ))}
             </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="9" style={{ textAlign: 'center', padding: '40px' }}>Loading data...</td></tr>
            ) : data.map((row, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-overlay)' }}>
                <td style={{ padding: '12px 14px', color: 'var(--text-muted)' }}>{page * 15 + i + 1}</td>
                <td style={{ padding: '12px 14px' }}>{row.Age}</td>
                <td style={{ padding: '12px 14px' }}>{row.Make}</td>
                <td style={{ padding: '12px 14px' }}>{row.AccidentArea}</td>
                <td style={{ padding: '12px 14px' }}>{row.Sex}</td>
                <td style={{ padding: '12px 14px' }}>{row.DriverRating}</td>
                <td style={{ padding: '12px 14px' }}>{row.VehiclePrice}</td>
                <td style={{ padding: '12px 14px' }}>{row.PastNumberOfClaims}</td>
                <td style={{ padding: '12px 14px' }}>
                  {row.FraudFound_P === '1' 
                    ? <span style={{ background: 'rgba(239, 68, 68, 0.2)', color: 'var(--danger)', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 800 }}>FRAUD</span>
                    : <span style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--success)', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 800 }}>LEGIT</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '16px', marginTop: '20px' }}>
        <button 
          onClick={() => fetchPage(page - 1, fraudFilter)} 
          disabled={page === 0}
          style={{ background: 'var(--glass-overlay)', color: 'var(--text-main)', border: '1px solid var(--border)', padding: '8px', borderRadius: '8px', cursor: page === 0 ? 'not-allowed' : 'pointer', display: 'flex' }}
        >
          <ChevronLeft size={20} />
        </button>
        <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Page {page + 1} of {Math.ceil(total / 15) || 1}</span>
        <button 
          onClick={() => fetchPage(page + 1, fraudFilter)} 
          disabled={(page + 1) * 15 >= total}
          style={{ background: 'var(--glass-overlay)', color: 'var(--text-main)', border: '1px solid var(--border)', padding: '8px', borderRadius: '8px', cursor: (page + 1) * 15 >= total ? 'not-allowed' : 'pointer', display: 'flex' }}
        >
          <ChevronRight size={20} />
        </button>
      </div>

    </div>
  );
};

export default DataExplorer;
