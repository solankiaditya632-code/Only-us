# Only Us — Expo + Supabase starter

A private two-person couples app foundation with independent accounts, shared memories, letters, activity feed, voluntary safety check-ins, consent-based foreground location sharing, and explicit camera capture.

## Important status

This is a runnable application starter, not a deployed production service. You must connect Supabase, run the SQL, configure storage, test with two separate accounts, and configure push notifications and app signing before release. No APK/IPA is included.

## 1. Install

```bash
npm install
cp .env.example .env
```

Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env`.

## 2. Supabase setup

1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Create a private Storage bucket named `shared-photos`.
4. Configure the storage policies in `supabase/storage-policies.sql`.
5. Enable email authentication.
6. Create two separate accounts.
7. Use the SQL editor or a secure invite flow to create a couple and add both user IDs to `couple_members`.

Never put a service-role key in the mobile app.

## 3. Run

```bash
npx expo start
```

Scan the QR code with Expo Go or run an emulator. Camera/location functionality requires a supported device build and permission grant.

## 4. Connect two accounts

After both users sign up, create one couple row and two membership rows. The SQL schema contains the helper function and tables. For a real launch, implement a one-time invite code flow using a server-side Edge Function; do not let clients self-assign arbitrary couple IDs.

## 5. Build Android/iOS

Install and configure EAS CLI, then:

```bash
npx eas-cli login
npx eas-cli build:configure
npx eas-cli build --platform android --profile preview
npx eas-cli build --platform ios --profile production
```

Add an `eas.json` and Apple/Google credentials before production builds. Android APK is suitable for direct testing; Play Store uses AAB. iOS distribution requires Apple's supported signing and TestFlight/App Store process.

## 6. Feature limitations to finish before release

- Push delivery: add Expo push-token registration and a server-side Edge Function. Never send push requests using privileged secrets from the app.
- Daily photo reset: implement a server-side date boundary and archive policy agreed by both users.
- Couple invite: implement short-lived, single-use invite tokens server-side.
- Admin role: assign server-side; do not trust a role selected by the client.
- Location: this starter shares foreground location only. Background sharing requires additional platform permissions, visible indicators, and review.
- Alcohol safety: this is a self-reported check-in, not an alcohol test or BAC measurement.
- Watch Together: Instagram links open externally; third-party apps cannot guarantee synchronized playback of arbitrary Reels.

## Privacy

Both people should be told which in-app actions are recorded in the shared activity feed. Location and camera use must be initiated by the person using the device. Provide clear stop, delete, and account-disconnection controls.
