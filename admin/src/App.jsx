import { useState } from 'react';
import { API_BASE } from './api';
import Dashboard from './screens/Dashboard';
import Packages from './screens/Packages';
import Posts from './screens/Posts';
import Regions from './screens/Regions';

const NAV = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'packages', label: 'Pending packages' },
  { id: 'posts', label: 'Class posts' },
  { id: 'regions', label: 'Regions' },
];

export default function App() {
  const [view, setView] = useState('dashboard');
  const current = NAV.find((item) => item.id === view) ?? NAV[0];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">LL</span>
          <div>
            <strong>Loop Local</strong>
            <p>Admin</p>
          </div>
        </div>
        <nav aria-label="Admin">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === view ? 'nav active' : 'nav'}
              aria-current={item.id === view ? 'page' : undefined}
              onClick={() => setView(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <p className="api-base">API<br />{API_BASE}</p>
      </aside>
      <main className="main">
        <header className="top">
          <h1>{current.label}</h1>
        </header>
        {view === 'dashboard' ? <Dashboard /> : null}
        {view === 'packages' ? <Packages /> : null}
        {view === 'posts' ? <Posts /> : null}
        {view === 'regions' ? <Regions /> : null}
      </main>
    </div>
  );
}
