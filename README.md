# quickmeasure

**Tree heights from photos with a reference stick.**

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24467970.svg)](https://doi.org/10.5281/zenodo.24467970) <!-- DOI-1.1.0 -->

[**Open quickmeasure**](https://matthewwdavis.github.io/quickmeasure/) · [**Download it** (one HTML file)](https://github.com/matthewwdavis/quickmeasure/releases/latest/download/quickmeasure.html) · [How to cite](#citing-quickmeasure)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot_dark.png">
  <img alt="quickmeasure measuring the example tree: the stick's bottom and 3 m mark are marked in pink, the tree's base and top in blue, and the panel reads 5.4 m." src="docs/screenshot_light.png">
</picture>

quickmeasure measures the height of trees, smaller plants, or anything else that stands upright, in ordinary photos. Stand a stick with a known mark (say 3 m) against the trunk and take a photo. Then click four points: the bottom of the stick, its mark, the base of the tree and the top of the tree. quickmeasure scales the tree by the stick and gives the height in the unit you choose, with a ± for how precisely the points were placed. You can label each sample with your own categories.

It is a single web page that runs entirely in your browser. Photos are never uploaded anywhere, and the downloaded file works offline.

## Getting it

- **Use it online:** https://matthewwdavis.github.io/quickmeasure/
- **Download it:** [quickmeasure.html](https://github.com/matthewwdavis/quickmeasure/releases/latest/download/quickmeasure.html) is the newest release, the whole app in one file. Open it in any current browser (Chrome, Edge, Firefox or Safari), with or without an internet connection.
- **From this repository:** `index.html` is the app the online page runs. Between releases it can have changes the download doesn't have yet; [`CHANGELOG.md`](CHANGELOG.md) lists them.

To practise, click **Try an example** on the start screen. It loads a drawing of a tree 5.4 m tall with a stick marked at 3 m. The same drawing is in [`examples/example_tree.jpg`](examples/example_tree.jpg) if you want to try adding a photo yourself.

## Taking the photos

- Stand the stick upright right against the trunk. If it's closer to the camera than the tree, the height comes out too low; if it's farther away, too high.
- Shoot from well back, ideally at least as far from the tree as it is tall, and hold the camera level.
- Get the whole tree and the stick's mark in the frame. The stick should span at least 80 pixels; quickmeasure warns you when it doesn't.
- On wide, rounded crowns the highest point you can see is often in front of the true top, so heights tend to read low.
- You can measure several trees in one photo, but each needs to be about as far from the camera as the stick is. Trees farther back come out too short.

## Measuring

1. **Add photos** (or drop them on the page). Sort them by file name or by the time taken, read from the photo's camera data.
2. Set the **reference mark** to the length of the mark you'll click on the stick, in m, cm, mm, in, ft or yd.
3. Click the **bottom of the stick**, where it meets the ground, then the **reference mark**.
4. Click the **base of the tree** at ground level, then its **very top**. The height appears straight away. **Heights in** sets the unit it's shown in: m, cm, mm, in, ft, yd, or feet and inches together. It doesn't have to match the reference mark's unit, and you can change it at any time without measuring again.
5. Zoom in (scroll, pinch, or **+**) and drag any point to fine-tune it. A magnifier and a level guide line follow the point. The box between **−** and **+** shows the zoom as a percent: click it and type one, or pick one from its list. Each photo opens showing the whole of it; press <kbd>T</kbd>, or pick the first line of the list, to set the last zoom you typed again, so every photo is measured at the same zoom. **Reset zoom** lights up once you've zoomed or moved the photo; click it to see the whole photo again.
6. Fill in **Tree**, **Block** and **Row** and click **Save and add tree** (another tree in the same photo) or **Save and next photo**. Trees that are gone can be recorded with **Record as dead or removed**. **Edit categories** changes those boxes: rename any of them, remove Block or Row, or add your own, such as Genotype or Treatment. The name (Tree) always stays, but it can be renamed too.
7. To measure a tree again, click **Remeasure** under its height or beside it in the saved list, then click its base and top. The stick, name and categories stay, and the saved height only changes when you save again. **Put the old points back** (or undo) cancels it.
8. When you're done, **Download CSV** or **Copy for spreadsheet**, and **Save session** to keep every point you placed.

**Measuring: Trees / Objects** switches the wording for things that aren't trees. In object mode the fields are ID, Group and Row; fields you've renamed or added keep your names in both.

Keyboard: <kbd>Esc</kbd>, <kbd>Z</kbd> or <kbd>Backspace</kbd> undo the last point · <kbd>A</kbd> adds a tree · <kbd>F</kbd> or <kbd>0</kbd> resets the zoom · <kbd>T</kbd> sets the last zoom you typed · <kbd>+</kbd> / <kbd>-</kbd> zoom · <kbd>←</kbd> / <kbd>→</kbd> previous / next photo.

## How the height is worked out

The stick and the tree are taken to stand at the same distance from the camera, so one scale (pixels per metre) applies to both:

```
height = (tree length in pixels / stick length in pixels) × reference mark
```

Each length is the straight-line distance between its two points, in the photo's own pixels, so it doesn't depend on how far you've zoomed in. The reference mark is converted to metres first (1 in = 0.0254 m, 1 ft = 0.3048 m, 1 yd = 0.9144 m). Heights are always worked out and kept in metres; **Heights in** only changes how they are shown and what the CSV's `Height` column holds.

The **±** comes only from where the points were placed. Each point is given an uncertainty of `max(0.75, 1.5 / zoom)` photo pixels, where `zoom` is screen pixels per photo pixel when the point was placed or last moved, so zooming in before clicking makes it smaller. The zoom box shows this same `zoom` as a percent: a point placed at 100% gets 1.5 photo pixels, at 150% 1.0, and at 200% or more the least, 0.75. Typing the same percent on each photo therefore gives every point the same uncertainty, whatever the size of the photo or the screen. (Screen pixels are counted the way browsers count them. A high-resolution screen, such as a Retina display, uses 2 or 3 of its own dots for each, which doesn't change the ±.) The two ends of each length combine in quadrature, and the stick's and tree's relative uncertainties combine the same way:

```
± = height × √[ (e₁² + e₂²) / stick² + (e₃² + e₄²) / tree² ]
```

The number of decimals follows the ±, so a height never looks more exact than the points allow: one decimal when the ± is between 0.05 and 0.5 of the unit, two when it is between 0.005 and 0.05, and so on. A small plant might read 23.4 cm (± 0.4 cm) and a tree 6.0 m (± 0.08 m). Heights in m, ft and yd always have at least one decimal, and the finest reading is about 0.1 mm (0.001 in). Zooming in before you place the points makes the ± smaller, and more decimals appear.

The ± doesn't include errors from the setup: a stick nearer to or farther from the camera than the tree, a leaning stick or tree, a top hidden behind the crown, or lens distortion near the edges of the frame. See [Taking the photos](#taking-the-photos).

## What you get out

**CSV** (`tree-heights-<date>.csv`, or `heights-<date>.csv` in object mode), one row per saved tree:

| Column | What it holds |
|---|---|
| `Tree`, `Block`, `Row` | What you typed (`ID`, `Group`, `Row` in object mode). If you've edited the categories, there is one column for the name and one for each category, with your names |
| `Height_m`, `Height_ft` | The height in metres (4 decimals) and in feet (3 decimals), whichever unit you chose |
| `Error_m` | The ± in metres (4 decimals) |
| `Height`, `Error` | The height and its ± in the unit chosen under **Heights in**. These keep more decimals than the screen shows, so round them to suit the ± |
| `Height_unit` | That unit: `m`, `cm`, `mm`, `in`, `ft` or `yd`. For feet and inches it is `ft`, and `Height` is in decimal feet (5 ft 6 in is 5.500) |
| `Status` | `measured`, or `dead_or_removed` (`missing_or_removed` in object mode) |
| `Photo` | The photo's file name |
| `Photo_taken`, `Photo_time_source` | When the photo was taken, as the camera's local time; `camera` if it came from the photo's camera data, `file_date` if from the file's date |
| `Reference`, `Reference_unit`, `Reference_m` | The reference mark as entered, and in metres |
| `Stick_px`, `Tree_px` | The two lengths the height comes from, in photo pixels |
| `Saved_at` | When the row was saved (UTC) |
| `quickmeasure_version` | The version that measured it |

**Session file** (`quickmeasure-session-<date>.json`) holds everything needed to go back to the measurements: the saved list, your categories, and for each photo the position of every point in photo pixels, with its uncertainty. Open it with **Open session**, then add the same photos and the points reappear on them. A point set only goes back onto a photo with the same file name, the same size in pixels and the same capture time from its camera data (or no capture time in either), so a different photo that happens to share a name is left alone.

quickmeasure also keeps your saved list and points in the browser between visits. That copy lives only in that browser on that computer and goes if the browser's site data is cleared, so download the CSV and a session file for anything you need to keep.

## Citing quickmeasure

If you use quickmeasure in your work, please cite it. GitHub's **Cite this repository** button (from [`CITATION.cff`](CITATION.cff)) gives APA and BibTeX versions, or:

> Davis, M. (2026). *quickmeasure: tree heights from photos with a reference stick* (Version 1.1.0) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.24467970 <!-- DOI-1.1.0 -->

<!-- DOI-1.1.0 -->

```bibtex
@software{davis_quickmeasure_2026,
  author    = {Davis, Matthew},
  title     = {quickmeasure: tree heights from photos with a reference stick},
  year      = {2026},
  version   = {1.1.0},
  publisher = {Zenodo},
  doi       = {10.5281/zenodo.24467970},
  url       = {https://github.com/matthewwdavis/quickmeasure}
}
```

That DOI covers every version of quickmeasure and always leads to the newest one on Zenodo. Each archived version also has a DOI of its own, listed under [Versions](#versions) and on Zenodo; give the version number as well, so it's clear which one you used. <!-- DOI-1.1.0 -->

A methods sentence could read: *Tree heights were measured from photographs with quickmeasure v1.1.0 (Davis 2026), which scales each tree's length in pixels by that of a reference stick of known length standing against the trunk.*

## Versions

- **1.1.0** (2026-12-23<!-- DOI-1.1.0 -->): heights in m, cm, mm, in, ft, yd or feet and inches, with decimals that follow the ±; categories you can rename, add and remove; **Remeasure**; a box that shows the zoom as a percent and lets you type it; and a **Reset zoom** button.
- **1.0.0** (2026-11-23, [10.5281/zenodo.24467971](https://doi.org/10.5281/zenodo.24467971)): first public release. Heights are worked out exactly as in the 2026-10-05 version this tool grew out of, which is kept in [`tests/fixtures/`](tests/fixtures/). See [`CHANGELOG.md`](CHANGELOG.md) for what was added.

## For developers

- `index.html` is the source and the app; there is no build step. The fonts in `fonts/` and the drawing in `examples/example_tree.svg` are built into it by `python3 tools/embed_assets.py`, which you only need to run after changing either.
- `node tests/test_measure.mjs` (Node 18 or newer) checks that heights match the 2026-10-05 version on 20,000 random cases, that the CSV's columns are as expected, and that the embedded example and the version numbers are in step.

## Licence

The code is under the [MIT License](LICENSE). This README, the screenshots in `docs/` and the example drawing are under [CC BY 4.0](LICENSE-docs). The Barlow fonts are under the SIL Open Font License 1.1 ([`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)).

## Acknowledgements

quickmeasure was developed with assistance from Claude (Anthropic).
