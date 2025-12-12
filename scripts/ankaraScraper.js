import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const START_URL = 'https://www.turkiyeavukatlari.com/kategori4_7_1__Ankara-Barosu-Avukatlari';
const SEARCH_URL = 'https://ankarabarosu.org.tr/avukatlar/';
const CSV_PATH = path.join(process.cwd(), 'ankara_phones.csv');
const CHECKPOINT_PATH = path.join(process.cwd(), 'checkpoint.json');
const MAX_RETRIES = 3;
const MIN_SEARCH_DELAY = 800;
const MAX_SEARCH_DELAY = 2000;
const MIN_DETAIL_DELAY = 600;
const MAX_DETAIL_DELAY = 1500;

const randomDelay = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const normalizeWhitespace = (value) => value.replace(/\s+/g, ' ').trim();

function normalizePhone(rawPhone) {
    if (!rawPhone) return '';

    const digits = rawPhone.replace(/[^\d+]/g, '');
    if (!digits) return '';

    if (digits.startsWith('+90') && digits.length === 13) {
        return digits;
    }

    if (digits.startsWith('90') && digits.length === 12) {
        return `+${digits}`;
    }

    if (digits.startsWith('0') && digits.length === 11) {
        return `+90${digits.slice(1)}`;
    }

    if (digits.startsWith('+') && digits.length > 1) {
        return digits;
    }

    return `+${digits}`;
}

function ensureCsvHeader() {
    if (!fs.existsSync(CSV_PATH)) {
        fs.writeFileSync(CSV_PATH, 'full_name,phone,status,profile_url,source_url\n', 'utf8');
    }
}

function appendCsvRow(entry) {
    const row = [entry.full_name, entry.phone ?? '', entry.status, entry.profile_url ?? '', entry.source_url]
        .map((value) => `"${(value ?? '').replace(/"/g, '""')}"`)
        .join(',');

    fs.appendFileSync(CSV_PATH, `${row}\n`, 'utf8');
}

function loadCheckpoint() {
    if (!fs.existsSync(CHECKPOINT_PATH)) {
        return null;
    }

    try {
        const content = fs.readFileSync(CHECKPOINT_PATH, 'utf8');
        return JSON.parse(content);
    } catch (error) {
        console.error('Failed to read checkpoint, starting fresh', error);
        return null;
    }
}

function saveCheckpoint(state) {
    fs.writeFileSync(CHECKPOINT_PATH, JSON.stringify(state, null, 2), 'utf8');
}

async function collectNames(browser, cachedNames = []) {
    if (cachedNames.length) {
        console.log(`Using ${cachedNames.length} cached names from checkpoint`);
        return cachedNames;
    }

    const context = await browser.newContext();
    const page = await context.newPage();
    const seen = new Set();
    const names = [];

    let nextUrl = START_URL;
    let pageIndex = 1;

    while (nextUrl) {
        console.log(`Collecting names from page ${pageIndex}: ${nextUrl}`);
        await page.goto(nextUrl, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(500);

        const currentUrl = page.url();
        const scraped = await page.evaluate(() => {
            const candidates = new Set();
            const selectorTargets = [
                'h1', 'h2', 'h3', 'h4', '.media-heading', '.media-body a',
                '.list-group-item a', '.avukat-isim', '.avukat-isimi', '.profile-name'
            ];

            selectorTargets.forEach((selector) => {
                document.querySelectorAll(selector).forEach((node) => {
                    const text = node.textContent?.trim();
                    if (text && /\s/.test(text) && text.length > 3) {
                        candidates.add(text);
                    }
                });
            });

            return Array.from(candidates).map((full_name) => ({ full_name, source_url: window.location.href }));
        });

        for (const entry of scraped) {
            const normalized = normalizeWhitespace(entry.full_name);
            if (!seen.has(normalized)) {
                seen.add(normalized);
                names.push({ full_name: normalized, source_url: currentUrl });
            }
        }

        const paginationHref = await page.evaluate(() => {
            const anchors = Array.from(document.querySelectorAll('a'));
            const nextCandidates = anchors.filter((anchor) => {
                const label = anchor.textContent?.toLowerCase() || '';
                return /sonraki|next|>/i.test(label) || anchor.rel === 'next';
            });

            const match = nextCandidates.find((a) => !a.classList.contains('disabled')) || null;
            return match ? match.href : null;
        });

        if (!paginationHref || paginationHref === nextUrl) {
            break;
        }

        nextUrl = paginationHref;
        pageIndex += 1;
    }

    await context.close();
    console.log(`Collected ${names.length} unique names`);
    return names;
}

function splitName(fullName) {
    const tokens = normalizeWhitespace(fullName).split(' ');
    if (tokens.length === 1) {
        return { ad: tokens[0], soyad: '' };
    }

    const soyad = tokens.pop();
    const ad = tokens.join(' ');
    return { ad, soyad };
}

async function fillInput(page, labelText, value) {
    const candidates = [
        page.getByLabel(labelText, { exact: false }),
        page.locator(`input[name*="${labelText.toLowerCase()}"]`),
        page.locator(`input[id*="${labelText}"]`),
    ];

    for (const locator of candidates) {
        if (await locator.count()) {
            await locator.fill(value);
            return true;
        }
    }

    return false;
}

async function extractPhonesFromPage(page) {
    const content = await page.content();
    const matches = content.match(/\+?90\d{10}|0\d{10}|0\d{3}[\s-]?\d{3}[\s-]?\d{4}/g) || [];
    const labels = await page.evaluate(() => {
        const possibleLabels = ['telefon', 'tel', 'gsm', 'cep'];
        const results = [];
        document.querySelectorAll('label, span, strong, b').forEach((node) => {
            const text = node.textContent?.toLowerCase();
            if (text && possibleLabels.some((label) => text.includes(label))) {
                const siblingText = node.parentElement?.textContent || '';
                results.push(siblingText);
            }
        });
        return results;
    });

    for (const labelText of labels) {
        const labelMatches = labelText.match(/\+?90\d{10}|0\d{10}|0\d{3}[\s-]?\d{3}[\s-]?\d{4}/g) || [];
        matches.push(...labelMatches);
    }

    const unique = Array.from(new Set(matches));
    if (!unique.length) return '';
    return normalizePhone(unique[0]);
}

async function handleResultList(page, fullName) {
    const rows = await page.evaluate(() => {
        const tableRows = Array.from(document.querySelectorAll('tr'));
        return tableRows
            .map((row) => {
                const cells = Array.from(row.querySelectorAll('td')).map((cell) => cell.textContent?.trim() || '');
                const link = row.querySelector('a');
                return { text: cells.join(' '), href: link?.href || null };
            })
            .filter((row) => row.text.length > 0);
    });

    if (!rows.length) {
        return { status: 'NOT_FOUND' };
    }

    const normalizedTarget = normalizeWhitespace(fullName).toLowerCase();
    const exactMatch = rows.find((row) => normalizeWhitespace(row.text).toLowerCase().includes(normalizedTarget));

    if (!exactMatch && rows.length > 1) {
        return { status: 'MULTIPLE_MATCHES' };
    }

    const targetRow = exactMatch || rows[0];
    if (!targetRow.href) {
        return { status: rows.length === 1 ? 'FOUND' : 'MULTIPLE_MATCHES', profile_url: '', phone: '' };
    }

    await page.goto(targetRow.href, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(randomDelay(MIN_DETAIL_DELAY, MAX_DETAIL_DELAY));
    const phone = await extractPhonesFromPage(page);
    return { status: phone ? 'FOUND' : 'NOT_FOUND', phone, profile_url: page.url() };
}

async function searchAnkaraBarosu(browser, entry) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(SEARCH_URL, { waitUntil: 'domcontentloaded' });

    const { ad, soyad } = splitName(entry.full_name);

    await fillInput(page, 'Ad', ad);
    await fillInput(page, 'Soyad', soyad);

    const searchButton = page.getByRole('button', { name: /ara|search/i });
    if (await searchButton.count()) {
        await searchButton.click();
    } else {
        await page.keyboard.press('Enter');
    }

    await page.waitForTimeout(randomDelay(MIN_SEARCH_DELAY, MAX_SEARCH_DELAY));
    await page.waitForLoadState('networkidle').catch(() => {});

    const noResult = await page.getByText(/bulunamadı|no record/i).first();
    if (await noResult.count()) {
        await context.close();
        return { status: 'NOT_FOUND' };
    }

    if (page.url() !== SEARCH_URL) {
        const phone = await extractPhonesFromPage(page);
        const result = { status: phone ? 'FOUND' : 'NOT_FOUND', phone, profile_url: page.url() };
        await context.close();
        return result;
    }

    const listResult = await handleResultList(page, entry.full_name);
    await context.close();
    return listResult;
}

async function processEntries(browser, entries, startIndex = 0) {
    ensureCsvHeader();

    for (let index = startIndex; index < entries.length; index += 1) {
        const entry = entries[index];
        console.log(`Processing ${index + 1}/${entries.length}: ${entry.full_name}`);

        let attempt = 0;
        let result = { status: 'ERROR', phone: '', profile_url: '' };

        while (attempt < MAX_RETRIES) {
            try {
                result = await searchAnkaraBarosu(browser, entry);
                break;
            } catch (error) {
                attempt += 1;
                console.error(`Error searching for ${entry.full_name} (attempt ${attempt}):`, error);
                if (attempt < MAX_RETRIES) {
                    await sleep(500 * attempt);
                }
            }
        }

        appendCsvRow({ ...entry, ...result });
        saveCheckpoint({ lastProcessedIndex: index + 1, names: entries });
        await sleep(randomDelay(MIN_DETAIL_DELAY, MAX_DETAIL_DELAY));
    }
}

async function main() {
    const checkpoint = loadCheckpoint();
    const browser = await chromium.launch({ headless: true });

    try {
        const names = await collectNames(browser, checkpoint?.names || []);
        const startIndex = checkpoint?.lastProcessedIndex || 0;

        if (startIndex >= names.length) {
            console.log('All entries have already been processed.');
            return;
        }

        await processEntries(browser, names, startIndex);
        console.log('Scraping completed.');
    } finally {
        await browser.close();
    }
}

main().catch((error) => {
    console.error('Fatal error during scraping:', error);
    process.exit(1);
});
