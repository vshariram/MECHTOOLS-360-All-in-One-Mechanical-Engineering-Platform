# MECHTOOLS 360

An all-in-one web platform of live calculators for mechanical engineering students, designers, manufacturing engineers and maintenance engineers. No build step, no dependencies: open `index.html` and it works.

content://com.whatsapp.provider.media/item/44eb1860-8cc7-4198-96ae-3828687c7ef9




## Tools

- Beam bending (moment, stress, deflection, safety factor)
- Shaft torsion (torque, shear stress, minimum diameter)
- Speeds and feeds (rpm, table feed, material removal rate)
- Bolt tightening (preload and torque)
- Bearing life (L10 in revolutions and hours)
- Gear train (ratio, output speed, output torque)
- Thermal expansion
- Uptime and OEE (MTBF, MTTR, availability, OEE)
- Unit converter
- Material data table

Results are closed-form estimates for learning and early design. Check them against the governing standard and supplier data before building or buying anything.

## Project structure

```
index.html   page markup
style.css    styles (light and dark mode)
script.js    tool definitions and calculation logic
README.md    this file
LICENSE      MIT license
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy on GitHub Pages

1. Create a new repository on GitHub and upload these files to the `main` branch.
2. Go to Settings, then Pages.
3. Under Build and deployment, choose Deploy from a branch, pick `main` and `/ (root)`, then save.
4. After a minute, the site is live at `https://<your-username>.github.io/<repository-name>/`.

## Add a new tool

Open `script.js` and add an object to the `T` array with an `id`, `name`, `tags`, `note`, `units`, input fields `f` and a calculation function `c` that returns rows of `[label, value, unit, optionalWarning]`. The navigation, form and results panel are generated from it.

## License

MIT. See `LICENSE`.
