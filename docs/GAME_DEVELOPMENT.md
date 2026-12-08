# HTML5 game development

Games are stored in independent folders under `games/<slug>/`. Register game
metadata in `game.json` and create an entry HTML page. Admins create the catalog
record using the same slug and set its game path to `/games/<slug>/index.html`.
The admin controls publication and visibility.

## Metadata

`game.json` describes `slug`, `name`, `version`, `developer`, `orientation`,
`entry`, `sdk`, `scoreMetric`, optional `maxScore`, `controls`, and `tags`.
The catalog record is maintained through the Admin Panel; the metadata file
does not grant a game access to server data.

## SDK and host integration

Include the SDK from the game folder, adjusting the relative URL if the folder
layout differs:

```html
<script src="../sdk/meoda-sdk.js"></script>
<script src="./game.js"></script>
```

Register callbacks and report progress/completion:

```js
MeodaSDK.onReady((session) => startGame(session));
MeodaSDK.onPause(pauseGame);
MeodaSDK.onResume(resumeGame);
MeodaSDK.score(currentScore);
MeodaSDK.finish({ score: finalScore, result: 'win' });
```

Supported `result` values are `win`, `loss`, `draw`, and `none`. The SDK sends
messages to the embedding loader; it does not receive authentication tokens
and cannot call database APIs. The loader creates the game session and sends
scores to the server using its session token. The server validates the session,
game publication state, score bounds, and duration limits before recording
results. A client-reported score is still untrusted input, not cheat-proof
evidence; add authoritative, game-specific validation before relying on scores
for high-stakes competition.

Use the `/play/:slug/start` endpoint only through the authenticated platform
flow. Never put secrets in game files or trust client-provided scores as proof
of account state. Test via `/play/<slug>` after publishing the catalog entry.

For development, a game may run standalone as a guest, but score submission
requires an authenticated platform game session. The included `games/snake/`
folder is the reference integration. Other catalog examples remain unpublished
until their own `games/<slug>/index.html` entry point exists.
