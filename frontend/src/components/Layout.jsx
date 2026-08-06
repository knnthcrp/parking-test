import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { FiHome, FiGrid, FiList, FiLogOut } from 'react-icons/fi';

export default function Layout({ user, setUser }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    if (user.log_id) {
      await fetch('http://localhost:3001/api/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ log_id: user.log_id })
      });
    }
    localStorage.removeItem('parking_user');
    setUser(null);
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <FiHome /> },
    { name: 'Slot Management', path: '/slots', icon: <FiGrid /> },
    { name: 'Parking Logs', path: '/logs', icon: <FiList /> },
  ];

  return (
    <div className="flex h-screen w-full">
      {/* Sidebar */}
      <div className="glass-panel" style={{ width: '250px', borderTopLeftRadius: 0, borderBottomLeftRadius: 0, padding: '20px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ paddingBottom: '20px', borderBottom: '1px solid var(--border-color)', marginBottom: '20px' }}>
          <h2 className="text-gradient">Parking Pro</h2>
          <div className="badge badge-available" style={{ display: 'inline-block' }}>{user.role}</div>
          <p className="text-sm mt-2">Welcome, {user.username}</p>
        </div>
        
        <nav style={{ flex: 1 }}>
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link key={item.name} to={item.path} style={{ textDecoration: 'none' }}>
                <div 
                  className="flex items-center gap-2 mb-2" 
                  style={{ 
                    padding: '12px 16px', 
                    borderRadius: '8px',
                    color: active ? '#fff' : 'var(--text-secondary)',
                    background: active ? 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))' : 'transparent',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => !active && (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                  onMouseLeave={(e) => !active && (e.currentTarget.style.background = 'transparent')}
                >
                  {item.icon}
                  <span style={{ fontWeight: 500 }}>{item.name}</span>
                </div>
              </Link>
            )
          })}
        </nav>

        <button className="btn btn-danger w-full justify-center" onClick={handleLogout}>
          <FiLogOut /> Logout
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
        <Outlet />
      </div>
    </div>
  );
}
