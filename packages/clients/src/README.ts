// One file per outside service: photoService.ts (Go /v1/embed), email.ts (Brevo),
// storage.ts (Cloudflare R2), telegram.ts. Each handles its own timeouts and retries.
export {};
