// Runs once when the server starts (not during the build): a production server with
// missing keys stops here instead of falling back to the local stand-ins.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { checkProductionEnv } = await import("@rokpet/core/shared/env");
  checkProductionEnv("web");
}
