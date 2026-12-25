import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";

const verifier = fileURLToPath(new URL("./verify-linux-release.sh", import.meta.url));
// Windows has no POSIX path for the script: bash there is WSL or Git Bash, and
// neither can open a `D:\...` path. Feeding the same script on stdin keeps the
// script under test identical on every platform.
const source = readFileSync(verifier);
const windows = process.platform === "win32";
const env = { ...process.env, HOME: "/home/runner" };
const base = { encoding: "utf8", env };

function normalize(version) {
  const args = ["--normalize-debian-version", version];
  return windows
    ? execFileSync("bash", ["-s", "--", ...args], { ...base, input: source }).trimEnd()
    : execFileSync("bash", [verifier, ...args], base).trimEnd();
}

test("normalizes Debian prerelease versions without expanding HOME", () => {
  assert.equal(normalize("0.1.0-beta.33"), "0.1.0~beta.33");
});

test("leaves stable Debian versions unchanged", () => {
  assert.equal(normalize("1.2.3"), "1.2.3");
});
