import { color } from "../../../output";

function printCapped(paths: readonly string[], paint: (text: string) => string): void {
  for (const p of paths.slice(0, 10)) console.log(paint(`      ${p}`));
  if (paths.length > 10) console.log(paint(`      … and ${paths.length - 10} more`));
}

const files = (count: number): string => `${count} file${count === 1 ? "" : "s"}`;

export function printPlannedRemovals(paths: readonly string[]): void {
  if (paths.length === 0) return;
  console.log(color.yellow(`  ${files(paths.length)} no longer shipped, to be removed:`));
  printCapped(paths, color.yellow);
  console.log();
}

export function printRemovedPaths(paths: readonly string[]): void {
  if (paths.length === 0) return;
  console.log(color.dim(`  ${files(paths.length)} no longer shipped, removed`));
}

export function printKeptDroppedPaths(paths: readonly string[]): void {
  if (paths.length === 0) return;
  console.log(
    color.yellow(
      `  ${files(paths.length)} no longer shipped, left in place — edited since, or a hook your ` +
        `settings.json may still run. Re-run with --force, and without --no-settings, to remove them:`
    )
  );
  printCapped(paths, color.yellow);
}
