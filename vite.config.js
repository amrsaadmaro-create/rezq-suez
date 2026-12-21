import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { writeFileSync } from 'node:fs';

// رقم النسخة بيتولد وقت البناء، وبيتكتب في ملف build.json وفي نفس الوقت
// بيتحقن في الكود، فالبصمة اللي بتظهر في التطبيق هي هي اللي في sw.js.
const build = String(Date.now());
const stampBuild = {
    name: 'build-stamp',
    apply: 'build',
    closeBundle() {
        writeFileSync('dist/build.json', JSON.stringify({ build }));
    },
};

export default defineConfig({
    base: './',
    plugins: [react(), stampBuild],
    define: { __BUILD__: JSON.stringify(build) },
    build: { outDir: 'dist' },
});
