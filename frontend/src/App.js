import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import '@/App.css';
import LandingPage from '@/pages/LandingPage';
import UploadPage from '@/pages/UploadPage';
import ChatWorkspace from '@/pages/ChatWorkspace';
import ResultsDashboard from '@/pages/ResultsDashboard';

function App() {
  return (
    <div className="App">
      <div className="cyber-grid" />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/chat/:sessionId" element={<ChatWorkspace />} />
          <Route path="/results/:sessionId" element={<ResultsDashboard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;