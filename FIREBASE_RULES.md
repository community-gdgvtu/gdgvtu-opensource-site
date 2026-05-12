# Firebase Security Rules for CSoC 2026

This document provides the Firebase Storage security rules for CSoC 2026.
Paste these rules in your Firebase Console to prevent `permission-denied` and `insufficient-resources` errors.

---

## Firebase Storage Rules

Go to: **Firebase Console → Storage → Rules tab**

Paste the following and click **Publish**:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {

    // ── User upload folder ──────────────────────────────────────────────
    // Authenticated users can read/write only their own folder.
    // Files must be under 10 MB and of allowed MIME types.
    match /uploads/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null
                   && request.auth.uid == userId
                   && request.resource.size < 10 * 1024 * 1024
                   && (
                     request.resource.contentType.matches('image/.*') ||
                     request.resource.contentType == 'application/pdf'
                   );
      allow delete: if request.auth != null && request.auth.uid == userId;
    }

    // ── Organization logos ───────────────────────────────────────────────
    // Publicly readable. Only the backend (Firebase Admin) can write.
    match /orgs/{orgId}/{allPaths=**} {
      allow read: if true;
      allow write: if false; // Backend writes via Admin SDK (bypasses rules)
    }

    // ── Project assets ───────────────────────────────────────────────────
    // Publicly readable. Only the backend can write.
    match /projects/{projectId}/{allPaths=**} {
      allow read: if true;
      allow write: if false;
    }

    // ── Deny all other paths by default ─────────────────────────────────
    match /{allOtherPaths=**} {
      allow read, write: if false;
    }

  }
}
```

---

## Firebase Authentication: Authorized Domains

To fix `auth/unauthorized-domain` errors, add your domains at:
**Firebase Console → Authentication → Settings → Authorized domains**

Add both:
1. Your **dev preview** domain (e.g. `xxxxxxxx.replit.dev`)
2. Your **published app** domain (e.g. `your-app.replit.app`)

---

## Firebase Authentication: Enable Google Sign-In

At **Firebase Console → Authentication → Sign-in method**:
1. Click **Google**
2. Toggle to **Enabled**
3. Set your **Project support email**
4. Click **Save**

---

## Notes

- Firebase Admin SDK (used by the Express backend) **bypasses Storage security rules** — it always has full access. Rules only apply to client-side SDK access.
- The backend generates signed upload URLs via `POST /api/files/upload-url`. Clients upload directly to Firebase Storage using these signed URLs — no credentials needed from the client for the upload itself.
- Keep `rules_version = '2'` at the top — it enables wildcard path matching (`{allPaths=**}`).
