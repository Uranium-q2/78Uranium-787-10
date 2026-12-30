# Contributing

Thanks for helping! English or Polish, both are fine.

## How to send a change

1. Fork the repository and make a branch.
2. Make your change. One topic per pull request is easiest to review.
3. Run the full check. It builds the mod, runs every test and checks the 3D models:

   ```
   node narzedzia/sprawdz.mjs
   ```

   It should end with `Wszystko dobrze` ("all good").
4. Try it in the sim if you can. Say in the pull request what you tested, and what you did not.
5. Open the pull request. Add a screenshot if something looks different.

For something big, open an issue first so we can agree on the idea.

## Rules

- **Do not add files from the game or from other add-ons:** no models, textures, sounds or code. Make your own. Measuring the default aircraft is fine.
- Do not bypass locked or encrypted game files.
- Nothing that needs a paid subscription such as Navigraph.
- Cockpit behaviour should follow the real 787. Add a source (photo, video, manual) if you have one.
- No personal data, keys or tokens in the files.
- Add or update a test in `testy/` when you change how something works.

## Where to look

- Tablet pages: `efb/js/`
- Aircraft systems: `gra/systemy.js`
- Cockpit switches and lights: `gra/dodatki_modelu.mjs`, `gra/lampki.mjs`
- What goes into the package: `gra/buduj.mjs`

Do not commit `gra/paczka/`; it is built from the sources. The scripts in `blender/` also need glareshield geometry measured in the sim, which is not included. You do not need them to build the mod.

By sending a pull request you agree that your change is released under the [GNU AGPL v3](LICENSE), the same license as the rest of the mod.
