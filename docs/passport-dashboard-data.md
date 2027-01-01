# Passport dashboard data

The Passport continues to call the session-protected `member-leaderboards` action. Home uses `passport-home`. The archive uses `passport-events`. The leader handoff also supports an expanded home response. No request needs a player key or game ID. The helpers use the linked account or verified personal leadership identity resolved inside the existing SQL handler. They have no direct client execution grants.

## My eligibility

At the top of **Daily brief**, expand **My eligibility**. Warnings and restrictions have separate counts. **Train rules** opens the four-week policy and **Event rules** opens the Storm cancellation rules.

A single isolated train violation produces a warning for four weeks. Award qualifications still apply. Two violations in one week or violations in two consecutive weeks suspend all Awards Trains for seven days. Three or more in one week or violations in three of four weeks mean 14 days. Four consecutive weeks mean 21 days and leadership review. Only the highest applicable tier applies in a week with a new violation. Suspensions start the following Monday and overlap without stacking. A suspension sends you to the back of the regular queue at most once that week. Confirmed bookings stand. See [Train rules](alliance-rules.md) for the daily VS strategies, weekly donations, exemptions and examples.

Storm penalties never affect trains. A late cancellation after line-up when no substitute can be found starts a 60-day warning. Repeating it in that period or failing to attend without notice means 14 days out of the affected event type only.

Choose **Request a review** beside an entry, add an optional message and select **Send request**. Use **Refresh** to check the response. Successful reviews remove the violation and trigger recalculation. Lifted and expired decisions leave the list.

The private read uses `member-eligibility-list` with the signed-in session. Only the decision ID, version and optional message accompany `member-eligibility-review`. The server resolves the player and checks ownership. The member sees only verified incident details associated with their own decisions, including the date, relevant strategy, score, threshold and difference where available. Internal notes and unrelated scores are excluded. Nothing is stored in the browser between visits. If submission is uncertain, refresh before submitting again. The client never automatically retries a write.

Build the Pages output with `node scripts/build-pages.js`. Run `node --test tests/member-eligibility.test.js` and `node tests/member-eligibility-browser.cjs` with a local Playwright browser. The browser fixture intercepts all requests and checks the member flow in both themes on desktop and phone.

## Member navigation and privacy

The public sign-in screen contains no member results. A signed-in member can open the following sections directly. The matching fragment survives sign-in.

| Link | Member view |
| --- | --- |
| `#announcements` | Published notices by topic and alliance messages with pins, labels and search |
| `#journey` | Personal bests, squad growth, event records, saved seasons and train roles |
| `#alliance` | Recorded weekly totals, complete duel days, collective squad change and Storm results |
| `#weekly` | One selected week with player names, VS totals and donation totals |
| `#events` | Canyon and Desert Storm battle requests, published lineups and scores, boss damage, other event standings and the Meteorite archive |
| `#trains` | Confirmed rotations, personal rides and alliance history |

The train card stays in place when a notice arrives. Scroll inside **Announcements** with a swipe, wheel or the up and down arrow keys. The list combines active notices in editorial order with text messages from the first 25 alliance posts, pinned messages first. The count shows how many previews are available. Select a bubble to read that post. Return Home to resume scrolling, or select the heading to browse the archive. The navigation dot indicates available content. Audience, expiry and permissions apply to previews and full messages. The archive is read-only. Open **Shared notices** to browse notices by topic. The conversation groups alliance posts by server day (UTC−2), including when a search hides the first post of a day. Use **Pinned** or choose a label, then search the loaded messages, names and labels. Load older messages to extend the search. Select **Read more** to expand long posts. The copy icon beside the time copies only the original text.

In **Events → Meteorite Iron War**, **Round 1** and **Round 2** show standings across alliances for each round. **Listed players** uses the NvSP match report. For example, **#18 in NvSP** means 18th among the NvSP players listed in that report. The smaller **NvSP** line shows the alliance’s own placement and total. Search and sorting preserve those ranks. **Your result isn’t listed** means the available records lack your personal result. You may still have played.

Switch between **Canyon Storm** and **Desert Storm** and check the date beside **Battle requests**. **Requested** means Nova recorded the request. Until the event is marked complete, you can see only your own request.

**Lineup pending** means the lineup for that date has yet to be published. **Enlisted** shows your team and role when a published lineup identifies you as a starter or substitute. **Not Enlisted** means the published lineup has no place for you. If the match is uncertain, Nova shows an unavailable status. **Request to battle** points to the in-game action before a request is recorded. Open **View full lineup** to check the roster. A lineup from another date has its own dated link.

Open **Train schedule** from the next departure on Home or **Weekly trains** from Trains. The [weekly grid](train-schedule.md) uses the same verified schedule as the ticket and rules. It requests current portrait copies for the displayed week on demand. Missing photos leave initials, and empty assignments have their own label. Switching weeks checks the published crew again before showing any signed image. **This week’s lineups** opens the published Storm teams. The daily VS heading reveals a short planning prompt. Check the live event screen for timing. The prompts use the [Alliance Duel guide](https://www.lastwartutorial.com/duel-vs/) and [Arms Race guide](https://www.lastwartutorial.com/arms-race/). Expanding **Favourites** lets members change two local shortcuts.

The dashboard is for on-screen viewing. It provides no file downloads, data sharing or bulk copy commands. The private views and the timetable are excluded from browser print layouts. Sharing the public train rules sends only the public rules URL. A browser can still capture visible information, so access control and data minimization belong in the server projections.

## Reading the daily brief

**Your week in NvSP** opens on the current server week, even before the first result. The date arrows step through calendar weeks and keep the selected metric. The trend covers up to six completed weeks. Select a date for the exact scores and sample size. Missing weeks break the line. Two readings span the available width. Single and isolated readings use bars. A missing or partial amount for one metric leaves the other intact. A submitted weekly amount takes precedence over a reconstruction from all six VS days or seven donation days. The median and combined total require three recorded weekly results for that metric. The in-progress week stays out of the completed trend and median.

**Daily VS** is a private detail on confirmed Hold weeks. A diamond marks that day's saved maximum. Select a day for the precise amount. No maximum is inferred from an absent setting, another week or a Win plan. The signed-in account must resolve to a unique current player and UID. For a leadership handoff, the server requires an active authorized identity mapped to that same current player. Manual and roster credentials require a single active, matching membership as well. Unlinked, conflicting and revoked identities receive no private progress. The shared table has no daily breakdown. **View week** opens **Weekly** with the week and sort metric selected. Search, sort or choose **Show my row** to inspect the published amounts. Choose **View my chart** to return to the selected date and metric. The [Weekly guide](weekly-results.md) explains the two totals, missing amounts and the list controls. If the score request fails, **Retry** reloads the scores independently of the train schedule.

**My journey** links personal records to their original event, date or train role. Saved seasons use their own roster date and up to four numeric score fields. Storm assignments describe published seats, not attendance. **Alliance** shows duel days won only with six paired daily finals. It groups Storm outcomes by team only when the record identifies that team. Same-HQ medians require at least five members. Collective growth compares the same five or more players with matching first-squad types on either side of the 30-day cutoff.

## Weekly results page

Weekly uses the existing authenticated report. Personal totals can appear before the shared row is complete. The shared list keeps its own missing values. A fresh visit follows the current server week. A selected historical week stays selected on return. Once a visible Weekly tab returns after 90 seconds, it rechecks the report. The existing clock also detects a new server date. A failed refresh retains the previous result only for the same authorized session and server day.

Use the offline browser suite in `tests/member-weeks-browser.test.js` with `PLAYWRIGHT_MODULE` and `CHROME_BIN`. Set `WEEKLY_SITE=dist` after building Pages to check the release files. To roll back this display, republish the preceding compatible Pages build. The database and grants are unchanged.

## Faster weekly reads

Home builds event reminders for the signed-in player over the current and two preceding server days. It still ranks an eligible event before selecting that player's result. An expanded request, including one from a leadership handoff, computes the archive once and reuses it for reminders. A normal home request with event reminders disabled skips the event archive entirely. Each request resolves the viewer again. No scheduled refresh, shared cache or additional browser call is required.

The three weekly queries use the existing unique publication key instead of sorting the same evidence to remove duplicates. A correction replaces the reading for that player, metric, period type and date. Publication state, complete-day requirements, weekly precedence, personal Hold access and sample thresholds still apply. Restore the original deduplication logic **before** changing the unique publication key or the batch primary key.

Apply `20261221173815_passport_bounded_reads.sql` after the leadership and week-order fixes. Save the six original definitions named in its revision check with `pg_get_functiondef` before applying it. A different revision or a missing uniqueness guarantee stops the migration. Afterward, check both the regular home view and expanded reports, including the same-account Hold graph. Verify the two new private overloads have no direct client or service-role execution grants.

For a rollback, first confirm there were no intervening definition or permission changes. Restore the six saved functions with their original signatures using `CREATE OR REPLACE` in one transaction. Then drop only the unused `passport_event_boards(text,text,date,boolean)` and `passport_dashboard_codes(text,date,boolean)` overloads in that order before committing. Keep the original grants and indexes. The migration does not write scores or change the public API.

Run `node tests/passport-loading-postgres.mjs` with the same local PGlite setup as the other PostgreSQL suites. It compares complete responses from the original and revised functions for two members, a leadership handoff and an unlinked viewer. The fixture includes 40,605 scores over 100 players, old and current events, ties, corrections, a rejected publication and a recorded zero. It checks temporary writes, duplicate rejection, access changes, archive call counts, replay and rollback. Timings only measure these offline SQL projections.

## Private progress release

After the weekly contributions release, apply `20261221113000_passport_season_context.sql`, then `20261221114000_passport_private_progress.sql` and publish the client. The second migration checks the current membership function revision before extending it. Both keep the existing session dispatcher. They reuse the home and archive requests and introduce no background jobs. The archive alone includes season history. The private fields live under `performance.progress` and `performance.season`.

To roll back, republish the previous weekly client. Restore the exact previous `passport_performance(uuid,text,boolean)` body from `20261221103701_passport_weekly_contributions.sql` after checking for intervening edits. Keep all grants restricted. Once unused, remove the three internal helpers in dependency order, private progress before squad and season context. Run the weekly privacy tests again. Source scores, profiles and strategies are unchanged.

Run `node tests/private-progress-postgres.mjs` with the local PGlite module for identity, duplicate, sparse, cap, publication, access and query plan checks. The representative fixture has 100 players, 40,600 scores and 4,900 history rows. Inspect the date-indexed score read and bounded history lookups, temporary writes, response size and four queued requests. Run the browser suites for announcements, alliance chat, the redesign, the daily brief, member dashboard and sign-in after building.

### Leadership and graph recovery

Apply `20261221120000_passport_week_order.sql` and `20261221120500_passport_verified_self.sql` after private progress. The first qualifies the period sort columns in the existing score dispatcher. The second checks whether the verified leader has a unique personal mapping before returning their own comparison. No client supplies an email or player key for this decision. Neither patch creates a job or a separate network read. Keep the period sort repair if reverting the chart UI. To revoke handoff access, restore the account-only predicate from `20261221114000_passport_private_progress.sql` after checking for newer changes, then retire the unused `passport_verified_leader(text,text)` function. Confirm the grants and rerun the sign-in and identity checks.

Run the weekly contributions and private progress PostgreSQL fixtures, then the redesign browser suite. The dispatcher regression recreates the review-draft variable and verifies the formerly ambiguous branch. The browser fixture uses a Monday rollover with two real reporting periods, a delayed train response, a failed first score request, a single retry, current partial results and the return path from Weekly. Check both phone and desktop.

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

## Daily brief boss summary

Apply `20261221194107_passport_latest_boss.sql` after the bounded reads migration. Save the current private `passport_performance(uuid,text,boolean)` definition first. The verified Home response, including a leadership handoff, adds `latestBoss`. The private helper has no direct client grants. It compares the most recent full Code Boss server ranking with the most recent full Rampage player board in the last 28 server days. The server 1616 Rampage source is optional. This summary does not require the personal Rampage adapter.

The card counts NvSP among the top 100 and expands for server time and the top 50 where available. The projection rejects repeated positions or identities. It withholds groups of one or two, including those revealed by subtraction, and preserves a recorded zero. No member names, IDs, scores or individual positions are in the summary. No qualifying board means no card. Opening or expanding it makes no additional request.

Run `node tests/passport-loading-postgres.mjs` with PGlite to compare compact and expanded views, roles, malformed rankings, sparse groups, repeat application and rollback. To revert, first check for intervening edits, restore the saved function definition and then drop only the new private `passport_latest_boss(date)` function. Earlier clients ignore the summary. The current client also accepts a response without it.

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
