# How to Build an Android APK (Executable)

Since this is a web application (React), you cannot directly "save as APK". However, you can use a tool called **Capacitor** to wrap your website into a native Android app.

## Prerequisites

1.  **Download & Install Android Studio**: [https://developer.android.com/studio](https://developer.android.com/studio)
    - During installation, make sure to check the box for **"Android SDK"** and **"Android Virtual Device"**.
2.  **Node.js**: You already have this installed.

## Step 1: Install Capacitor

Run these commands in your terminal (inside the project folder):

```bash
# Install Capacitor core and CLI
npm install @capacitor/core @capacitor/cli @capacitor/android

# Initialize Capacitor (creates capacitor.config.json)
npx cap init Expendify com.example.expendify --web-dir dist
```

## Step 2: Build the Web App

You need to compile your React code into standard HTML/CSS/JS first.

```bash
npm run build
```

## Step 3: Add Android Platform

This creates a native `android/` folder in your project.

```bash
npx cap add android
```

## Step 4: Sync and Open

This copies your built web app (from `dist/`) into the Android project.

```bash
npx cap sync
npx cap open android
```

_This command will launch Android Studio._

## Step 5: Build the APK in Android Studio

1.  Wait for Android Studio to finish indexing (loading) the project.
2.  Go to the menu bar: **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
3.  Wait for the build to finish. A notification will appear in the bottom right corner.
4.  Click **"locate"** in that notification to find your `.apk` file.

## Troubleshooting

- **Tesseract.js on Android**: Sometimes loading the OCR worker from a local file (`file://`) is blocked. If OCR hangs:
  - You might need to download the `worker.min.js` and `tesseract-core.wasm` files and put them in your `public/` folder, then tell Tesseract to load them from there.
  - Or, ensure your phone has internet access so it can download the worker from the CDN.

## Alternative: "Add to Home Screen" (PWA)

If you don't want to go through the complex Android Studio setup, you can simply:

1.  Deploy this website to Vercel or Netlify.
2.  Open the link on your Android Chrome.
3.  Tap **Menu (⋮) > Add to Home Screen**.
4.  It will look and feel exactly like an app.
