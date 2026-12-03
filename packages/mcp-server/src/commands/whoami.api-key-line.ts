import { type NexusMcpConfig } from "../config";

/**
 * WHAT `whoami` PRINTS ABOUT THE API KEY — resolved ONCE, in one place.
 *
 * Both the `API Key:` line and the `Org:` line's fallback are decided by the
 * same credential, so they are returned together rather than resolved twice.
 */
export interface ApiKeyLine {
  /** Masked key, or `(none)`. */
  readonly display: string;
  /** Which selector supplied it; empty when there is no key to attribute. */
  readonly source: string;
  /** What the organization line prints when nothing selected an organization. */
  readonly orgFallbackLabel: string;
}

/**
 * Resolve the API key once, and everything printed about it.
 *
 * 🚨 THE PRECEDENCE IS WRITTEN HERE AND NOWHERE ELSE. It used to be written
 * twice inside `whoamiCommand` — once to choose what to mask, once again to
 * decide the organization fallback — and two copies of a precedence are two
 * answers that agree until one of them is edited. That is the defect that
 * command's own comments describe twice: a value derived independently of the
 * thing it labels is how a status surface reports one tenant while the bridge
 * talks to another.
 *
 * `resolveApiKey` in `../config` is the resolver every CALLER uses, and it is
 * deliberately not reused here: it THROWS when no key is configured, where this
 * surface has to print `(none)` and carry on.
 */
export function resolveApiKeyLine(config: NexusMcpConfig): ApiKeyLine {
  // 🔴 EMPTINESS, NOT NULLISHNESS — and the two copies this replaces disagreed
  // on exactly that. `NEXUS_API_KEY=""` is a variable that is set and holds no
  // key: the displayed line tested it for truthiness, read it as absent and
  // fell through to the config file, while the organization fallback read it
  // with `??`, which keeps `""` — so it classified a key nobody has as
  // org-scoped. An empty environment variable is not a credential, so both
  // answers now come off one branch.
  const fromEnv = process.env.NEXUS_API_KEY;
  const envSupplied = fromEnv !== undefined && fromEnv !== "";
  const apiKey = envSupplied ? fromEnv : config.apiKey;
  const present = apiKey !== undefined && apiKey !== "";

  // An org-unbound key (`nxs_p_` personal, `nxs_o_` platform-operator) carries
  // no organization at all, so with none selected the SERVER decides the
  // tenant. An org-scoped key answers from its own. Saying "the key's own
  // organization decides" for both hides the wrong-tenant case this label
  // exists to surface.
  const keyIsCrossOrg = present && /^nxs_[po]_/.test(apiKey);

  return {
    display: present ? mask(apiKey) : "(none)",
    source: present ? (envSupplied ? "NEXUS_API_KEY env" : "config file") : "",
    orgFallbackLabel: keyIsCrossOrg
      ? "(NONE SELECTED — this key is org-unbound, so the server picks the tenant)"
      : "(none — the key's own organization decides)"
  };
}

/** First four and last four characters, so a key is recognisable but not usable. */
function mask(key: string): string {
  if (key.length <= 8) return "****";
  return key.slice(0, 4) + "..." + key.slice(-4);
}
