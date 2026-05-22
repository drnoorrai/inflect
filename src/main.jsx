import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import Protocol from './pages/Protocol.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/protocol" element={<Protocol />} />
      </Routes>
    </HashRouter>
  </React.StrictMode>
);
