import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter } from './kit';
import { App } from './App';
import { loadApprovedJobs } from './jobs';
import { ErrorBoundary } from './ErrorBoundary';
import { watchInstallPrompt } from './pwa';
import './style.css';
import './kit.css';
import './site.css';

// لازم يتسجل قبل رسم التطبيق: حدث التثبيت بييجي من المتصفح بدري.
watchInstallPrompt();

createRoot(document.getElementById('root')!).render(
    <ErrorBoundary>
        <FileRouter><App /></FileRouter>
    </ErrorBoundary>,
);

// وظايف اليوم اللي نزلت من غير بناء جديد. لو الملف مش موجود، التطبيق بيكمّل عادي.
void loadApprovedJobs();

if ('serviceWorker' in navigator) {
    // نسخة جديدة من الـ sw بتاخد مكان القديمة على طول، والصفحة بتتحدث مرة واحدة
    // عشان محدش يفضل شغال على كود قديم من الكاش.
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloaded) return;
        reloaded = true;
        window.location.reload();
    });
    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register('./sw.js', { updateViaCache: 'none' })
            .then((registration) => registration.update().catch(() => {}))
            .catch(() => {});
    });
}
