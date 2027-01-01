# MediDispatch GH

Static emergency dispatch concept showcase. The page visualizes a fictional case and outlines proposed capabilities; it does not report an emergency, contact an ambulance, connect to a hospital, or provide clinical guidance.

## Preview

Open `index.html` in a browser. No build or backend is required. The local assets are included; optional web fonts fall back to local fonts. Use Previous/Next to explore the six fictional screens at your own pace.

No patient data or production emergency service should be connected to this demonstration. Clinical and operational readiness would require independent validation and jurisdiction-appropriate approvals.

## DOM regression checks

Run `npm install` and `npm test` with Node.js 22 or later. Checks run without backend or network access. They exercise the real HTML scripts (manual navigation, labels, focus, and menu/tab state) using jsdom; they do not replace a real-browser layout or clinical validation.
