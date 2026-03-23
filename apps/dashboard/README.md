# Stealth Dashboard - AI Email Assistant

## Setup

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

## Routes

- `/` - Redirects to `/dashboard`
- `/dashboard` - Main dashboard with email inbox and AI reply features
- `/gmail/success` - Gmail connection success page (auto-redirects to dashboard after 3 seconds)

## Project Structure

```
dashboard/
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   ├── EmailList.jsx
│   │   └── EmailPreview.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   └── GmailSuccess.jsx
│   ├── App.jsx (Router setup)
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## Features

- Email inbox with mock data
- Email preview with AI-generated replies
- Gmail OAuth success page with auto-redirect
- Responsive dark theme UI
- React Router for navigation
