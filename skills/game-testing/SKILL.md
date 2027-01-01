---
name: game-testing
description: Use the gametest Gradle plugin and a real Minecraft client to test player-facing changes, reproduce bugs in game or capture screenshots.
---

# Game testing

## Choose a test

Identify what the player should see or be able to do. Look in the module's `src/gametest/java` for a test that reaches that state. If none does, follow nearby tests to write one when allowed. Otherwise run any relevant existing tests and report the gap.

## Check what the player sees

Check the affected player's screen and the right area. For example, verify delivery of a private message in the recipient's `CHAT`.

Use `screen.waitFor(area, text)` instead of sleeping. It matches substrings, and earlier unmatched chat messages can count. Choose text specific to this action.

Capture visual details with `screen.takeScreenshot` while they're visible.

## Run

Start dependencies such as the database first. Leave them running until the user confirms they're done testing. The plugin starts and stops configured servers.

Check for data changes before running tests. Use isolated test data for destructive operations.

```bash
./gradlew -q gametest --test=UnknownCommand  # one test by filename without .java
./gradlew -q gametest                        # full suite
```

Ask before stopping anything on a busy port. The plugin may have stopped before updating `server.log`.

## Inspect the run

Inspect the current run's screenshots even after a pass. Text checks can miss wrong colors, missing icons and misaligned menus. A visual mismatch still means the change failed verification.

The default output directory is the module's `build/gametest`.

| Path                          | Contents                     |
| ----------------------------- | ---------------------------- |
| `<test>/<player>/*.png`       | Screenshots                  |
| `<test>/<player>/failure.log` | Client log after a failure   |
| `server.log`                  | Output of configured servers |

On failure, start with the player's `failure.png`. If the player couldn't join, check `server.log` first.
