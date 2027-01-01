# Nova Sapphire dig alerts

The Passport switch controls the single `@dig` role in Nova Family, server `1459979477693239328`. After opting in, open the private #dig-alerts channel. Type `@dig`, select the app named dig and send just that mention. The bot posts one alert in 11 languages and mentions the dig role. Discord notification preferences still apply. Scout also alerts automatically when a fresh NvSP dig or drone dig reaches the shared reward feed. The owner appears when Scout identifies them. A person sharing a card is not necessarily the owner. Scout 174 forwards verified live map sightings, including digs already underway at login. Event age alone never blocks a current sighting. A live reward point with a future expiry and fewer than 20 recorded recipients can trigger one location alert. Some events support more than 20 recipients. Scout avoids guessing beyond that threshold. A current timestamped alliance dig card can also alert while the main login is verified. The chat poster is never assumed to own the dig. This requires approved capture, dig uploads and an authorized leader session. Muting local audio does not affect delivery. Unverified observations stay local. Manual mentions remain independent and can create an extra ping.

A new trace wakes the bot on commit. The existing ten-second poll handles recovery. The backup worker skips completed events and observations older than 35 seconds and reserves each event across devices. To roll back, disable scout_dig_ready on nova_scout_private.reward_lists and restore sapphire-dig v9. Keep delivery history for deduplication.

The service checks the newest 30 messages in #dig-alerts every ten seconds while there are active subscriptions. It handles only standalone bot mentions sent within the last minute by verified current members with the dig role. It does not store message text. The Discord tab in the leadership portal shows the number of alerts sent and the last five timestamps with links. Administrators can see private channels but still need an active subscription and the dig role to trigger an alert.

## Activation

1. Create the Nova Sapphire Dig Alerts application in Discord. Its OAuth2 redirect URI must be `https://nova.join1616.com/intake.html`. The member authorization uses only `identify`.
2. Install the bot in Nova Family with Manage Roles. Give it no Administrator permission or privileged intents. Place its highest role just above the dedicated `dig` role, below all other member and staff roles. The dig role should be last, have zero permissions, and have no access overrides outside the private dig channel. Keep the role non-mentionable. Give the bot the nickname dig. Deny View Channel to everyone in #dig-alerts. Allow the dig and bot roles to view, send and read history there. Only the bot needs Mention All Roles in this channel. The outgoing message allows only the specific dig role.
3. Set the Supabase Edge Function secrets `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_BOT_TOKEN` and `DISCORD_DIG_ROLE_ID` in the project's secret manager. Do not put their values in source, logs or chat.
4. Deploy the reviewed migration and Edge Function. Verify the bot belongs to the intended server and can manage only the expected role before activation. The switch stays hidden while the private configuration has no application ID.
5. As the database owner, set `nova_evidence_private.dig_config.client_id` on its singleton row to the application's public ID. This should match `DISCORD_CLIENT_ID`. Confirm that the authenticated Passport opens My Details and offers Dig alerts.
6. Test with a consenting current Sapphire member. After authorizing Discord, check the role appears on that member and disappears after switching off. Check the private pending count and the scheduled job if updates take longer than expected. Do not ping members for tests.

## Operation

The OAuth state expires after five minutes and is checked against the initiating browser session. The bot uses the verified Discord ID independently of the editable username. A member cannot claim another player's subscription. Leaving Sapphire clears consent even if the player rejoins before the next run.

A separate ten-second job checks the private channel and records successful posts. The minute job prioritizes removals and handles at most five actions per run. A failed write remains pending and a lease expires after two minutes. Active subscriptions are checked again every six hours. A missing Discord member is unlinked. The worker rejects a renamed, managed or permission-bearing role. A missing bot permission, expired credential or Discord outage can delay changes. Monitor pending rows and function errors without logging member identities or OAuth codes.

Setting the application ID to NULL pauses synchronization as well as new requests. To retire the role entirely, clear its memberships in Discord and remove the role before retiring the integration.


