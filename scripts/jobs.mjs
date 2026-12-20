#!/usr/bin/env node
// الخط اليومي للوظايف.
// بياخد الوظايف اللي اتلمّت واتحققت (ملف مرشحين)، بيتأكد إن كل واحدة كاملة ومصدرها
// موجود، وبيحدّث docs/approved-jobs.json اللي التطبيق بيقراه وقت الفتح.
// القواعد: الجديد بيتضاف، المفتوح بيتجدّد تاريخ تحققه، والمقفول أو اللي عدّى ٣٠ يوم
// بيتشال. أي وظيفة ناقصة أو مخترعة بتترمي وبتتطبع في التقرير.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const AREA_LIST = ['السويس', 'الأربعين', 'فيصل', 'عتاقة', 'الجناين', 'الأدبية', 'السخنة', 'رأس سدر'];
const EDU = ['مؤهل عالي', 'مؤهل متوسط', 'غير محدد'];
const STALE_DAYS = 30;
const DEFAULT_OUT = 'data/approved-jobs.json';

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function args(argv) {
    const out = { _: [] };
    for (let i = 0; i < argv.length; i += 1) {
        const token = argv[i];
        if (token.startsWith('--')) {
            const key = token.slice(2);
            const next = argv[i + 1];
            if (next && !next.startsWith('--')) {
                out[key] = next;
                i += 1;
            } else {
                out[key] = true;
            }
        } else {
            out._.push(token);
        }
    }
    return out;
}

function readJson(path, fallback) {
    if (!existsSync(path)) return fallback;
    const raw = readFileSync(path, 'utf8').trim();
    if (!raw) return fallback;
    return JSON.parse(raw);
}

function todayIso() {
    const at = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

function label(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    return `${day} ${MONTHS[month - 1]} ${year}`;
}

function ageDays(posted, today) {
    const at = Date.parse(`${posted}T00:00:00`);
    const now = Date.parse(`${today}T00:00:00`);
    if (!Number.isFinite(at) || !Number.isFinite(now)) return 0;
    return Math.floor((now - at) / 86400000);
}

// نفس شروط التطبيق بالظبط. أي وظيفة مش مستوفية شرط بترجع سبب واضح.
export function problems(job) {
    const gaps = [];
    if (!job || typeof job !== 'object') return ['مش عنصر'];
    for (const key of ['id', 'title', 'company', 'category', 'salary', 'req', 'apply', 'posted', 'postedLabel', 'sourceName', 'sourceUrl', 'cta']) {
        if (typeof job[key] !== 'string' || !job[key].trim()) gaps.push(`ناقص ${key}`);
    }
    if (!Array.isArray(job.areas) || job.areas.length === 0) gaps.push('مفيش مناطق');
    else if (!job.areas.every((area) => AREA_LIST.includes(area))) gaps.push('منطقة مش في القايمة');
    if (typeof job.posted === 'string' && !/^\d{4}-\d{2}-\d{2}$/.test(job.posted)) gaps.push('تاريخ النشر مش بصيغة 2026-12-20');
    if (typeof job.sourceUrl === 'string' && !/^https?:\/\//.test(job.sourceUrl)) gaps.push('لينك المصدر مش لينك');
    if (typeof job.salaryKnown !== 'boolean') gaps.push('salaryKnown مش true/false');
    if (!EDU.includes(job.edu)) gaps.push('المؤهل مش من القايمة');
    if (job.status && !['open', 'closed'].includes(job.status)) gaps.push('حالة غريبة');
    return gaps;
}

function merge({ incoming, existing, today }) {
    const kept = new Map();
    const rejected = [];
    for (const job of existing) {
        const gaps = problems(job);
        if (gaps.length) {
            rejected.push({ id: job && job.id, why: `في الملف القديم: ${gaps.join('، ')}` });
            continue;
        }
        kept.set(job.id, job);
    }
    const added = [];
    const refreshed = [];
    for (const job of incoming) {
        const gaps = problems(job);
        if (gaps.length) {
            rejected.push({ id: job && job.id, why: gaps.join('، ') });
            continue;
        }
        const fresh = { ...job, checkedIso: today, checkedLabel: label(today) };
        if (kept.has(job.id)) refreshed.push(job.id);
        else added.push(job.id);
        kept.set(job.id, fresh);
    }
    const dropped = [];
    const result = [];
    for (const job of kept.values()) {
        if (job.status === 'closed') {
            dropped.push({ id: job.id, why: 'الإعلان اتقفل' });
            continue;
        }
        const age = ageDays(job.posted, today);
        if (age > STALE_DAYS) {
            dropped.push({ id: job.id, why: `عدّى ${age} يوم` });
            continue;
        }
        result.push(job);
    }
    result.sort((a, b) => (a.posted < b.posted ? 1 : a.posted > b.posted ? -1 : 0));
    return { result, added, refreshed, dropped, rejected };
}

function main() {
    const opts = args(process.argv.slice(2));
    const command = opts._[0] || 'merge';
    const today = typeof opts.today === 'string' ? opts.today : todayIso();
    const out = typeof opts.out === 'string' ? opts.out : DEFAULT_OUT;

    if (command === 'check') {
        const list = readJson(typeof opts.file === 'string' ? opts.file : out, []);
        const bad = [];
        for (const job of list) {
            const gaps = problems(job);
            if (gaps.length) bad.push(`${job && job.id}: ${gaps.join('، ')}`);
        }
        const old = list.filter((job) => ageDays(job.posted, today) > STALE_DAYS).map((job) => job.id);
        console.log(`الوظايف في الملف: ${list.length}`);
        if (bad.length) console.log(`فيها غلط:\n- ${bad.join('\n- ')}`);
        if (old.length) console.log(`عدّت ٣٠ يوم:\n- ${old.join('\n- ')}`);
        process.exit(bad.length ? 1 : 0);
    }

    if (command !== 'merge') {
        console.error('الأمر الصح: merge أو check');
        process.exit(2);
    }

    if (typeof opts.in !== 'string') {
        console.error('محتاج --in بالملف اللي فيه الوظايف اللي اتلمّت');
        process.exit(2);
    }

    const incoming = readJson(opts.in, null);
    if (!Array.isArray(incoming)) {
        console.error(`الملف ${opts.in} مش موجود أو مش مصفوفة وظايف`);
        process.exit(2);
    }
    const existing = readJson(out, []);
    const report = merge({ incoming, existing, today });

    if (!opts.dry) {
        mkdirSync(dirname(out), { recursive: true });
        writeFileSync(out, `${JSON.stringify(report.result, null, 2)}\n`, 'utf8');
    }

    // اللي دخل واتشال في نفس اليوم (مقفول أو قديم) بيتحسب في «اتشال» بس.
    const kept = new Set(report.result.map((job) => job.id));
    const added = report.added.filter((id) => kept.has(id));
    const refreshed = report.refreshed.filter((id) => kept.has(id));
    const lines = [];
    lines.push(`النهاردة ${label(today)} — الملف: ${out}${opts.dry ? ' (تجربة، مش مكتوب)' : ''}`);
    lines.push(`دخل جديد: ${added.length}${added.length ? ` (${added.join('، ')})` : ''}`);
    lines.push(`اتجدّد: ${refreshed.length}${refreshed.length ? ` (${refreshed.join('، ')})` : ''}`);
    lines.push(`اتشال: ${report.dropped.length}${report.dropped.length ? ` (${report.dropped.map((item) => `${item.id}: ${item.why}`).join('؛ ')})` : ''}`);
    lines.push(`مرفوض: ${report.rejected.length}${report.rejected.length ? ` (${report.rejected.map((item) => `${item.id}: ${item.why}`).join('؛ ')})` : ''}`);
    lines.push(`إجمالي الوظايف في الملف: ${report.result.length}`);
    console.log(lines.join('\n'));
}

main();
