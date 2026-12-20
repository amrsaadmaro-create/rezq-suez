import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter } from './kit';
import { App } from './App';
import { loadApprovedJobs } from './jobs';
import './style.css';
import './kit.css';
import './site.css';

createRoot(document.getElementById('root')!).render(<FileRouter><App /></FileRouter>);

// وظايف اليوم اللي نزلت من غير بناء جديد. لو الملف مش موجود، التطبيق بيكمّل عادي.
void loadApprovedJobs();

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}
