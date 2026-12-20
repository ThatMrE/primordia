# Application form launch status — 30 November 2026

The Apply form is restored from the user-selected immutable deploy `6ab055a7721c6d000816ffac`, preserving all 12 applicant fields and required flags. It uses Netlify Forms (`grant-application`), native POST to `/thanks`, a hidden form-name field and bot-field honeypot. The client script adds accessible error summaries. The text under Submit is removed.

## Email notification activation — pending

The user confirmed `hi@primordiagrants.com` as the notification recipient. The available CLI account does not list the production site, and browser access to notification settings was rejected by browser security policy. No recipient or notification has been configured or verified in this change.

Before merging/opening intake:
1. A site owner verifies Forms detection is enabled and the deploy registers `grant-application` with the complete field list.
2. In Forms → Submission notifications, add an Email notification scoped to `grant-application`, using `hi@primordiagrants.com`. Complete recipient confirmation if Netlify requires it.
3. Submit a clearly labelled synthetic application with the team’s permission; verify it is stored in Netlify and the notification arrives in the team inbox. A redirect or a successful build alone does not prove delivery. Do not use real applicant data for testing.
4. Record the recipient, deployment, test timestamp and inbox confirmation in the private operational handoff.

This path does not activate the separate PostgreSQL/Airtable intake prototypes or publish applications to the public review area. Earlier PR #5 guidance describes a separate backend proposal.

Local verification covers validation, every submitted field and the success redirect through an intercepted POST. It does not prove hosted persistence, spam classification or email delivery.

References: https://docs.netlify.com/manage/forms/setup/ and https://docs.netlify.com/manage/forms/notifications/ .
