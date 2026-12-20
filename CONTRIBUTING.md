# Contributing

`dist/ha-meal-attendance-card.js` is the source and also the file users install. There are no dependencies; you only need Node.js for the dev build.

## Branches

- `main` holds released or release-ready code. HACS and the Marketplace install from its releases.
- Make changes on a `feature/<name>` branch and merge it into `main` with a pull request.

## Testing in Home Assistant

The dev build is a copy of the card that registers as `custom:meal-attendance-card-dev`, so it runs next to the installed card.

1. Build it:

   ```bash
   node scripts/build-dev.mjs
   ```

2. Copy `build/ha-meal-attendance-card-dev.js` to `config/www/meal-dev/` in Home Assistant.
3. Once only: under **Settings → Dashboards → ⋮ → Resources**, add `/local/meal-dev/ha-meal-attendance-card-dev.js?v=1` as a **JavaScript module**.
4. Put the card on a test dashboard with `type: custom:meal-attendance-card-dev`. The other options are the same as for the installed card.

After each change, repeat steps 1 and 2 and raise the `?v=` number on the resource, because browsers cache `/local/` files for a long time. The label in the card's corner shows the build time, so you can tell which copy is loaded.

**Use separate helpers for testing**, for example `input_text.meals_test_monday`. With the real helpers, test votes change the real plan. The dev card also fires the same `meal_vote_changed` event as the installed card, so automations react to test votes either way. With test helpers the event's `day` is `test_monday`, which automations can filter on.

## Releasing

1. On the feature branch, set `CARD_VERSION` at the top of the card file and rename the `Unreleased` section in `CHANGELOG.md` to the same version.
2. Merge the pull request into `main`.
3. Publish a GitHub release from `main` with the tag `v<CARD_VERSION>`. The release workflow attaches the card file.
