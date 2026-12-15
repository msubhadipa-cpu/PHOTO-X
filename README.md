# Photo X

Responsive photo and video gallery powered by Firebase Authentication, Cloud Firestore and private Supabase Storage.

## Features
- Email/password sign-up and sign-in
- Google sign-in and password reset
- Private per-user media gallery
- Upload photos and videos to private Supabase Storage using Firebase Auth JWTs
- Store media metadata in Cloud Firestore
- Responsive mobile-friendly interface

## Firebase setup
1. Enable Email/Password and Google providers in Firebase Authentication.
2. Add the GitHub Pages hostname to Authentication → Settings → Authorized domains.
3. Create Firestore and publish `firestore.rules`.
4. Publish `storage.rules` in Firebase Storage → Rules.
5. Confirm the Firebase web config in `index.html`.

Never add service-account keys or private admin credentials to this public repository.

## Deploy
The workflow in `.github/workflows/deploy.yml` deploys the root directory to GitHub Pages on every push to `main`. In Repository Settings → Pages, choose **GitHub Actions** as the deployment source if GitHub asks for it.

## Automatic Firebase backend deployment from GitHub

The workflow `.github/workflows/deploy-firebase.yml` deploys Cloud Functions and Firebase Security Rules when backend files change.

One-time GitHub setup:
1. In Google Cloud / Firebase, create a deployment service account for project `photo-x-153ae` and grant the Firebase deployment permissions it needs.
2. Create a JSON key for that service account.
3. In GitHub, open **Settings → Secrets and variables → Actions → New repository secret**.
4. Name the secret exactly `FIREBASE_SERVICE_ACCOUNT_PHOTO_X_153AE` and paste the JSON key as its value. Never commit this key to the repository or share it in chat.
5. Ensure the Firebase project has the billing plan required for Cloud Functions deployment.

After that, pushing changes to `functions/`, `firebase.json`, `firestore.rules`, or `storage.rules` triggers backend deployment. You can also run it manually from **Actions → Deploy Photo X Firebase Backend → Run workflow**.

GitHub Pages and Firebase backend are separate deployments: a successful Pages run does not mean Cloud Functions have been deployed.


## Photo X free upload setup (Firebase Auth + Supabase Storage)

Photo uploads do **not** require Firebase Cloud Functions or the Firebase Blaze plan. The web app passes the signed-in Firebase ID token to Supabase Storage. Supabase must trust the Firebase project and enforce per-user Storage policies.

### 1. Enable Firebase as a Supabase third-party auth provider

In Supabase Dashboard, open **Authentication → Third-Party Auth → Add provider → Firebase** and enter Firebase project ID:

`photo-x-153ae`

Save the integration. Official guide: https://supabase.com/docs/guides/auth/third-party/firebase-auth

### 2. Apply private Storage policies

Open Supabase **SQL Editor** and run the complete contents of `supabase-storage-policies.sql`.

These policies:
- keep bucket `photo-x-media` private;
- accept only Firebase ID tokens issued for project `photo-x-153ae`;
- allow each user to read, upload, update, and delete only inside their own Firebase UID folder.

### 3. Confirm bucket settings

In Storage → Buckets, confirm the bucket name is exactly `photo-x-media`, keep it **private**, and retain the 50 MB file limit. Allowed MIME types should include `image/*` and `video/*`.

### 4. Test

Sign out of Photo X, sign in again, upload one small JPG, then refresh the gallery. If it fails, the app now displays the HTTP status and a targeted hint.

### Note about Firebase Functions

The optional Firebase Functions in `functions/` still support the Admin Console (user listing, account disable, and initial Super Admin claim). Deploying those functions requires the Firebase Blaze plan. They are no longer required for normal photo/video uploads. Do not enable billing just to test uploads.
