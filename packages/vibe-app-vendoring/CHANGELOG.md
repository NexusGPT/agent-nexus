# @nexus/vibe-app-vendoring

## 0.2.3
### Patch Changes

- 66602c0: The internal types dependency is now named by its published name, `@nexusgpt/types`, in source comments and build configuration. No API change.

## 0.2.2
### Patch Changes

- 7d9f65a: Build and test tooling now comes from the published `@nexusgpt/config` and `@nexusgpt/types-testing` packages instead of the in-repo workspace copies. No change to what this package ships.

## 0.2.1
### Patch Changes

- a136eb4: The published manifest declares `@nexus/config` as a devDependency, because the `build` script now runs that package's `assert-declarations` bin. Nothing a consumer installs or imports changes.

## 0.2.0
### Minor Changes

- aab97f2: First release of the app-vendoring rewrites to GitHub Packages, as `@nexusgpt/vibe-app-vendoring`
  
  - Ships built JavaScript (CommonJS and ESM) and declarations, never `.ts` source, from `dist/`.
  - One entry, `.`: rewrite a manifest dependency and its lockfile entry to a vendored tarball,
    vendor that tarball into a Dockerfile, and name the vendored tarball's path.
  - No runtime dependencies. It imports `node:crypto`, so it runs on Node and not in a browser.
