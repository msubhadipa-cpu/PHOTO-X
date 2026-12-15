# Photo X Super Admin setup

Approved Super Admin email: `lov96275@gmail.com`

## One-time deployment
1. Install Node.js 20+ and Firebase CLI.
2. In a terminal, run:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use photo-x-153ae
   cd functions
   npm install
   cd ..
   firebase deploy --only functions
   ```
3. In Firebase Authentication, create/sign in to the account `lov96275@gmail.com` and verify that email address.
4. Open Photo X, sign in with that verified account, then click **Activate Super Admin Access** in the Admin panel.
5. Sign out and sign in again. The custom admin claim is refreshed and the user list should load.

## Security
- The bootstrap callable only grants the admin claim to the exact approved, verified email.
- User listing and account disable/enable are server-side callable functions and require the admin custom claim.
- The Super Admin account cannot be disabled through the dashboard.
- Never put service-account keys in this public repository.

## Current dashboard scope
The Admin panel lists Firebase Authentication users and allows disabling/enabling non-admin accounts. Media moderation, deletion and analytics are not included in this first secure admin release.
