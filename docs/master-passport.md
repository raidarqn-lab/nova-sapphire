# Open a player’s Passport

In the Alliance Hub, open the current NvSP player’s profile and choose **Passport → Open as player**. Only active master administrators can use this action. Keep the Alliance Hub tab open.

Check the name in the bar above the Daily brief. Use **Player Details** to edit squad types and powers, profession and level, total hero power, coupons, kills, HQ level and Win Win unlock status where permitted. Save before leaving. If someone else saved first, reload and review their changes before entering your edits again.

**Manage eligibility** takes you back to the player’s eligibility controls in the Alliance Hub. Changes are recorded under your administrator account. Account settings, emergency contacts, Discord, personal planning, absence edits and member appeals are unavailable in this session.

Use **Exit** to return to the Alliance Hub. The view lasts up to 15 minutes. Reopen it from the player’s profile if it expires or the Hub closes. Your own signed-in member tabs stay separate.

## Offline checks

Run `node --test tests/master-passport.test.js`. To test the full page with a local browser and Playwright, run `node scripts/build-pages.js` followed by `node tests/master-passport-browser.cjs`. The browser fixture intercepts requests locally.
