# KiAi — optional generic cloud advice (server candidate)

The existing local coach remains the default and is not replaced. This optional
module is for a trusted Node 20+ backend only. It has no public endpoint, no browser
integration, no scheduled calls, no production deployment and no API credentials.

Input: exactly `{topic: "jab", consent: true}`. The topic must be one of guardia,
jab, cross, patada, bloqueo, postura. All prompts are fixed generic text. No video,
camera, audio, history, user identifiers, training measurements, arbitrary prompts
or client credentials are accepted. The provider receives only that generic topic
and its own dedicated API key in the authorization header. The provider may see
normal network metadata; this is not zero-disclosure of network traffic.

Default disabled. A future authorized backend operator may configure
`KIAI_CLOUD_ADVICE_ENABLED=1` and a dedicated `KIAI_NEBIUS_API_KEY` in server-side
secret storage. Do not expose these in client builds, URLs, logs, Git or shared
documents. Do not create a public API route until authentication, per-user and
global distributed budgets, explicit UI consent and deployment review are done.
Verify availability/pricing of the fixed model and relevant provider terms before
activation. No real provider call was tested.

The module limits calls locally, uses a fixed HTTPS endpoint, blocks redirects,
caps response size and uses a timeout; per-process limits are not global billing
limits. Treat advice as untrusted plain text and not a personalized assessment.
If unavailable, keep the local coach.

Test locally: `node --test server/coach/generic-advice.test.mjs` (mock network only).
