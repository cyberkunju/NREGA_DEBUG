import React from 'react';
import './Layout.css';

const Layout = ({ children }) => {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>MGNREGA Report Card</h1>
      </header>
      <main className="main-content">
        {children}
      </main>
      <footer className="app-footer">
        <p>Data source: data.gov.in</p>
      </footer>
    </div>
  );
};

export default Layout;
