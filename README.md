# Personal CFO — Modular Production Repo

## Run Unit Tests
```bash
npm test
```

## Included Modules
- `www/index.html` — Complete Leakproof + Fold + INDmoney UI
- `src/parsers/smsParser.mjs` — Per-bank SMS regex templates + in-memory OTP drop
- `src/dedupe/dedupeEngine.mjs` — Composite deduplication & credit-SMS auto-settle
- `src/finance/xirr.mjs` — Newton-Raphson XIRR & cash-flow clash forecaster
- `src/splits/splitEngine.mjs` — Unequal splits & WhatsApp `upi://pay` reminders
- `src/db/schema.sql` — Encrypted SQLite / Room schema
- `android-native/` — Kotlin `SmsReaderPlugin.kt` & `WorkManager` `ReconcileWorker.kt`
- `.github/workflows/release-apk.yml` — Runs `npm test` & builds Android APK on push
