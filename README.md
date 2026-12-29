# Ops Monitor

A tracker for reports, meetings and daily rig needs. It has a simple list layout and a table layout, light and dark modes, and a glass surface. It installs on a phone or computer and opens offline.

## Put it online with GitHub Pages

1. Upload every file in this folder to the top level of a repository, not inside another folder.
2. Open **Settings**, then **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then the `main` branch and `/ (root)`. Save.
4. Wait a minute or two, then open the address that GitHub shows.

To install it, open that address and choose **Add to Home Screen** (iPhone, Safari) or **Install app** (Android and desktop Chrome or Edge).

## Where the records are kept

Records stay in the browser on the device you use. They are not in this repository, and they do not sync between devices.

- To move or protect them, open **Tools**, then **Back up all records**, and use **Restore from a backup** on the other device. Restoring replaces what is there.
- Clearing the browser's site data erases them, so back up regularly.
- Do not upload a backup file to a public repository.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The app |
| `storage.js` | Saves records in the browser, and handles backups |
| `sw.js` | Offline support. Raise the number in `CACHE` after changing a file |
| `manifest.webmanifest`, `*.png` | App name and icons |
| `fonts.css` | Barlow fonts, used under the SIL Open Font License in `FONT-LICENSE.txt` |
| `.nojekyll` | Tells GitHub to serve the files as they are |
