// Findet ein Chromium für Playwright: CHROMIUM_PATH, sonst das vorinstallierte unter
// /opt/pw-browsers (Cloud-Umgebung), sonst Playwrights eigenes (undefined).
import fs from 'node:fs';
import path from 'node:path';

export function chromiumPfad() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const basis = '/opt/pw-browsers';
  if (fs.existsSync(path.join(basis, 'chromium'))) return path.join(basis, 'chromium');
  if (fs.existsSync(basis)) {
    for (const d of fs.readdirSync(basis).filter((x) => /^chromium-\d+$/.test(x)).sort().reverse()) {
      for (const unter of ['chrome-linux64/chrome', 'chrome-linux/chrome']) {
        const p = path.join(basis, d, unter);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  return undefined;
}
