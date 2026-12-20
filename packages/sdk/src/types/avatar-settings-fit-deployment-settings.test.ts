import { describe, expect, it } from "vitest";

import type { AvatarSettings } from "./avatars";
import type { UpdateDeploymentBody } from "./deployments";

/**
 * The call `AvatarSettings`' own docblock documents has to compile.
 *
 * `settings` is JSON (`Record<string, JsonValue>`), and an interface-typed
 * value is not assignable to an index-signature type. The assignment below is
 * the arm: declare `AvatarSettings` as an `interface` again and the package
 * typecheck refuses this file.
 */
describe("AvatarSettings fits a deployment's settings", () => {
  it("passes as the avatarSettings group of an update body", () => {
    const avatarSettings: AvatarSettings = {
      enabled: true,
      setup: "voice_relay_runway",
      avatar: { type: "custom", avatarId: "avatar-1" },
      maxCallSeconds: 300,
      maxConcurrentCalls: 1
    };
    const body: UpdateDeploymentBody = { settings: { avatarSettings } };
    expect(body.settings?.avatarSettings).toBe(avatarSettings);
  });
});
