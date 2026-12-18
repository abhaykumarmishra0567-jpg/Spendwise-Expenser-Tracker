# SpendWise

A browser-based expense tracker with statement screenshot OCR and automatic transaction categorization.

## Features

- Import PNG, JPG and WebP statement screenshots with Tesseract.js.
- Review and edit detected transactions before saving.
- Track income, expenses, monthly budgets and category totals.
- Search, filter, export CSV and restore JSON backups.
- Local storage, dark mode and offline PWA support.

## Run locally

Serve the project folder:

```bash
python -m http.server 8000
```

Open http://localhost:8000.

## Deployment

Push the project to GitHub and enable Pages using the `main` branch and `/ (root)` directory. No build step is required. Open the deployed site and select Install app or Add to Home Screen in a supported browser.

## Tests

```bash
node --test tests/engine.test.cjs
```

## Notes

OCR supports English statements and INR amounts. Check the extracted rows against the original statement before importing. Categorization uses keyword rules. Data is stored locally, is not encrypted and does not sync between devices. Do not commit personal statements or backups.

## License

MIT. Bundled Tesseract.js and language data are distributed with their license notices in `vendor/`.
