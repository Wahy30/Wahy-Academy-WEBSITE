# Security Action Items (Manual Steps Required)

Because `.env` and hardcoded Cloudinary credentials were previously committed to Git history, removing them from the working tree is **not** sufficient. Complete the following steps manually:

1. **Rotate Cloudinary API Secret**:
   - Log in to the Cloudinary Console -> Settings -> Access Keys.
   - Regenerate / rotate the API Secret (and revoke the old key if possible).
   - Never expose `CLOUDINARY_API_KEY` or `CLOUDINARY_API_SECRET` with a `VITE_` prefix.

2. **Set Environment Variables in Vercel**:
   - In your Vercel Project Settings -> Environment Variables, configure:
     - Public (`VITE_*`): `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID`, `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`
     - Server-only (no `VITE_` prefix): `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `FIREBASE_SERVICE_ACCOUNT_PROJECT_ID`, `FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL`, `FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY`

3. **Restrict Firebase Web API Key**:
   - In Google Cloud Console -> APIs & Services -> Credentials, restrict the Firebase browser API key by **HTTP referrers** (allow `https://www.wahyacademy.online/*`, `https://wahyacademy.online/*`, and your local/preview domains).

4. **Audit Firestore Security Rules**:
   - Ensure write operations on `admins`, `users`, `courses`, `teachers`, `settings`, etc. require proper authentication and role checks (`admin`, `super_admin`, `teacher`).
   - Also review `src/firebase/auth.service.ts` where missing role documents currently default to `admin` (see TODO comment in that file).
