import React from 'react';
import { LayoutDashboard, MapPin, History, BarChart3, ShieldAlert, LogOut } from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage, onLogout }) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'tracking', name: 'GPS Tracking', icon: MapPin },
    { id: 'refueling', name: 'Refueling Log', icon: History },
    { id: 'analytics', name: 'Consumption Analytics', icon: BarChart3 },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <span className="dot"></span>
        FuelVantage
      </div>

      <ul className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.id}
              className={`sidebar-item ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => setCurrentPage(item.id)}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </li>
          );
        })}
      </ul>

      <div className="sidebar-footer">
        <div className="user-avatar">AD</div>
        <div className="user-info">
          <span className="user-name">Admin Portal</span>
          <span className="user-role">Fleet Controller</span>
        </div>
        <button
          onClick={onLogout}
          style={{
            marginLeft: 'auto',
            background: 'none',
            border: 'none',
            color: 'hsl(var(--text-muted))',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--color-crimson))'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'hsl(var(--text-muted))'}
          title="Log Out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
}
