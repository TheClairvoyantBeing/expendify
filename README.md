# Expendify

Expendify is a modern receipt scanning and expense tracking application. It leverages **Tesseract.js** for client-side Optical Character Recognition (OCR) and **Groq AI (Llama 3)** for intelligent parsing of receipt data.

## Features

- **AI-Powered Scanning**:
  - **Local OCR**: Uses `tesseract.js` to extract text from images securely on your device.
  - **Smart Parsing**: Uses Groq API (Llama 3 model) to structure raw text into receipt data (Store, Date, Items, Totals).
- **Expense Tracking**: View your scanning history and total expenses.
- **Dark Mode**: Automatic system monitoring with a manual toggle in Settings.
- **Data Export**: Export your entire receipt history as a JSON file.
- **Offline First**: Data is stored locally in your browser (`localStorage`).
- **Responsive Design**: Mobile-first UI that looks great on desktop too.

## Architecture

1.  **Capture**: User selects or takes a photo of a receipt.
2.  **OCR (Client-Side)**: `TesseractService` processes the image in the browser and extracts raw text.
3.  **Parsing (Cloud)**: `GroqService` sends the raw text to Groq API, which returns a structured JSON object.
4.  **Verification**: User reviews and edits the data before saving.
5.  **Storage**: Validated receipts are saved to `localStorage`.

## Setup

1.  **Clone the repository**:

    ```bash
    git clone https://github.com/yourusername/expendify.git
    cd expendify
    ```

2.  **Install dependencies**:

    ```bash
    npm install
    ```

3.  **Get a Groq API Key**:
    - Sign up at [Groq Cloud Console](https://console.groq.com/keys).
    - Create a new API Key.

4.  **Configure App**:
    - Run the app: `npm run dev`
    - Go to **Settings** (Profile icon).
    - Enter your **Groq API Key**.

5.  **Run the application**:
    ```bash
    npm run dev
    ```

## Technology Stack

- **Frontend**: React, TypeScript, Vite
- **Styling**: Tailwind CSS
- **OCR**: Tesseract.js (v5)
- **AI Parsing**: Groq SDK (Llama 3)
- **Icons**: Material Icons Round

## Security Note

This is a client-side application. Your **Groq API Key** is stored in your browser's `localStorage`.

- **Do not** use this on a public computer.
- **Do not** commit your API key to GitHub.

## License

MIT
