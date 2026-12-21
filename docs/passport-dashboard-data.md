# Passport dashboard data

The Passport continues to call the session-protected `member-leaderboards` action. Home uses `passport-home`. The archive uses `passport-events`. The leader handoff also supports an expanded home response. No request needs a player key or game ID. The new helpers use the linked account or staff identity resolved inside the existing SQL handler. They have no direct client execution grants.

## Member navigation and privacy

The public sign-in screen contains no member results. A signed-in member can open the following sections directly. The matching fragment survives sign-in.

| Link | Member view |
| --- | --- |
| `#weekly` | One selected week with player names, VS totals and donation totals |
| `#events` | Canyon and Desert Storm sign-ups, confirmed teams and scores, boss damage, other event standings and the Meteorite archive |
| `#trains` | Confirmed rotations, personal rides and alliance history |

Select **Schedule** on the train ticket or **This week’s lineups** in **For you** to check published records. Select **Weekly leaders** to return. Individual Storm rows open their event details. Use the arrow beside alliance announcements to read and filter messages. An empty unfiltered feed takes no space.

The dashboard is for on-screen viewing. It provides no file downloads, data sharing or bulk copy commands. The private views and the timetable are excluded from browser print layouts. Sharing the public train rules sends only the public rules URL. A browser can still capture visible information, so access control and data minimization belong in the server projections.

## Reading the daily brief

**Your contributions** labels the week for the signed-in player. A partial week can change. Curves show three to six consecutive completed weeks ending at the last available full period. Each metric stops at the first gap. The other metric can still have a curve. Weekly leaders have a separate publication date.

Open a personal score to load **Weekly** on demand with that week selected. An unpublished week stays selected and shows no shared results. Choose another week, search by name, sort by either amount, or select **Show my row**. Clear the filters to restore the list.

## Weekly contributions release

Publish the updated client first. It accepts both previous weekly reports and the combined weekly report. Apply `supabase/migrations/20261221103701_passport_weekly_contributions.sql` to the shared Passport project. The migration checks six function revisions and preserves the existing dispatcher access checks. The original evidence stays intact. If revisions differ, stop and review the current definitions.

For recovery, keep the restricted projection. Roll back a display change only to a compatible weekly-only client. If a database change needs correction, issue a forward repair with the same field limits. Disable member score reads during a repair if those limits cannot be guaranteed.

## Original data release order

1. Apply `supabase/migrations/20261220190000_passport_dashboard.sql` to the shared Nova database after Passport event comparisons, Hub lineup publication, train gifts and passenger manifests, the VS opponent and daily totals tables, and Scout profile readings and stat history. It extends two internal functions and adds a private table and trigger for published lineups. It leaves the public action and the member login flow unchanged. If a function guard fails, review the deployed definition before applying a revised patch.
2. Apply `supabase/migrations/20261220190100_passport_dashboard_legend.sql` once the private LW Fields Legend and Scout mail report importer are installed. This update corrects event mail entries that still have no storage or Scout mapping. It adds six Code Boss fields under the NOVA Tracker export context. These paths describe the Hub's import contract. The raw game field names are unknown. Existing edits, unrelated entries and prior references are preserved.
3. Publish the member site. The static site publisher copies the frontend only. It does not install database changes. Neither the private legend nor member records belong in the static bundle.

## Reading the response

Both views include the following additions to `performance` for one active, linked NvSP player.

| Field | Meaning |
| --- | --- |
| `profile` | THP is `power` in millions converted to whole points. Individual power and kills use dated Scout readings when present, with later player record corrections taking precedence. Gift level comes from that player's profile observation. HQ and profession fields prefer shared Passport values. Missing values are null. |
| `weeks` | The linked player’s amounts and partial markers only. Home reads the current week and up to six prior weeks. The expanded view includes older personal totals. |
| `signups` | Current week, mode, day and the viewer's signup flag. An ambiguous identity cannot establish an affirmative signup. Registration preferences stay private. |
| `storms` | Published starters and substitutes by team and time. Home contains the current week. The archive also includes retained publications. Entries without a reliable identity have no personal highlight. |

Server dates use UTC−2. Weeks begin on Monday. A submitted weekly amount takes precedence. Otherwise, shared reports require six recorded days for VS and seven for donations. The signed-in player alone can see a running personal amount from incomplete coverage. Missing amounts remain distinct from zero.

The expanded response adds the following records.

- `meteoriteStandings` preserves all recorded dates, both rounds and both player and alliance boards, with tag associations restricted to the same event. Scores retain their source precision. A listed mail result can cover only the highest-ranked match. It stays separate from the full round standings.
- `reports` contains weekly `contributions` rows with name, VS, donations and a flag identifying the viewer’s own row. Identity matching happens before projection. No daily amounts, ranks, service flags, targets, comparisons or evaluation are included for either metric. Storm and Meteorite reports retain their event-specific fields.
- `trainLog` includes published conductor and VIP assignments after gifts and swaps, plus the viewer's own recorded passenger rides. Scheduled trips that have passed, no-shows and week-end completion assumptions are excluded from this history. Paid trains are separate from the two regular departure slots. `trainRides` supplies the time and passenger count for each completed trip. Other passengers, backups, draft assignments and leadership notes stay private. Never join a manifest to a timetable by the nearest time.

## Boss results

Code Boss is included in the main dashboard migration. The existing authenticated board exposes one exact personal match for codes 39, 64 and 87. `source` identifies a personal mail result or a server ranking from the tool. The server ranking importer retains only NvSP entries. Each entry keeps its original server placement when valid. Duplicate UID matches are skipped. A missing or conflicting rank is left blank. The two sources are independent readings and should never be summed.

Rampage is optional. Its separate Scout installation requires `20261220072500_nova_scout_rampage.sql` and the corresponding authenticated scoreboard writer. The existing Scout supplement `20261220072900_nova_scout_rampage_legend.sql` covers the underlying LW fields, including the distinction between a missing boss ID and an explicit zero. After those prerequisites and the main dashboard migration, apply `supabase/optional/20261220190200_passport_rampage.sql` to enable the Passport projection. The adapter has no upload path and reads only previously stored server 1616 player rankings. It does not publish the leadership dashboard or local reports.

Rampage returns the linked player's recorded position and damage only. An unlisted player has no reading. Observer-only placement, alliance results, reward tiers, device information and other players stay private. Each entry has an observation time in Unix seconds and an opaque series key. Use both to distinguish snapshots. An omitted boss ID is the event board. An explicit zero is Boss #0. Other boss labels use the last six digits and may collide. Keep the series separate even when those labels match. Never reconstruct an overall result from individual bosses.

## Publication history

The Hub holds one current release per Storm. The dashboard seeds its private history from those releases, then retains a new week when published. Re-publishing replaces that mode's saved week. Withdrawing removes that release. The trigger uses the same ordered, filtered team preview as the Hub, capturing a private seat mapping only when exactly one saved event produced the published lineup. Later planner edits cannot change the saved mapping. Earlier overwritten weeks cannot be recovered here. Existing releases lack identity mappings until they are published again.

## Offline verification

With Node 24 and an existing local PGlite installation, run `node tests/passport-events-postgres.mjs`. When the package is installed outside the checkout, set `PGLITE_MODULE` to the local module's file URL. This suite uses synthetic data in an in-memory database and runs the dashboard fixture after the original events checks. It applies each migration twice and verifies account and staff resolution, direct grants, duplicate identities, private drafts, weekly readings, daily finals, zeroes, signup visibility, release replacement and withdrawal, dated standings, passenger privacy and legend preservation. A separate boss fixture checks the base release before introducing the optional schema. It covers invalid ranks, scope collisions, repeated readings, other players, observer fields and denied access.


For the site checks, build with `node scripts/build-pages.js` and run `node tests/member-dashboard-browser.cjs`. Set `PLAYWRIGHT_MODULE` and `CHROME_BIN` when using local installations outside the checkout. The test intercepts page requests and uses synthetic accounts. It covers both themes, navigation, personal highlights, all supported languages, responsive widths, protected links and print restrictions. Run `node --test tests/*.test.js` with those environment variables for model checks and the dedicated event, train and boss browser suites.


Run `node tests/login-browser.cjs` and `node tests/passport-redesign-browser.cjs` against the built site to check sign-in, shortcuts, player stats, keyboard navigation, weekly totals and motion. The browser fixtures intercept requests locally. Set `LOGIN_PREVIEW` or `QA_PREVIEW` to a directory outside the published site to save sample screens.

Run `node tests/weekly-contributions-postgres.mjs` with PGlite and `node tests/passport-briefing-browser.cjs` against the built site for the partial-week, privacy and navigation checks.
