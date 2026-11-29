// Every run creates uniquely named data so the suite is idempotent against the
// shared development database: no cleanup and no destructive resets.
const runId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const uniqueData = {
  captureTitle: `Casa E2E ${runId}`,
  captureOwner: 'María E2E',
  captureOwnerPhone: '0414-9876543',
  captureAddress: 'Calle E2E, casa 4',
  partnerFirstName: 'Socio',
  partnerLastName: `E2E ${runId}`,
  partnerEmail: `e2e-socio-${runId}@example.com`,
  partnerPhone: '0414-5550101',
  // Policy compliant and free of identity fragments (name/email).
  partnerPassword: 'Cacao#2026Libre',
  // A unique unknown address keeps the wrong-password test clear of the
  // per-account login lockout.
  unknownEmail: `nadie-${runId}@example.com`,
} as const
