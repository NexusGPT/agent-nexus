import { exec } from "node:child_process";

/**
 * Hand a URL to whatever browser the host platform opens it with.
 *
 * Its own file rather than a private helper of the login command: a NEW PLATFORM
 * is a different reason to change from anything about logging in, and nothing
 * here knows about API keys, prompts or config. It sits beside `host-args.ts`
 * and `stdio.ts` for that reason — a platform utility, not a command.
 *
 * Fire and forget, deliberately: nothing downstream waits on a browser, and a
 * login must not fail because a desktop session has no opener. `windowsHide`
 * keeps `start` from flashing a console window on Windows.
 */
export function openUrl(url: string): void {
  exec(openCommand(process.platform, url), { windowsHide: true });
}

/**
 * The shell command that opens `url` on `platform`.
 *
 * `JSON.stringify` rather than hand-written quotes: the URL reaches a SHELL, so
 * it is quoted before it is interpolated. The empty `""` on Windows is `start`'s
 * title argument, which it consumes positionally — without it `start` reads the
 * quoted URL as the window title and opens nothing.
 */
function openCommand(platform: NodeJS.Platform, url: string): string {
  const quoted = JSON.stringify(url);
  if (platform === "darwin") return `open ${quoted}`;
  if (platform === "win32") return `start "" ${quoted}`;
  return `xdg-open ${quoted}`;
}
