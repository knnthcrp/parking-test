import React, { useState } from 'react';

export default function Login({ setUser }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:3001/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      localStorage.setItem('parking_user', JSON.stringify(data));
      setUser(data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center p-6">
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '40px' }}>
        <div className="text-center mb-4">
          <h2 className="text-gradient" style={{ fontSize: '2rem' }}>Parking Pro</h2>
          <p className="text-sm">Manage your parking efficiently</p>
        </div>
        
        {error && <div className="badge badge-occupied w-full text-center mb-4">{error}</div>}

        <form onSubmit={handleLogin} className="flex flex-col">
          <input 
            type="text" 
            placeholder="Username" 
            className="input-field" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required 
          />
          <input 
            type="password" 
            placeholder="Password" 
            className="input-field" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
          />
          <button type="submit" className="btn btn-primary w-full" style={{ marginTop: '10px' }}>
            Login
          </button>
        </form>

        <div className="text-center mt-4 text-sm" style={{ opacity: 0.7 }}>
          <p>Demo accounts:</p>
          <p>superadmin / password</p>
          <p>staff1 / password</p>
        </div>
      </div>
    </div>
  );
}
