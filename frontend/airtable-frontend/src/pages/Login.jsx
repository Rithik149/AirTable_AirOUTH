import React from 'react';
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export default function Login() {
  const handleLogin = () => {
    window.location.href = `${API_BASE}/auth/airtable`;
  };

  const token = localStorage.getItem('jwt');

  const handleLogout = () => {
    localStorage.removeItem('jwt');
    window.location.reload();
  };

  return (
    <div>
      <p>This app uses Airtable OAuth. Click below to sign in.</p>
      {token ? (
        <div>
          <p>Already logged in (token stored)</p>
          <button onClick={handleLogout}>Logout</button>
        </div>
      ) : (
        <button onClick={handleLogin}>Login with Airtable</button>
      )}
      <hr style={{ margin: '20px 0' }} />
      <p>Or go to the Form Builder to create a form (requires login):</p>
      <a href="/builder">Open Builder</a>
    </div>
  );
}
