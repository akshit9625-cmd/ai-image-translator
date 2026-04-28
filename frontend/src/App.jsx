import React, { useState, useRef, useEffect } from 'react';
import './App.css';
import Auth from './Auth';

// --- SVG Icons ---
const Icons = {
  Translate: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>
  ),
  Files: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
  ),
  Presets: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
  ),
  API: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 11v4"/><path d="M11 9v8"/><path d="M15 13v2"/></svg>
  ),
  Bell: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
  ),
  Help: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>
  ),
  Plus: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
  ),
  ArrowRight: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
  ),
  Swap: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>
  ),
  Search: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
  ),
  Crop: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>
  ),
  Download: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
  ),
  Share: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
  ),
  Magic: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8 19 13"/><path d="M15 9h0"/><path d="M17.8 6.2 19 5"/><path d="m3 21 9-9"/><path d="M12.2 6.2 11 5"/></svg>
  ),
  Globe: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
  ),
  HQ: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="M7 8v8"/><path d="M7 12h4"/><path d="M11 8v8"/><path d="M15 11.5V11a2.5 2.5 0 1 1 5 0v1a2.5 2.5 0 1 1-5 0"/><path d="M17.5 13.5 20 16"/></svg>
  ),
  ImagePlaceholder: () => (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2a2a2e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
  ),
  Trash: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
  ),
  Star: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
  )
};

const SUPPORTED_LANGS = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ja', label: 'JP', name: 'Japanese' },
  { code: 'fr', label: 'FR', name: 'French' },
  { code: 'es', label: 'ES', name: 'Spanish' },
  { code: 'de', label: 'DE', name: 'German' },
  { code: 'it', label: 'IT', name: 'Italian' },
  { code: 'pt', label: 'PT', name: 'Portuguese' },
  { code: 'hi', label: 'HI', name: 'Hindi' },
  { code: 'zh-cn', label: 'ZH', name: 'Chinese' },
];
const API_BASE_URL = '';

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('ja');
  const [showSourceLangMenu, setShowSourceLangMenu] = useState(false);
  const [showTargetLangMenu, setShowTargetLangMenu] = useState(false);
  const [activeSidebarTab, setActiveSidebarTab] = useState('Translate');
  const [activeTopTab, setActiveTopTab] = useState('Translator');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Auth State
  const [token, setToken] = useState(localStorage.getItem('token'));
  
  // New State for Backend Features
  const [history, setHistory] = useState([]);
  const [presets, setPresets] = useState([]);
  const [settings, setSettings] = useState({ theme: 'dark', notifications: true });
  const [smtpConfig, setSmtpConfig] = useState({ host: '', port: '', user: '', password: '', sender: '' });
  
  const fileInputRef = useRef(null);

  // Fetch data on tab change
  useEffect(() => {
    if (!token) return;
    if (activeTopTab === 'History' || activeSidebarTab === 'My Files') {
      fetchHistory();
    }
    if (activeSidebarTab === 'Presets') {
      fetchPresets();
    }
    if (activeTopTab === 'Settings') {
      fetchSettings();
    }
    if (activeSidebarTab === 'API') {
      fetchSmtpConfig();
    }
  }, [activeSidebarTab, activeTopTab, token]);

  const apiFetch = async (url, options = {}) => {
    const headers = {
      ...options.headers,
      'Authorization': `Bearer ${token}`
    };
    
    const res = await fetch(url, { ...options, headers });
    
    if (res.status === 401) {
      handleLogout();
      throw new Error("Session expired. Please log in again.");
    }
    
    return res;
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setHistory([]);
    setPresets([]);
    setResult(null);
    setPreview(null);
  };

  const fetchHistory = async () => {
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/v1/history`);
      const data = await res.json();
      setHistory(data);
    } catch (err) { console.error(err); }
  };

  const fetchPresets = async () => {
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/v1/presets`);
      const data = await res.json();
      setPresets(data);
    } catch (err) { console.error(err); }
  };

  const fetchSettings = async () => {
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/v1/settings`);
      const data = await res.json();
      setSettings(data);
    } catch (err) { console.error(err); }
  };

  const fetchSmtpConfig = async () => {
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/v1/admin/smtp`);
      const data = await res.json();
      setSmtpConfig(data);
    } catch (err) { console.error(err); }
  };

  const updateSmtpConfig = async (e) => {
    e.preventDefault();
    try {
      await apiFetch(`${API_BASE_URL}/api/v1/admin/smtp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(smtpConfig),
      });
      alert("SMTP Settings updated successfully!");
    } catch (err) { console.error(err); }
  };

  const savePreset = async () => {
    const name = prompt("Enter a name for this preset:", `${currentSourceLabel} to ${currentTargetLabel}`);
    if (!name) return;
    try {
      await apiFetch(`${API_BASE_URL}/api/v1/presets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, source_lang: sourceLang, target_lang: targetLang }),
      });
      alert("Preset saved!");
      fetchPresets();
    } catch (err) { console.error(err); }
  };

  const deleteHistoryItem = async (id) => {
    try {
      await apiFetch(`${API_BASE_URL}/api/v1/history/${id}`, { method: 'DELETE' });
      fetchHistory();
    } catch (err) { console.error(err); }
  };

  const handleActionClick = (actionName) => {
    alert(`${actionName} clicked! This feature is coming soon.`);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
        triggerTranslation(selectedFile, targetLang);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSourceLangSelect = (code) => {
    setSourceLang(code);
    setShowSourceLangMenu(false);
    if (file) triggerTranslation(file, targetLang, code);
  };

  const handleTargetLangSelect = (code) => {
    setTargetLang(code);
    setShowTargetLangMenu(false);
    if (file) triggerTranslation(file, code, sourceLang);
  };

  const handleSwap = () => {
    const tempS = sourceLang;
    const tempT = targetLang;
    setSourceLang(tempT);
    setTargetLang(tempS);
    if (file) triggerTranslation(file, tempS, tempT);
  };

  const triggerTranslation = async (selectedFile, tLang, sLang = sourceLang) => {
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('target_lang', tLang);
    formData.append('source_lang', sLang);

    try {
      const res = await apiFetch(`${API_BASE_URL}/api/v1/translate`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.download_url) {
        setResult(data.download_url);
      } else {
        throw new Error(data.detail || 'Translation failed');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentSourceLabel = SUPPORTED_LANGS.find(l => l.code === sourceLang)?.label || 'EN';
  const currentTargetLabel = SUPPORTED_LANGS.find(l => l.code === targetLang)?.label || 'JP';

  if (!token) {
    return <Auth setToken={setToken} />;
  }

  const renderHistory = () => (
    <div className="history-view">
      <h2>Translation History</h2>
      {history.length === 0 ? <p>No history yet.</p> : (
        <div className="history-list">
          {history.map(item => (
            <div key={item.id} className="history-item">
              <div className="history-preview">
                <img src={`${API_BASE_URL}/api/v1/download/${item.source_image.split('/').pop()}`} alt="Thumb" />
              </div>
              <div className="history-info">
                <div className="history-langs">{item.source_lang.toUpperCase()} → {item.target_lang.toUpperCase()}</div>
                <div className="history-date">{new Date(item.created_at).toLocaleDateString()}</div>
              </div>
              <button className="delete-btn" onClick={() => deleteHistoryItem(item.id)}><Icons.Trash /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderPresets = () => (
    <div className="presets-view">
      <h2>Saved Presets</h2>
      <div className="presets-list">
        {presets.map(p => (
          <div key={p.id} className="preset-card" onClick={() => {
            setSourceLang(p.source_lang);
            setTargetLang(p.target_lang);
            setActiveSidebarTab('Translate');
          }}>
            <div className="preset-name">{p.name}</div>
            <div className="preset-langs">{p.source_lang.toUpperCase()} → {p.target_lang.toUpperCase()}</div>
          </div>
        ))}
        {presets.length === 0 && <p>Save language pairs in the translator to see them here.</p>}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="settings-view">
      <h2>Account Settings</h2>
      <div className="settings-group">
        <label>Theme</label>
        <select value={settings.theme} onChange={(e) => setSettings({...settings, theme: e.target.value})}>
          <option value="dark">Dark Mode</option>
          <option value="light">Light Mode (Coming Soon)</option>
        </select>
      </div>
      <div className="settings-group">
        <label>Notifications</label>
        <input type="checkbox" checked={settings.notifications} onChange={(e) => setSettings({...settings, notifications: e.target.checked})} />
      </div>
      <button className="upgrade-btn" onClick={() => alert("Settings saved!")} style={{ width: 'auto', padding: '10px 20px' }}>Save Changes</button>
    </div>
  );

  const renderSmtpConfig = () => (
    <div className="settings-view">
      <h2>System Config (SMTP)</h2>
      <p style={{ color: '#71717a', marginBottom: '24px', fontSize: '0.9rem' }}>Configure your email server to send real verification codes.</p>
      <form onSubmit={updateSmtpConfig} className="smtp-form">
        <div className="settings-group">
          <label>SMTP Host</label>
          <input type="text" value={smtpConfig.host} onChange={(e) => setSmtpConfig({...smtpConfig, host: e.target.value})} placeholder="smtp.gmail.com" />
        </div>
        <div className="settings-group">
          <label>SMTP Port</label>
          <input type="number" value={smtpConfig.port} onChange={(e) => setSmtpConfig({...smtpConfig, port: e.target.value})} placeholder="587" />
        </div>
        <div className="settings-group">
          <label>SMTP User</label>
          <input type="text" value={smtpConfig.user} onChange={(e) => setSmtpConfig({...smtpConfig, user: e.target.value})} placeholder="your-email@gmail.com" />
        </div>
        <div className="settings-group">
          <label>SMTP Password</label>
          <input type="password" value={smtpConfig.password} onChange={(e) => setSmtpConfig({...smtpConfig, password: e.target.value})} placeholder="••••••••" />
        </div>
        <div className="settings-group">
          <label>Sender Email</label>
          <input type="email" value={smtpConfig.sender} onChange={(e) => setSmtpConfig({...smtpConfig, sender: e.target.value})} placeholder="noreply@lumina.ai" />
        </div>
        <button type="submit" className="upgrade-btn" style={{ width: 'auto', padding: '10px 20px' }}>Update SMTP Config</button>
      </form>
    </div>
  );

  const renderTranslator = () => (
    <>
      <div className="dashboard-header">
        <h1>Visual Translator</h1>
        <p>Upload an image and our AI will instantly translate any text while maintaining the original layout and aesthetic.</p>
      </div>

      {error && <div className="error-message">⚠️ {error}</div>}

      <div className="translator-grid">
        <div className="card" onClick={() => fileInputRef.current.click()}>
          <input type="file" ref={fileInputRef} className="sr-only" accept="image/*" onChange={handleFileChange} />
          {!preview ? (
            <div className="upload-zone">
              <div className="upload-icon-circle"><Icons.Plus /></div>
              <h3>Upload Image</h3>
              <p>Drag and drop your file here, or click to browse</p>
            </div>
          ) : (
            <div style={{ padding: '16px', height: '100%' }}>
              <img src={preview} alt="Preview" className="preview-img" />
            </div>
          )}
        </div>

        <div className="controls-center">
          <div className="lang-selector-wrapper">
            <button className="lang-btn" onClick={(e) => { e.stopPropagation(); setShowSourceLangMenu(!showSourceLangMenu); setShowTargetLangMenu(false); }}>
              {currentSourceLabel}
            </button>
            {showSourceLangMenu && (
              <div className="lang-dropdown source">
                {SUPPORTED_LANGS.map((l) => (
                  <div key={l.code} className={`lang-option ${sourceLang === l.code ? 'active' : ''}`} onClick={() => handleSourceLangSelect(l.code)}>
                    <span className="lang-code">{l.label}</span>
                    <span className="lang-name">{l.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="lang-arrow"><Icons.ArrowRight /></div>
          <div className="lang-selector-wrapper">
            <button className="lang-btn" style={{ backgroundColor: '#a855f7' }} onClick={(e) => { e.stopPropagation(); setShowTargetLangMenu(!showTargetLangMenu); setShowSourceLangMenu(false); }}>
              {currentTargetLabel}
            </button>
            {showTargetLangMenu && (
              <div className="lang-dropdown">
                {SUPPORTED_LANGS.map((l) => (
                  <div key={l.code} className={`lang-option ${targetLang === l.code ? 'active' : ''}`} onClick={() => handleTargetLangSelect(l.code)}>
                    <span className="lang-code">{l.label}</span>
                    <span className="lang-name">{l.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="swap-btn" onClick={handleSwap}><Icons.Swap /></div>
          <button className="save-preset-btn" onClick={savePreset} title="Save as Preset"><Icons.Star /></button>
        </div>

        <div className="card">
          {loading && <div className="loading-overlay"><div className="spinner"></div><p>Translating...</p></div>}
          {result ? (
            <div style={{ padding: '16px', height: '100%' }}>
              <img src={result} alt="Translated" className="result-img" />
              <div className="output-actions">
                <button className="output-action-btn" onClick={() => handleActionClick('Search')}><Icons.Search /></button>
                <button className="output-action-btn" onClick={() => handleActionClick('Crop')}><Icons.Crop /></button>
                <a href={result} download={`translated_${targetLang}.png`} className="output-action-btn"><Icons.Download /></a>
                <button className="output-action-btn" onClick={() => handleActionClick('Share')}><Icons.Share /></button>
              </div>
            </div>
          ) : (
            <div className="output-placeholder">
              <Icons.ImagePlaceholder />
              <h3>Waiting for Input</h3>
              <p>Translation will appear here instantly</p>
            </div>
          )}
        </div>
      </div>

      <div className="feature-grid">
        <div className="feature-card" onClick={() => handleActionClick('Layout Preservation')} style={{ cursor: 'pointer' }}>
          <div className="feature-icon"><Icons.Magic /></div>
          <h3>Layout Preservation</h3>
          <p>Our AI keeps your images looking original by matching fonts, colors, and perspective.</p>
        </div>
        <div className="feature-card" onClick={() => handleActionClick('100+ Languages')} style={{ cursor: 'pointer' }}>
          <div className="feature-icon"><Icons.Globe /></div>
          <h3>100+ Languages</h3>
          <p>Translate between any major language pair with specialized neural engines.</p>
        </div>
        <div className="feature-card" onClick={() => handleActionClick('HD Rendering')} style={{ cursor: 'pointer' }}>
          <div className="feature-icon"><Icons.HQ /></div>
          <h3>HD Rendering</h3>
          <p>Up to 4K resolution output ensuring crystal clear text and visuals.</p>
        </div>
      </div>
    </>
  );

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo"><Icons.Magic /><span>Lumina AI</span></div>
        <nav className="nav-list">
          <div className={`nav-item ${activeSidebarTab === 'Translate' ? 'active' : ''}`} onClick={() => { setActiveSidebarTab('Translate'); setActiveTopTab('Translator'); }}>
            <Icons.Translate /><span>Translate</span>
          </div>
          <div className={`nav-item ${activeSidebarTab === 'My Files' ? 'active' : ''}`} onClick={() => setActiveSidebarTab('My Files')}>
            <Icons.Files /><span>My Files</span>
          </div>
          <div className={`nav-item ${activeSidebarTab === 'Presets' ? 'active' : ''}`} onClick={() => setActiveSidebarTab('Presets')}>
            <Icons.Presets /><span>Presets</span>
          </div>
          <div className={`nav-item ${activeSidebarTab === 'API' ? 'active' : ''}`} onClick={() => setActiveSidebarTab('API')}>
            <Icons.API /><span>API</span>
          </div>
        </nav>
        <div className="upgrade-card">
          <h4>Upgrade to Pro</h4>
          <button className="upgrade-btn" onClick={() => handleActionClick('Upgrade to Pro')}>Get Unlimited Access</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-bar">
          <div className="top-nav">
            <span className={`top-nav-item ${activeTopTab === 'Translator' ? 'active' : ''}`} onClick={() => { setActiveTopTab('Translator'); setActiveSidebarTab('Translate'); }}>Translator</span>
            <span className={`top-nav-item ${activeTopTab === 'History' ? 'active' : ''}`} onClick={() => setActiveTopTab('History')}>History</span>
            <span className={`top-nav-item ${activeTopTab === 'Settings' ? 'active' : ''}`} onClick={() => setActiveTopTab('Settings')}>Settings</span>
          </div>
          <div className="top-actions">
            <div className="action-icon" onClick={() => handleActionClick('Notifications')}><Icons.Bell /></div>
            <div className="action-icon" onClick={() => handleActionClick('Help')}><Icons.Help /></div>
            <div className="profile-avatar" onClick={handleLogout} title="Log Out" style={{ cursor: 'pointer' }}><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" /></div>
          </div>
        </header>

        <div className="translator-dashboard">
          {(activeSidebarTab === 'Translate' && activeTopTab === 'Translator') && renderTranslator()}
          {(activeSidebarTab === 'My Files' || activeTopTab === 'History') && renderHistory()}
          {activeSidebarTab === 'Presets' && renderPresets()}
          {activeTopTab === 'Settings' && renderSettings()}
          {activeSidebarTab === 'API' && renderSmtpConfig()}
        </div>
      </main>
      
      {(showSourceLangMenu || showTargetLangMenu) && <div className="menu-overlay" onClick={() => { setShowSourceLangMenu(false); setShowTargetLangMenu(false); }} />}
    </div>
  );
}

export default App;
