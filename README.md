# 🏥 Labor Room Assistant — Setup & Publishing Guide

A mobile-first obstetric utility app for labor room professionals.  
Built with plain HTML, CSS, and JavaScript. No frameworks. No database. No server needed.

---

## 📁 Final Folder Structure

```
labor-room-assistant/
├── index.html            ← Main app (all screens)
├── style.css             ← All styling + dark mode
├── app.js                ← All logic + calculators
├── manifest.json         ← PWA install config
├── sw.js                 ← Offline service worker
├── generate-icons.html   ← Open to create your icons
├── README.md             ← This file
└── icons/
    ├── icon-192.png      ← App icon (generate using generate-icons.html)
    └── icon-512.png      ← App icon (generate using generate-icons.html)
```

---

## 🚀 Step-by-Step: Running the App Locally

### Option A — VS Code Live Server (Recommended for beginners)

1. Open VS Code
2. Install the **Live Server** extension  
   (Click Extensions icon on left sidebar → search "Live Server" → Install)
3. Right-click `index.html` in VS Code → **"Open with Live Server"**
4. App opens in Chrome at `http://127.0.0.1:5500`

### Option B — Python (if you have Python installed)

Open your terminal in the project folder and run:
```bash
# Python 3
python -m http.server 8080
```
Then open `http://localhost:8080` in Chrome.

### Option C — Double-click (limited)

Just double-clicking `index.html` works for basic testing,  
but the PWA/service worker features won't work without a server.  
**Use Live Server for full features.**

---

## 🎨 Creating App Icons

1. Open `generate-icons.html` in Chrome
2. Right-click the **192×192** canvas → "Save image as" → save as `icon-192.png` in your `icons/` folder
3. Right-click the **512×512** canvas → "Save image as" → save as `icon-512.png` in your `icons/` folder

---

## 📤 Publishing Online (Free)

### Method 1: GitHub Pages (100% Free — Recommended)

**Step 1: Create a GitHub account**
- Go to [github.com](https://github.com) → Sign up (free)

**Step 2: Create a new repository**
- Click the `+` button → New repository
- Name: `labor-room-assistant`
- Set to **Public**
- Click "Create repository"

**Step 3: Upload your files**
- Click "uploading an existing file" link
- Drag ALL your files into the upload area
  - index.html, style.css, app.js, manifest.json, sw.js
  - Also upload the icons/ folder contents
- Scroll down → Click "Commit changes"

**Step 4: Enable GitHub Pages**
- Go to your repository → Settings tab
- Scroll to "Pages" in the left sidebar
- Under "Source" → Select "Deploy from branch"
- Branch: `main`, Folder: `/ (root)`
- Click Save

**Step 5: Wait 2–3 minutes**
- Your app will be live at:  
  `https://YOUR-USERNAME.github.io/labor-room-assistant`

---

### Method 2: Netlify (Easiest — drag and drop)

1. Go to [netlify.com](https://netlify.com) → Sign up free
2. Drag your entire `labor-room-assistant` folder onto the Netlify dashboard
3. Done! You get a live URL instantly like `https://amazing-app-123.netlify.app`
4. Optional: Connect to GitHub for auto-deploy on every change

---

### Method 3: Vercel

1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. Click "New Project" → Import your GitHub repository
3. Click Deploy — done in 60 seconds

---

## 📱 Installing as a Mobile App (PWA)

### Android (Chrome)
- Open your app URL in Chrome
- Tap the three-dot menu (⋮)
- Tap "Add to Home screen" or "Install app"
- App icon appears on your home screen — works offline!

### iPhone/iPad (Safari)
- Open your app URL in Safari (must use Safari, not Chrome)
- Tap the Share button (rectangle with arrow ↑)
- Scroll down → tap "Add to Home Screen"
- Tap "Add" in the top right

---

## ✏️ How to Make Changes

1. Open the file in VS Code
2. Make your edit
3. Save (Ctrl+S / Cmd+S)
4. Chrome auto-refreshes (if using Live Server)
5. To publish changes on GitHub: go to your repo → click the file → Edit (pencil icon) → paste new content → Commit

---

## 🧪 Testing Checklist

Before publishing, test these:

- [ ] App loads correctly
- [ ] Dark mode toggle works (🌙 button)
- [ ] Hindi/English toggle works (हि button)
- [ ] Can add a patient and see them in the list
- [ ] Can delete a patient
- [ ] EDD calculator gives correct dates
- [ ] Gestational age calculator works
- [ ] Bishop score calculator works
- [ ] Shock index shows correct risk levels
- [ ] Contraction timer starts and stops
- [ ] Emergency buttons open the correct protocol
- [ ] App looks good on mobile (use Chrome DevTools → F12 → phone icon)

---

## 🐛 Common Problems & Fixes

| Problem | Fix |
|---------|-----|
| App is blank / white screen | Check browser console for errors (F12 → Console) |
| PWA won't install | Must be served over HTTPS or localhost |
| Icons not showing | Make sure icon-192.png and icon-512.png exist in icons/ folder |
| Data not saving | Browser may be in private/incognito mode — local storage is disabled there |
| Hindi text looks broken | Your font supports Hindi; refresh the page |
| Changes not showing | Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac) |

---

## 🔒 Privacy & Security Notes

- All data is stored in **browser localStorage only**
- Nothing is sent to any server
- Clearing browser data erases all patient records
- For production hospital use, inform staff to comply with local data laws (DPDP Act / HIPAA)
- Do NOT use patients' real names if sharing the device — use IDs instead

---

## 📋 Phase 2 Features (Coming Next)

- [ ] Partograph (labor progress chart)
- [ ] PDF export of patient records
- [ ] Medication reminders / alerts
- [ ] Voice notes
- [ ] AI-powered clinical decision support
- [ ] Data backup/export as JSON

---

## 📞 Need Help?

If you get stuck:
1. Check the browser console (F12 → Console tab) for error messages
2. Google the exact error message
3. Ask Claude (AI) — paste your error and the relevant code

---

*Labor Room Assistant v1.0 — Built with ❤️ for frontline obstetric care*
