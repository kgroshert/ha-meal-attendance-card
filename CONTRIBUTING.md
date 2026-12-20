# Development workflow

```
main ──▶ feature/xyz ──▶ dev build, test in HA ──▶ PR ──▶ main ──▶ release ──▶ Marketplace
              ▲                    │
              └──── fix, repeat ───┘
```

- `dist/ha-meal-attendance-card.js` is the source and also the file users install. There are no dependencies; you only need Node.js for the dev build.
- `main` holds released or release-ready code. Merging to `main` changes nothing for users: the Marketplace (HACS before Home Assistant 2026.11) only offers an update once a release is published.
- There is no `dev` branch. The dev build is made from whatever branch is checked out, so changes are tested before they are merged.

## One-time setup in Home Assistant

The dev build is a copy of the card that registers as `custom:meal-attendance-card-dev`, so it runs next to the installed card.

1. Run `node scripts/build-dev.mjs` and copy `build/ha-meal-attendance-card-dev.js` to `config/www/meal-dev/` in Home Assistant. If `config/www` didn't exist before, restart Home Assistant once.
2. Under **Settings → Dashboards → ⋮ → Resources**, add `/local/meal-dev/ha-meal-attendance-card-dev.js?v=1` as a **JavaScript module**. Leave the resource of the installed card as it is.
3. Under **Settings → Devices & services → Helpers**, create seven **Text** helpers, `meals_test_monday` to `meals_test_sunday`, each with a maximum length of 255.
4. Add the dev card to a test dashboard:

   ```yaml
   type: custom:meal-attendance-card-dev
   helpers:
     monday: input_text.meals_test_monday
     tuesday: input_text.meals_test_tuesday
     wednesday: input_text.meals_test_wednesday
     thursday: input_text.meals_test_thursday
     friday: input_text.meals_test_friday
     saturday: input_text.meals_test_saturday
     sunday: input_text.meals_test_sunday
   ```

Don't use the real helpers for testing, because test votes would change the real plan. The dev card also fires the same `meal_vote_changed` event as the installed card. With test helpers the event's `day` is `test_monday`, so automations can filter test votes out.

## Making a change

### 1. Start a branch from a fresh `main`

```bash
git switch main
git pull
git switch -c feature/my-feature
```

### 2. Edit and test, as often as needed

1. Edit `dist/ha-meal-attendance-card.js`.
2. Build the dev copy:

   ```bash
   node scripts/build-dev.mjs
   ```

3. Copy `build/ha-meal-attendance-card-dev.js` to `config/www/meal-dev/`.
4. Raise the `?v=` number on the dev resource, because browsers cache `/local/` files for a long time.
5. Reload the test dashboard. The label in the card's corner shows the build time, so you can tell which copy is loaded.

### 3. Update the changelog and version

- Describe the change under `## Unreleased` in `CHANGELOG.md`. Add that section at the top if it isn't there.
- If this change will be released right away, also set `CARD_VERSION` at the top of the card file and rename `Unreleased` to the same version. Use `1.4.1` style for a fix and `1.5.0` style for a new feature.

### 4. Open a pull request into `main`

```bash
git add -A
git commit -m "Describe the change"
git push -u origin HEAD
gh pr create --base main
```

Merge it once the checks are green.

## Releasing

1. Check that `CARD_VERSION` and the top entry in `CHANGELOG.md` on `main` both name the new version.
2. Publish a release from `main`. The tag is `v` plus `CARD_VERSION`:

   ```bash
   gh release create v1.5.0 --target main --title "v1.5.0" --notes "What changed"
   ```

   The release workflow attaches the card file.
3. The Marketplace then offers the update. If it doesn't appear, refresh the repository's information there.

### Optional: beta test on real devices

To test exactly what users will get, publish a pre-release from the feature branch, with `CARD_VERSION` set to the same version:

```bash
gh release create v1.5.0-beta.1 --target feature/my-feature --prerelease --title "v1.5.0-beta.1" --notes "Beta"
```

Then select that version in the Marketplace. It replaces the installed card for everyone in the household until you switch back.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Custom element doesn't exist" | Check that the resource URL opens in the browser and that its type is **JavaScript module**, then do a hard refresh. |
| The label shows an old build time | Raise `?v=` on the dev resource. On phones, use **Reset frontend cache** in the Companion app. |
| Not sure which installed version is loaded | Press F12, open the **Network** tab, reload and filter for `meal`. The Marketplace copy's URL ends in its version, e.g. `-v1.4.0`. |
