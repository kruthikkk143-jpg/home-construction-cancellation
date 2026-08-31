HOME CONSTRUCTION CANCELLATION - VITE REACT

1. Install Node.js (LTS).
2. Open this folder in VS Code.
3. Open Terminal:
   npm install
   npm run dev

GOOGLE SHEET SETUP
------------------
1. Create/open your Google Sheet.
2. Extensions -> Apps Script.
3. Copy google-apps-script/Code.gs into Apps Script and save.
4. Deploy -> New deployment.
5. Type: Web app.
6. Execute as: Me.
7. Who has access: Anyone.
8. Deploy and copy the Web app URL.
9. Open src/App.jsx.
10. Replace:
   PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE
   with your Web App URL.
11. Save and run:
   npm run dev

SHEET COLUMNS
-------------
date | category | material name | quantity | unit | rate | transforte | total amount | created at

MATERIAL NAME
-------------
Selecting Category gives automatic material suggestions.
The Material Name field is still editable, so new material names can be typed manually.

NOTE
----
LocalStorage is used as a backup/history in the browser. The Google Sheet is the database when the Apps Script URL is configured.


ADMIN LOGIN
-----------
Username: admin
Password: admin123

Logout clears the browser login session. To change the default credentials,
edit ADMIN_USERNAME and ADMIN_PASSWORD near the top of src/App.jsx.

IMPORTANT:
This is a frontend login for app access. For production-level security,
authentication should be implemented with a server-side/auth provider (for
example Supabase Auth) rather than storing the login state only in the browser.
