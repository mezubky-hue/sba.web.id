// Data uji tetap (tests/fixtures/content) digabung dengan kode yang sedang diuji.
// Dengan begitu tes perilaku tidak bergantung pada isi yang bebas diubah pemilik.
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export function copyFixture(root, target) {
  rmSync(target, { recursive: true, force: true });
  cpSync(join(root, "tests/fixtures/content"), join(target, "content"), { recursive: true });
  for (const d of ["src", "public"]) cpSync(join(root, d), join(target, d), { recursive: true });
  return target;
}

export const fixtureRoot = (root) => copyFixture(root, mkdtempSync(join(tmpdir(), "qa-fixture-")));
