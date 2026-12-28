/**
 * What `skills/` may contain, and what a reader of the selection gets back.
 *
 * Every value here is a DECLARATION — a decision somebody wrote on purpose —
 * which is why they sit in a leaf of their own with no imports. The classifier
 * and the reporter both read them, and neither may re-derive one.
 *
 * ## Why the prefix is not, on its own, a decision
 *
 * The filter arrived with the first version of the generator (51d722bd5b), in a
 * multi-purpose commit that never mentions it, with no comment beside it and no
 * doc anywhere. At that moment every directory under `skills/` except `shared`
 * began with `nexus-`, and `shared` is collected two blocks later by its own
 * call. So the only thing the prefix has ever actually excluded is `shared` —
 * a directory the generator consumes anyway.
 *
 * A prefix classifies by NAME, which means upstream changes this repository's
 * behaviour by choosing a name, with nobody here deciding anything.
 * The lists below classify by an entry somebody wrote on purpose, and an
 * undeclared name is REPORTED rather than absorbed. Same argument
 * `skills-bundle-drift.yml` makes in its own header about naming a directory
 * instead of a file: a rule that can fall behind its own contents in silence is
 * the rule that eventually does.
 */

/** The prefix a bundled skill directory carries upstream, `EXTRA_SKILL_DIRS` apart. */
export const BUNDLED_SKILL_PREFIX = "nexus-";

/**
 * The `skills/shared/` directory, named once so the declaration below and the
 * generator's own `collectFiles(path.join(skillsRoot, SHARED_DIR))` cannot
 * drift apart into "declared as consumed" and "no longer consumed".
 */
export const SHARED_DIR = "shared";

/**
 * Skills that ship under a name without the prefix, by decision.
 *
 * `plain` is one: people type `/plain`, so the name is its interface and
 * renaming it upstream to fit the prefix would break what it is for.
 */
export const EXTRA_SKILL_DIRS: readonly string[] = ["plain"];

/**
 * Top-level directories under `skills/` that the generator collects by another
 * route than as a skill, each with that route.
 *
 * A name here, in `EXTRA_SKILL_DIRS` or in `PLUGIN_DIRS` is a decision. A name in
 * none of them and without the prefix is a QUESTION, and `selectSkillDirs` asks
 * it on stderr rather than answering it silently.
 */
export const NON_SKILL_DIRS: Readonly<Record<string, string>> = {
  [SHARED_DIR]:
    "collected separately into SHARED_FILES by the generator, and installed alongside " +
    "the skills rather than as one of them"
};

/**
 * Directories under `skills/` that hold a plugin rather than a skill, each with
 * what it is. The generator reads nothing from them, so unlike a name in
 * `NON_SKILL_DIRS` one that is gone upstream is not worth a warning.
 */
export const PLUGIN_DIRS: Readonly<Record<string, string>> = {
  "cue-chat-clean": "an interface plugin with no SKILL.md, so there is no skill in it to install"
};

/** The shape of a `fs.readdirSync(dir, { withFileTypes: true })` entry, narrowed to what is read. */
export interface SkillsRootEntry {
  readonly name: string;
  isDirectory(): boolean;
}

export interface SkillDirSelection {
  /** Directories that will be bundled as skills, sorted. */
  readonly bundled: string[];
  /** Directories present upstream and declared in `NON_SKILL_DIRS`, sorted. */
  readonly consumedElsewhere: string[];
  /** Names declared in `NON_SKILL_DIRS` that are ABSENT upstream, sorted. */
  readonly missingDeclared: string[];
  /** Directories present upstream and declared in `PLUGIN_DIRS`, sorted. */
  readonly plugins: string[];
  /** Directories present upstream, not bundled and not declared — these reach nobody. */
  readonly skipped: string[];
  /** Non-directory entries at the top level of `skills/`, sorted. Never bundled. */
  readonly nonDirectories: string[];
}

/** Where a selection report is written. Injected so a test can read it back. */
export interface SelectionIo {
  log: (message: string) => void;
  warn: (message: string) => void;
}
