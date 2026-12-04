/**
 * Authored frontmatter for the two namespaces that reach the WHOLE public API:
 * `api`, any path typed by hand, and `v1`, one command per route.
 * `docs-page.frontmatter.ts` spreads this and says why these fields are authored.
 */
export const API_DOOR_FRONTMATTER = {
  api: {
    title: "API Passthrough CLI",
    icon: "terminal",
    description:
      "Call any Nexus Public API v1 endpoint directly from the command line, with authentication, base URL, and response formatting handled for you."
  },
  v1: {
    title: "Public API v1 CLI",
    icon: "braces",
    description:
      "Every Public API v1 route as a command, generated from the API contract — the complete surface, one command per route, mirroring the SDK's client.v1."
  }
} as const;
