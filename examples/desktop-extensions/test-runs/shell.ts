import {
  createLocalBashOperations,
  createLocalPowerShellOperations,
  type BashOperations,
} from "@earendil-works/pi-coding-agent";

const windows = process.platform === "win32";

/** Quote one literal argument for the shell that {@link createSuiteOperations} runs. */
export function shellQuote(value: string): string {
  // PowerShell escapes a single quote by doubling it; POSIX shells close the quote.
  return windows ? `'${value.replaceAll("'", "''")}'` : `'${value.replaceAll("'", "'\\''")}'`;
}

/**
 * Run suite commands through the same shell pi itself uses on this platform.
 * Windows has no POSIX shell on PATH, so the bash operations would land in a
 * shell without node or the Windows fixture path.
 */
export function createSuiteOperations(): BashOperations {
  return windows ? createLocalPowerShellOperations() : createLocalBashOperations();
}
