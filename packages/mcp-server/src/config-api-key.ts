/**
 * THE API KEY — the one credential this bridge sends, and where it comes from.
 *
 * Its own file because its precedence is two levels and shares none of its terms
 * with the host's or the organization's: no flag, no region, no URL map. A
 * change here is a change to how the key is found and to nothing else.
 */
import { loadConfig } from "./config-store";

/**
 * Resolve the API key.
 * Priority: NEXUS_API_KEY env → config file → throw with helpful message
 */
export function resolveApiKey(): string {
  if (process.env.NEXUS_API_KEY) return process.env.NEXUS_API_KEY;

  const config = loadConfig();
  if (config.apiKey) return config.apiKey;

  throw new Error(
    "No API key found. Set NEXUS_API_KEY, run `nexus auth login` and use `nexus mcp serve`, " +
      "or run: nexus-mcp login"
  );
}
