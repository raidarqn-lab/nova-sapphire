# Nova Sapphire dig alerts

The Passport switch controls the single `@dig` role in Nova Family, server `1459979477693239328`. Leaders mention it in a channel accessible to Sapphire members. Discord notification preferences still apply. This integration does not read Last War or Discord messages.

## Activation

1. Create the Nova Sapphire Dig Alerts application in Discord. Its OAuth2 redirect URI must be `https://nova.join1616.com/intake.html`. The member authorization uses only `identify`.
2. Install the bot in Nova Family with Manage Roles. Give it no Administrator permission or privileged intents. Place its highest role just above the dedicated `dig` role, below all other member and staff roles. The dig role should be last, have zero permissions, and grant no channel access via overrides. Keep membership controlled by Passport. Restrict who may mention the role using Discord's server and channel permissions.
3. Set the Supabase Edge Function secrets `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_BOT_TOKEN` and `DISCORD_DIG_ROLE_ID` in the project's secret manager. Do not put their values in source, logs or chat.
4. Deploy the reviewed migration and Edge Function. Verify the bot belongs to the intended server and can manage only the expected role before activation. The switch stays hidden while the private configuration has no application ID.
5. As the database owner, set `nova_evidence_private.dig_config.client_id` on its singleton row to the application's public ID. This should match `DISCORD_CLIENT_ID`. Confirm that the authenticated Passport opens My Details and offers Dig alerts.
6. Test with a consenting current Sapphire member. After authorizing Discord, check the role appears on that member and disappears after switching off. Check the private pending count and the scheduled job if updates take longer than expected. Do not ping members for tests.

## Operation

The OAuth state expires after five minutes and is checked against the initiating browser session. The bot uses the verified Discord ID independently of the editable username. A member cannot claim another player's subscription. Leaving Sapphire clears consent even if the player rejoins before the next run.

The minute job prioritizes removals and handles at most five actions per run. A failed write remains pending and a lease expires after two minutes. Active subscriptions are checked again every six hours. A missing Discord member is unlinked. The worker rejects a renamed, managed or permission-bearing role. A missing bot permission, expired credential or Discord outage can delay changes. Monitor pending rows and function errors without logging member identities or OAuth codes.

Setting the application ID to NULL pauses synchronization as well as new requests. To retire the role entirely, clear its memberships in Discord and remove the role before retiring the integration.
