# CogniFlow — Setup Guide

## File Structure
```
cogniflow-v2/
├── index.html              ← Login / Register (start here)
├── css/styles.css          ← All styling
├── js/
│   ├── firebase-config.js  ← Firebase credentials (already filled in)
│   └── utils.js            ← Shared helpers
├── images/
│   └── CFlogo.png          ← Replace with your actual logo file
└── pages/
    ├── onboarding.html     ← 5-step questionnaire (runs after first register)
    ├── home.html           ← Dashboard home
    ├── session.html        ← Live study timer + music picker
    ├── log.html            ← Manual session logging
    ├── dashboard.html      ← Charts + heatmap + session table
    ├── insights.html       ← Rule-based insights + social media research cards
    ├── planner.html        ← Weekly planner + tasks
    ├── calendar.html       ← Monthly calendar + deadline tracker
    ├── profile.html        ← Achievements + goals + progress
    └── privacy.html        ← Privacy policy
```

## How to Run Locally

**Option 1 — VS Code Live Server (easiest):**
1. Open the cogniflow-v2 folder in VS Code
2. Install the "Live Server" extension if you haven't
3. Right-click index.html → "Open with Live Server"
4. App opens at http://localhost:5500

**Option 2 — Command line:**
```bash
cd cogniflow-v2
python -m http.server 8000
# Then open http://localhost:8000
```

## Deploying to Vercel (free, 2 minutes)

1. Push the folder to GitHub (public or private repo)
2. Go to vercel.com → sign up with GitHub
3. "Add New Project" → import your repo
4. Framework Preset: **Other** (it's a static site)
5. Click Deploy — done. You get a live URL instantly.

## Deploying to GitHub Pages (also free)

1. Create a new GitHub repo named cogniflow-v2
2. Upload all files keeping the folder structure
3. Settings → Pages → Source: Deploy from branch → main → /(root)
4. Wait 2 minutes → live at https://[yourusername].github.io/cogniflow-v2

## Firebase is Already Connected

The Firebase config is pre-filled with the real project credentials.
Authentication (Email/Password) and Firestore are already enabled.

## Logo

Place your CFlogo.png file in the images/ folder.
The app uses it in the navbar and auth page.
If no logo file exists, the text "CogniFlow" still shows correctly.

## Demo Data

When a new user registers, 10 realistic study sessions are automatically
seeded into their account so charts are populated immediately for demos.

## Firestore Security Rules (before going public)

In Firebase Console → Firestore → Rules, set:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```
