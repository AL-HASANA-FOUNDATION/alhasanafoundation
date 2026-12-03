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
- `assets/images/` — application images and payment assets
- `assets/icons/` — PWA icons
- `docs/` — project documentation and reference files

## Important

Core application files remain in the repository root because the current Firebase Hosting, PWA, and FCM setup depends on these paths. Application images and PWA icons are organized under the `assets/` directory.

## Hosting

Firebase Hosting project: `al-hasana-foundation`
