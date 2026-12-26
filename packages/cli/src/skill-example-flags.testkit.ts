import type { Command } from "commander";

import { indexCommandTree } from "./command-tree-index";
import {
  getAgentFiles,
  getClaudeMd,
  getHookFiles,
  getSharedFiles,
  getSkills
} from "./skills-content.generated";

/** One file of the bundle, under the path the installer shows a reader. */
export interface SkillText {
  readonly file: string;
  readonly text: string;
}

/** One command written with at least one flag, somewhere in the bundled skills. */
export interface FlaggedExample {
  readonly file: string;
  /** The command's own name in the tree, never the alias an example spells it by. */
  readonly command: string;
  readonly flags: readonly string[];
  /** The flags the command does not take. */
  readonly unknown: readonly string[];
}

interface KnownCommand {
  readonly path: string;
  readonly flags: ReadonlySet<string>;
}

/** Commander adds these to every command and lists them in none. */
const FLAGS_OF_EVERY_COMMAND = ["--help", "--version"];

const longFlagsOf = (command: Command): string[] =>
  command.options.flatMap(({ long }) => (long ? [long] : []));

/** Every spelling of a command, aliases at any depth included, with the flags it takes. */
export function knownCommands(program: Command): ReadonlyMap<string, KnownCommand> {
  const known = new Map<string, KnownCommand>();
  for (const [path, command] of indexCommandTree(program)) {
    const flags = new Set(FLAGS_OF_EVERY_COMMAND);
    let spellings = [""];
    const chain: Command[] = [];
    for (let at: Command | null = command; at !== null; at = at.parent) chain.unshift(at);
    for (const step of chain) {
      for (const flag of longFlagsOf(step)) flags.add(flag);
      if (step === program) continue;
      const names = [step.name(), ...step.aliases()];
      spellings = spellings.flatMap((prefix) => names.map((name) => `${prefix} ${name}`.trim()));
    }
    for (const spelling of spellings) known.set(spelling, { path, flags });
  }
  return known;
}

/** `nexus` and up to five lower-case words: the command, then perhaps an argument. */
const INVOCATION = /(?<![\w./-])nexus ([a-z][a-z0-9-]*(?: [a-z][a-z0-9-]*){0,4})/g;

/** Where an example stops: a closing backtick, the next command, a comment, the next sentence. */
const END_OF_EXAMPLE = /[`|;)]|&&| → | #|\. /;

const QUOTED = /"[^"]*"|'[^']*'/g;
const LONG_FLAG = /(?:^|[\s[(/])(--[a-z][a-z0-9-]*)/g;

/** The longest spelling of a known command that the words start with. */
function commandIn(
  words: readonly string[],
  known: ReadonlyMap<string, KnownCommand>
): { command: KnownCommand; spelling: string } | null {
  for (let count = words.length; count > 0; count -= 1) {
    const spelling = words.slice(0, count).join(" ");
    const command = known.get(spelling);
    if (command !== undefined) return { command, spelling };
  }
  return null;
}

/**
 * Every command the text writes with a flag, and which of the flags the command refuses.
 *
 * It reads prose as well as shell blocks, because a skill teaches a command in both. It judges
 * flag NAMES only: a value, an argument and a command that does not exist are outside it, and so
 * is a shorthand that leaves `nexus` out, whose namespace only its sentence knows.
 */
export function flaggedExamplesIn(
  { file, text }: SkillText,
  known: ReadonlyMap<string, KnownCommand>
): FlaggedExample[] {
  const lines = text.replace(/\\\n\s*/g, " ").split("\n");
  return lines.flatMap((line) =>
    [...line.matchAll(INVOCATION)].flatMap((match): FlaggedExample[] => {
      const found = commandIn(match[1].split(" "), known);
      if (found === null) return [];

      const after = line.slice(match.index + `nexus ${found.spelling}`.length);
      const [args] = after.replace(QUOTED, "Q").split(END_OF_EXAMPLE);
      const flags = [...args.matchAll(LONG_FLAG)].map(([, flag]) => flag);
      if (flags.length === 0) return [];

      const { path: command, flags: taken } = found.command;
      return [{ file, command, flags, unknown: flags.filter((flag) => !taken.has(flag)) }];
    })
  );
}

/** Every text file the CLI installs on a user's machine. */
export function bundledSkillTexts(): SkillText[] {
  const files = [
    ...Object.entries(getSkills()).flatMap(([slug, skill]) =>
      skill.files.map((file) => ({ ...file, path: `${slug}/${file.path}` }))
    ),
    ...getSharedFiles().map((file) => ({ ...file, path: `shared/${file.path}` })),
    ...getAgentFiles().map((file) => ({ ...file, path: `agents/${file.path}` })),
    ...getHookFiles().map((file) => ({ ...file, path: `hooks/${file.path}` })),
    { path: "CLAUDE.md", content: getClaudeMd(), encoding: undefined }
  ];
  return files
    .filter(({ encoding }) => encoding === undefined)
    .map(({ path, content }) => ({ file: path, text: content }));
}
