# Expendify

Expendify is a smart receipt scanning and expense management application powered by **Google Gemini AI**.

## Features

- **Instant OCR**: Extract store names, dates, items, and totals from receipt images using Gemini 2.0 Flash.
- **Expense History**: detailed list of all your scanned receipts.
- **Export Data**: One-click JSON export of all your expense data.
- **Privacy First**: Your API Key is stored locally on your device.

## How to Run

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Start the App**:
    ```bash
    npm run dev
    ```
3.  **Open**: Navigate to the URL shown in the terminal (usually `http://localhost:5173`).

## Configuration (API Key)

Expendify requires a **Google Gemini API Key** to perform OCR.

1.  Get your key from [Google AI Studio](https://aistudio.google.com/app/apikey).
2.  Open the app, go to **Profile > Settings**.
3.  Enter your API Key and click **Save**.

## Data Storage

- **Receipt Usage**: All receipt data is stored in your browser's `localStorage` (key: `lens_receipts`).
- **Export**: You can download all your data as a JSON file from the dashboard for backup or analysis.

## Mobile Navigation

The app is designed with a mobile-first approach.

- **Bottom Bar**: Navigate between History, Scan, and Profile.
- **Floating Action Button**: Quick access to the camera/scanner.
