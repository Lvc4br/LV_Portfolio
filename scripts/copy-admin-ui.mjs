// The administrative UI is intentionally excluded from public Vercel builds.
// It is served only by the private Nginx service in backend/compose.yaml.
// Keep this build hook as a documented no-op because package.json invokes it.
if (process.env.VERCEL === "1") {
  console.info("Admin UI excluded from public Vercel deployment; use the private Compose host.");
}
