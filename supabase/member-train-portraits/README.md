# Member train portraits

Open Schedule to request one published Monday with `{action:"member-trains",portraitWeek:"YYYY-MM-DD"}` using the existing member session. The normal Home request omits `portraitWeek` and keeps its existing response and read cost.

The verified handler requests a single week from the service-only train store. Its existing gate requires an active member link or eligible leader handoff. The private query projects gifted seats to their recipients, retains canonical day, slot and any departure move, then joins only current NvSP occupants to their archived primary Nova photos by roster key and UID. The caller cannot select a player, file or URL. The signed response has `week` and at most 14 `rows`. Each contains `day`, `slot`, `departureIndex`, `playerKey`, `vipPlayerKey`, `portrait` and `vipPortrait`. Compare positions and both role identities before attaching images.

A missing week returns empty rows. Missing, replaced or unarchived portraits and Storage failures leave initials. The same private bucket signer as alliance chat signs unique copies in one batch for 900 seconds. The response is never cached by HTTP.

## Verify and release

Use Node 24 and local PGlite. Store the current private `nova-bounty` source outside the repository. The build verifies its reviewed SHA-256 before adding the handler. A mismatch requires reviewing the live changes and updating the integration.

```sh
node tests/member-train-portraits-postgres.mjs
node tests/member-train-portraits-edge.mjs "$CURRENT_BUNDLE"
node supabase/member-train-portraits/build.mjs "$CURRENT_BUNDLE" "$NEW_BUNDLE"
node --check "$NEW_BUNDLE"
```

Set `PGLITE_MODULE` to the local module entry point if needed. Both fixtures use synthetic identities and intercept all service calls.

Apply `20261221200231_member_train_portraits.sql` first. Deploy the resulting bundle as `index.ts` for the existing `nova-bounty` function with its current session verifier and gateway settings. Keep the previous bundle private for rollback. If needed, restore it first. This disables optional portrait reads and preserves the original schedule. The additive private helper can remain dormant until a reviewed follow-up migration removes it and the internal branch.
