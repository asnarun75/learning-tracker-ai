// Fake env vars so unit tests never touch real credentials
process.env.LEARNING_START_DATE = "2026-02-22";
process.env.GOOGLE_SHEET_ID = "fake-sheet-id-for-tests";
process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = "test@test-project.iam.gserviceaccount.com";
process.env.GOOGLE_PRIVATE_KEY =
  "-----BEGIN PRIVATE KEY-----\nfakekey\n-----END PRIVATE KEY-----\n";
process.env.GMAIL_USER = "test@gmail.com";
process.env.GMAIL_APP_PASSWORD = "fake-app-password";
process.env.PORT = "3000";
