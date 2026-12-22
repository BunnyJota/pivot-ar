# Pivot

**Open-source collaborative AR for Spanish-speaking classrooms.**

[Español](README.md) · [Deployment guide](docs/GUIA-DESPLIEGUE.md) · [ARCore privacy](docs/PRIVACY-ARCORE.md) · [Contributing](CONTRIBUTING.md)

Pivot lets a teacher anchor an educational 3D object in the physical classroom and lets every student see it in the same place from their own Android phone. It is not single-user AR synchronized only by state: it uses a shared physical anchor through ARCore Cloud Anchors.

It is built for schools in the Dominican Republic and Latin America that already have Android phones, with no special hardware and no classroom pre-scan.

## Honest project status

Pivot is early-stage software (`0.1.0`). It currently includes:

- An Expo / React Native app with Spanish user-facing copy.
- A native Android `pivot-ar` module using ARCore and SceneView.
- A model library, model detail pages with 3D preview, and a single-user AR viewer.
- Google sign-in through Firebase Auth, with a local development session when Firebase is not configured.
- An admin panel for uploading GLB models to Firestore + Storage.
- A two-device Cloud Anchors proof of concept and an ARCore consent flow.
- Product, architecture, data, and privacy documentation in `docs/`.

Not finished yet:

- The two-phone field test and its anchor-resolution metrics.
- The complete shared classroom session.
- A real educational 3D model catalog; current sample content is explicitly marked as sample.
- Complete Community and QR scanning flows.
- iOS AR: currently an `unsupported` stub, not fake parity.
- Firebase rules tested against a real project: drafts live in `firebase/`; read `firebase/README.md` before deploying them.

## Classroom pilot

Pivot has been piloted in six public schools in Santiago de los Caballeros, Dominican Republic, education district 08-04, reaching 300 students and 12 teachers. The lesson used was the eukaryotic cell, suggested by the teachers. Instituto Politécnico La Esperanza may be named publicly; the other schools remain anonymous pending a formal presentation to the Ministry of Education.

Teachers reported a substantial improvement in students identifying the cell in later exams. The exact measurement method still needs to be documented before publishing a percentage as a verified result.

## How it works

1. The teacher chooses a model or module in Library.
2. They add it to Pivot and anchor it to a classroom surface.
3. Pivot publishes the Cloud Anchor to an ephemeral Realtime Database room with a six-digit code.
4. Each student joins with the code and resolves the same anchor from their device.
5. The room lasts for the class; with API-key authorization, the anchor expires within 24 hours.

Firestore stores persistent data —users, models, and modules— while Realtime Database stores what changes during class. See [`docs/DATA-SCHEMA.md`](docs/DATA-SCHEMA.md).

## Requirements

- Node.js 20 or newer recommended, and npm.
- JDK 17 or 21.
- Android SDK and an ARCore-compatible Android phone for real AR testing.
- A Firebase project and an ARCore API key for sign-in, shared catalog, and Cloud Anchors.

Without Firebase, the app starts with a local session and sample catalog. Without a physical ARCore-compatible Android device, Cloud Anchors cannot be validated: an emulator does not replace a real camera and environment mapping.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill in `.env.local` and place your own `google-services.json` in the project root if you use Firebase. Never commit those files.

To build and install the Android development build:

```bash
npx expo prebuild --clean
npm run android
```

Expo Go does not work because Pivot contains a custom native module. See the detailed [deployment guide](docs/GUIA-DESPLIEGUE.md) and [setup notes](docs/SETUP.md).

## Privacy

When hosting or resolving a Cloud Anchor, ARCore sends Google feature points from the environment around the anchor. Pivot does not send camera images, video, or audio, but the in-app disclosure is required before the first host and the project is intended for settings involving minors. Read [`docs/PRIVACY-ARCORE.md`](docs/PRIVACY-ARCORE.md) before using it in a real classroom.

## Roadmap

- [ ] Two-phone field test with published real metrics.
- [ ] Tested Firebase rules and room participants bound to authenticated accounts.
- [ ] First real educational module with clearly licensed 3D models.
- [ ] Complete shared room: lesson steps and teacher dashboard.
- [ ] Teacher/school pilot with verifiable metrics.
- [ ] iOS AR.

## Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md). Contributions must respect the invariants in [`AGENTS.md`](AGENTS.md): Spanish app copy, one AR surface at a time, ephemeral rooms, and no pretending unfinished features exist.

## License

Pivot code is released under the [Apache License 2.0](LICENSE). The Pivot / JotaLab brand is not transferred by the code license. Third-party notices are in [`NOTICE`](NOTICE).
