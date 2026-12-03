# Al Hasana Foundation

Al Hasana Foundation is a non-profit, non-political social-welfare project focused on human service and interest-free support.

## Project

This repository contains the web/PWA application for Al Hasana Foundation.

### Main features

- Qarz-e-Hasana (interest-free loan)
- Education scholarship support
- Donation
- Committee and administration
- Notifications / FCM
- Member and application management
- Responsive PWA interface
- Firebase Authentication and Firestore

## Repository structure

- `index.html` — main application
- `manifest.json` — PWA configuration
- `sw.js` — PWA service worker
- `firebase-messaging-sw.js` — Firebase Cloud Messaging service worker
- Root image/icon files — application assets required by the current PWA
- `docs/` — project documentation and reference files

## Important

The application currently uses root-relative asset paths. Core application files and required image/icon assets therefore remain in the repository root to avoid breaking Firebase Hosting, PWA, or FCM functionality.

## Hosting

Firebase Hosting project: `al-hasana-foundation`
