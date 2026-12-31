# Nova Sapphire


[Nova Sapphire](https://nova.join1616.com/) is the member site for the NvSP alliance on server 1616. The public entry is sign-in. Member information is available only after account verification.

## Player Passport
**December 31, 2026** · Rules and Guidelines now uses matching text and background colours for the DS/CS schedule, train rotation and general rule summaries in both themes.


**December 26, 2026** · Open Home → Hot Deals · Shop Calendar. Select a server date, expand an event for times and known rewards, or open Weekly view. The December 26 schedule covers published game events through January 3. Additional events use the member feed. The snapshot expires automatically and does not poll the game.

[Train rules](https://nova.join1616.com/train-rules.html) explains Monday’s award. Win (Conserve) checks all six daily limits before comparing qualifying members on the last recorded Save Week.


1. On **Home**, check the next departure and conductor, then choose **Train schedule**. Read across a date to see both departures. Choose **One day** for a closer look. Swipe up inside **Announcements** to see more messages, or use the mouse wheel. With a keyboard, tab to a message and use the up and down arrows. Select a message to read it in full. Choose **Announcements** for the conversation. Open **Shared notices** for posts by topic. Use **Pinned**, a label or search to narrow the alliance messages. **Older messages** extends the search. Each row departs on the following server date. Monday covers Tuesday, normally at 00:00 and 06:00 server time. When leadership changes a departure, check the time beside each train. **Up next** follows the published time. Sunday covers the following Monday. A swap changes the departure, preserving award and rotation credit.
2. In **Your week in NvSP**, use the arrows beside the date to go back a week or return to this week. Switch between **VS points** and **Donations** without changing dates. A dash means the amount is unavailable. Zero is a recorded amount. The graph compares completed weeks. Expand **Daily VS** for your own scores and the confirmed limits. From December 21, 2026, a warning appears above the daily maximum or below the minimum after the day closes. Two overages or two shortfalls in one week carry train rotation or rank penalties, or both. Missing scores do not count.
3. Choose **View week** or open [Weekly](docs/weekly-results.md). Select the dates, search by name, sort by amount or choose **Show my row**. **View my chart** returns to your private chart for that week.
4. Switch between **Canyon Storm** and **Desert Storm** to check your battle request. **Lineup pending** means the team is still to be published. Look for **Enlisted** with your team and role. **View full lineup** opens the dated roster. Open the latest Code Boss or Rampage Boss card to check the server time and NvSP counts where available.
5. In **For you**, expand today’s VS theme, check your Win Win partner or open **This week’s lineups**. Find **Growth**, **Alliance** and **My journey** in the menu, under **More** on phones. Expand **Favourites** to choose two shortcuts on this device.
6. Choose **Player stats** for a quick check. Select your portrait or open [Player Details](https://nova.join1616.com/intake.html#details) to update your squads. Select either saved amount to edit Total Hero Power or your coupon balance. Expand other sections as needed and choose **Update My Passport**.
7. Use **Growth** to review past updates. Win Win, Discord and sign-in settings have separate controls. See the [Player Details guide](docs/player-details.md) for instructions in all member languages.
8. Open **Events → Meteorite Iron War**. Choose a round to see its standings across alliances. Choose **Listed players** to see where you placed among the NvSP players in that report. Select **Show my row** to find your recorded score.

## Portal updates

**December 22, 2026** · [Player Details](docs/player-details.md) now shows your last update, squad powers and quick edits for Total Hero Power and coupons. Open the page directly after sign-in. Switching sections keeps your draft. The Win Win partner, Discord and account controls stay separate from the Passport save.

**December 21, 2026** · [Meteorite Iron War](https://nova.join1616.com/#events) now labels your rank within NvSP in **Listed players**. A note explains that the records may be missing your result even if you played.

**December 22, 2026** · [Storm events](https://nova.join1616.com/#events) and the Daily brief now show **Requested** when a request is recorded. Before publication, **Request to battle** refers to the action in game. **Not Enlisted** requires a verified absence from a published roster. **Enlisted** appears only when the published lineup lists you as a starter or substitute for that date.

**December 21, 2026** · [Weekly results](docs/weekly-results.md) now shows your VS points and donations above the player list. Choose a date range, find your row or open your personal chart. Returning from the same chart week keeps your search, sort and place in the list.

**December 21, 2026** · [Announcements](https://nova.join1616.com/intake.html#announcements) now shows a conversation in the Frontier and Sapphire themes. Date dividers follow server time, and a pin marks highlighted messages. Open **Shared notices** above the conversation to read the full notice or filter by topic.

**December 21, 2026** · Scroll through announcements on the Daily brief. Open a message and return Home to pick up where you left off.

**December 21, 2026** · The [weekly schedule](docs/train-schedule.md) now opens with both trains for each date. A hat marks the conductor and a crown marks the VIP. The grid highlights today and the next departure. The project credit remains in the footer. Release notes are available here.

Once your account is verified, use the menu right away. On the Daily brief, the conductor and messages load independently. The current week opens first. Use the date arrows to compare weeks, the Storm switch to check your team and the latest boss card to see how many NvSP members reached the server top 100. Returning to a page brings the content back with a short fade. Your weekly graph draws once per metric and keeps its selected week. Turn on reduced motion in your device settings to skip the entrances.

Home loads weekly results and train schedules independently. A temporary failure gets one automatic retry. If a refresh still fails, check the time of the last successful update and use **Try again** in the affected section. If the first sign-in check is interrupted, retry from the same screen.

Announcements have a permanent home and a featured spot on the daily brief. Personal comparisons use up to six completed weeks. Two weeks fill the chart, a single reading appears as a bar and gaps stay visible. Verified leaders can use their own chart when entering through the Hub. Daily VS charts are private to the linked player. The shared weekly list contains names and overall VS and donation amounts.

## Publishing Player Passport

GitHub Pages builds the site from `public/` with `node scripts/build-pages.js`. The build creates `dist/index.html` from `public/intake.html`. The `Publish website` workflow tests and publishes pushes to `main`. See [member views, data, rollout and recovery](docs/passport-dashboard-data.md) for the private database changes.

The following sections describe the original Node application, which has its own local preview and invitation system.

## First version


- Home board with territory captures, upcoming events, and alliance notices.
- Weekly VS and donation leaderboards with a category switch.
- Alliance standouts, a train timetable, and searchable/filterable guides.
- Seven complete interface languages: English, French, Spanish, Portuguese, Vietnamese, Korean, and German. Never use flags for languages.
- Real invitation-only accounts with usernames, passwords, and recovery codes. No email field or email provider.
- A private member room and officer/admin invitation creation.
- Responsive layouts, native accessible dialogs, keyboard focus styles, and reduced-motion support.


**The board combines supplied schedules with labelled examples.** The conductor roster and NvSP season operations come from the supplied documents. Scores, standouts and general tips remain sample content. Daily and weekly schedules advance with the Pacific reset.


## Run locally


Requires Node.js 24 or newer. There are no runtime npm dependencies.


```sh
npm start
```


Open http://localhost:4173. Run `npm test` for integration tests and `npm run check` for syntax checks. Configuration comes from environment variables. If using a `.env` file, launch with `node --env-file=.env server/index.js`; `npm start` does not load it automatically.


Create the first account invitation in another terminal, using the same DB_PATH and APP_ORIGIN as the server:


```sh
npm run invite:admin
```


The bootstrap invitation expires in one hour and grants the admin role. Save the recovery codes when registering. Once an active admin exists, the bootstrap command refuses to create another. Re-running it before registration invalidates older bootstrap links. Keep the invitation private; do not commit it to GitHub.


Admins and officers can create 48-hour single-use **member** invitations from the member room. Roles are never accepted from public registration input. Invitations grant access to whoever redeems the link first; verify the intended player in game before sending it.


## Hosting


This application needs a **Node.js server and durable storage**. GitHub stores the source; GitHub Pages alone cannot run its authentication. A Dockerfile is provided for a host with a persistent volume mounted at `/app/data`.


Set:


- `NODE_ENV=production`
- `HOST=0.0.0.0`
- `PORT` to the host's expected port
- `APP_ORIGIN=https://<chosen-subdomain>.join1616.com` (exact origin, no trailing slash)
- `DB_PATH=/app/data/nova.sqlite`
- `TRUST_PROXY=1` only if the host's trusted reverse proxy overwrites `X-Forwarded-For`; otherwise leave unset.


Use a single application instance with this SQLite setup. Back up the database using SQLite's online backup mechanism or a consistent volume snapshot; do not copy only the live main database while WAL writes are active. Place the service behind HTTPS, verify persistence across deploys, then add the subdomain DNS record supplied by the chosen host. Hosting and DNS have not been configured by this initial repository creation.


## Files and content


- `public/app.js`: views, navigation, and account forms.
- `public/style.css`: responsive visual system.
- `public/i18n.js`: interface translations for all seven languages.
- `public/content.js`: localized demonstration content and sample records.
- `server/`: static serving, SQLite persistence, and account endpoints.
- `docs/`: brand guide, accepted decisions, and rollout notes.


Public assets are downloadable without signing in. Never put confidential scores, strategies, member records, or real alliance schedules in `public/` unless deliberately public. The next content phase should store member-only records in the database, retrieve them through authorized endpoints, and add an officer editing interface. This initial version does not yet provide content editing, uploads, score imports, or automatic game integrations.


The Passport uses Brazilian Portuguese and broadly understood French and Spanish. Keep the shared language codes pt, fr and es for all regions. See [language guidance](docs/BRAND_GUIDELINES.md#required-languages). Every new informational image/example must include all seven languages. The unchanged NOVA logo is a brand asset, not a multilingual announcement.


## Authentication details


Passwords use salted scrypt (`N=32768, r=8, p=1`). Sessions use random server-side tokens with hashed storage, HttpOnly/SameSite cookies, seven-day expiry, and Secure cookies in production. Mutations require the exact configured Origin; signed-in mutations also require the session's CSRF token. Invitation tokens and recovery codes are stored as hashes. Recovery rotates all codes and invalidates all old sessions. IP/account rate limits are persisted in SQLite. Users marked inactive cannot use existing sessions.


The current recovery path requires a saved recovery code. Officer-assisted recovery, member suspension/role administration UI, audit logs, and production monitoring are rollout work, not implemented features. The server deliberately never logs passwords, invitations, cookies, or recovery codes.


## Brand


Navy `#0B1423`, sapphire `#082B50`, electric blue `#168CF0`, cyan `#27DDE8`, and lime `#B5DD4A`. Uses the supplied NOVA PNG artwork. Barlow Condensed and Noto Sans are loaded from Google Fonts with system fallbacks; self-host fonts if external font requests are undesirable. A simple star favicon is a temporary small-size treatment, not a replacement for the full emblem.



## Daily season operations

The imported NvSP plan is in `public/season-plan.js` (Flinty Ermine revision 7, plan `73d7705eef74e378`, supplied planbook pages 13–14 and 42). It includes all remaining NvSP captures and releases from Day 17, plus related partner pickups. Day 17 is anchored to server-calendar 2026-09-23, as confirmed by the owner.

`public/train-clock.js` defines server midnight as **19:00 America/Los_Angeles**, year-round. Daylight saving changes follow that time zone. Browser-local dates and times use Intl; no location permission is needed.

The default Today view and upcoming capture list roll forward automatically at reset, including while the page stays open. Day buttons allow browsing the plan. Planned actions never become confirmed captures merely because their date passes. The PDF is a snapshot, not a game API: a revised plan requires updating the data. Previous-evening releases are assigned to the day their countdown actually begins. All additions support EN, FR, ES, PT, VI, KO and DE.

## Weekly rollover and conductor history

Weekly periods begin Sunday 19:00 Pacific (Monday 00:00 server). Week labels and weekly sections refresh at that boundary while the page is open. The supplied roster and sample rankings/standouts belong only to the server week beginning 2026-09-21; later weeks show an awaiting-update state until new content is added.

Conductor history is durable versioned data in `conductorWeeks`, keyed by the Monday server date (for example `2026-09-21`). Add each new roster under a new key; do not overwrite previous weeks. Previous/next/current-week controls browse those records. No roster is invented for a missing week. The initial saved history is 21–27 September 2026; officer roster editing is not yet implemented.

## Reading alliance announcements

Signed-in NvSP members can open **All messages**, filter by **Pinned** or label and copy a post with its line breaks. Private and R4/R5-only posts stay out of this view.

The coffee factory announcement opens the [Season 5 upgrade guide](https://join1616.com/S5/coffee-factories/) in the selected language. The link stays visible when the text is shortened. Copy still copies only the message. Opening the guide keeps your place in the feed.

The read-only conversation shows each sender’s name and portrait or initials. Date dividers and times use the server clock (UTC−2). The copy icon beside the time copies the full text. Use **Read more** for long messages. When shared notices and alliance messages are both available, shared notices start folded. Opening a notice from Home reveals the chosen post directly.

Build with `node scripts/build-pages.js` and run `node tests/alliance-chat-browser.cjs` using the local Playwright and Chrome paths. The fixture intercepts requests and exercises both themes, labels, pins, copy and pagination.

### Checking loading and recovery

Home limits concurrent reads to two per page. Private results stay in the current session and are cleared on access loss. Sign-out, alerts and saves bypass the queue. Never replay a save or a sign-in callback.

Run `npm test` for queue and application checks. For the offline recovery suite, use Node 24, Playwright with Chromium and PGlite. Set `PLAYWRIGHT_MODULE`, `CHROME_BIN` and `PGLITE_MODULE` if installed outside the project, then run `npm run test:recovery`. This builds Pages, intercepts requests in the browser, checks loading transitions and keyboard focus, and compares brief and expanded results in an in-memory database.

### Game access and emergency contacts

In Player Details, open Account Details and expand Game access & emergency contacts. Select who can use your game account. If you know their names, list them separated by commas. For emergencies, list players who can reach you privately. Never enter passwords, phone numbers or email addresses.

Save to update your report. Leadership can see earlier entries. You can edit your latest report, but you cannot delete records or change leadership's assessment.

### Polski
W menu języka wybierz **Polski**. Wybór pozostaje zapisany w tej przeglądarce. Język gry widoczny w danych gracza aktualizuje się niezależnie. W sekcji **Zasady i wytyczne** znajdziesz zasady pociągów i wydarzeń DS / CS. Jeśli dowództwo nie opublikowało polskiej wersji zasad ogólnych, wyświetli się aktualna wersja angielska.
