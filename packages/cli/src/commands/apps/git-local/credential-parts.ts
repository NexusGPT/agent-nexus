/**
 * The credential shape `nexus apps git-project clone|pull` work from, and the
 * reason every other file in this folder exists.
 *
 * ## Which credential
 *
 * One project's own, and one of two:
 *
 * - to PUSH, from `GET /api/vibe/git-projects/:id/credentials`: a machine user
 *   that is a `write` collaborator on that one repository and nothing else. A
 *   backend may ask for the right to edit every app the project serves.
 * - to READ, from `GET /api/public/v1/vibe/git-projects/:id/copy-access`: a pass
 *   for that one project, good for a few minutes. It asks for a view of every
 *   app the project serves, and opens the backend's read-only address.
 *
 * The org-wide token (`GET /api/vibe/git-credentials`, the platform admin's)
 * pushes to every repository in the tenant and is served to nobody — the route
 * answers 410 Gone — so nothing in this CLI asks for it.
 *
 * ## Why the token never reaches argv, `.git/config` or a credential store
 *
 * The obvious implementation — `git clone https://user:token@host/org/repo.git`
 * — puts the token in the process's argv, where any other user on the machine
 * can read it out of `ps`, and then writes it verbatim into the clone's
 * `.git/config` as the `origin` URL, where it outlives the command.
 *
 * So: write the credential to a throwaway 0600 file, make
 * `credential.helper=store --file=…` the ONLY helper git consults
 * (`credential-helper-args.ts` carries why the reset matters), clone the
 * TOKEN-FREE URL, and delete the file in a `finally`. The token is then absent
 * from argv, from `.git/config`, from every helper the user has configured —
 * the macOS keychain included — and from disk when the command returns.
 */

/** What git signs in with, and the one address it is for. */
export interface VibeGitCredentialParts {
  username: string;
  /** The push token, or the pass. Never in argv, in a message or in a config file. */
  secret: string;
  /** Token-free https address git presents the two above to. */
  url: string;
}

/** The two addresses of a read-only copy: where the code lives, and where it is read. */
export interface GitCopyAddresses {
  /** The repository's own address. The clone keeps it as `origin`. */
  cloneUrl: string;
  /** The backend's read-only address, which git is sent to for one command. */
  copyUrl: string;
}

/** What this caller may do with one git project's code, and with what. */
export type GitProjectAccess =
  | { access: "push"; cloneUrl: string; credential: VibeGitCredentialParts; copy?: undefined }
  | {
      access: "read";
      cloneUrl: string;
      credential: VibeGitCredentialParts;
      copy: GitCopyAddresses;
    };
