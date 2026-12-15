# Photo X

Responsive photo and video gallery powered by Firebase Authentication, Cloud Firestore and Firebase Storage.

## Features
- Email/password sign-up and sign-in
- Google sign-in and password reset
- Private per-user media gallery
- Upload photos and videos to Firebase Storage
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