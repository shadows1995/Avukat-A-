<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1DQQfwgiPgUU-OT2PH8NjGvxAwMs2Yvar

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Ankara Barosu scraping helper

Use the Playwright-based helper to collect Ankara Barosu lawyer phone numbers into `ankara_phones.csv` and keep progress in `checkpoint.json`:

1. Install dependencies:
   `npm install`
2. Install the Playwright browser (first run only):
   `npx playwright install chromium`
3. Run the scraper:
   `npm run scrape:ankara`

The script paginates through Türkiye Avukatları listings, deduplicates names, and queries the Ankara Barosu directory with randomized pauses. Results are appended to `ankara_phones.csv` and progress is checkpointed in `checkpoint.json`, so rerunning the command resumes where it left off.
