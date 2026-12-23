# Changelog

## 1.1.0 (2026-12-23)

Archived on Zenodo: https://doi.org/10.5281/zenodo.25575838

For small plants as well as trees: heights can be shown in other units, with finer readings. Samples can be measured again without starting over, the categories are yours to choose, and the zoom can be set to an exact percent. Heights are worked out exactly as before, and always kept in metres.

- **Heights in** sets the unit heights are shown in: m, cm, mm, in, ft, yd, or feet and inches together. It is separate from the reference mark's unit, can be changed at any time, and is remembered in the browser and in session files. Lists and session files from 1.0.0 open in metres.
- The reference mark can also be entered in mm, in or yd.
- The number of decimals follows the ±, so a small plant reads 23.4 cm rather than 0.2 m. The ± has one or two figures, in the same unit.
- The smaller line under the height gives feet or inches beside a metric height, and metres or centimetres beside the others.
- CSV: three new columns after `Error_m`: `Height`, `Error` and `Height_unit`, in the chosen unit (decimal feet for feet and inches). `Height_m`, `Height_ft` and `Error_m` stay where they were, with more decimals (4, 3 and 4).
- "Changed since it was saved" now notices any change in the height. It used to ignore changes under 5 mm.
- While a unit menu is selected, keys such as the arrows and F change the menu only, not the photo.
- **Remeasure**, under the height and on each measured row of the saved list, takes off a sample's base and top so you can click them again. The stick, the name and the categories stay, and the saved height is replaced only when you save again. Undo, Esc or **Put the old points back** cancels it; so does closing the page before both new points are placed.
- **Edit categories**: Block and Row can be renamed or removed, and any number of categories added. The name field (Tree or ID) always stays, but can be renamed. The boxes, saved list, CSV headers and session files follow. Removing a category that saved samples have values in asks first, then deletes those values.
- With the categories left as they are, the CSV still has its `Tree`, `Block` and `Row` columns. Lists and session files without categories of their own open with Block and Row.
- A saved sample no longer picks up the last Block or Row typed for another one after a dead or missing record.
- **Reset zoom** replaces the **Fit** button. It lights up once the photo is zoomed or moved, and the 0 key does the same as F.
- A **zoom box** between **−** and **+** shows the zoom as a percent. Click it to type one, or pick one from its list. 100% is one photo pixel per screen pixel, the same zoom the ± is worked out from, so the same percent on every photo gives each point the same uncertainty.
- Photos still open showing the whole of them. The last zoom typed or picked is remembered in the browser: T, or the first line of the list, sets it again on any photo.
- On narrow screens the toolbar's last two buttons read **Undo** and **Clear**, to make room for the zoom box.

## 1.0.0 (2026-11-23)

Archived on Zenodo: https://doi.org/10.5281/zenodo.24467971

First public release. It is the tree-height app used to measure trees on 2026-10-05 (kept as `tests/fixtures/tree_height_artifact_2026-10-05.html`). Heights are worked out exactly as in that version, and `tests/test_measure.mjs` checks that on 20,000 random cases.

Changes from that version:

- Runs on its own: a normal browser download for the CSV, the fonts built into the file so it works offline, and no outside requests.
- Fuller CSV: the height column is `Height_m` (it was labelled `Phenotype`), and each row also has the height in feet, the ± error, a status, the photo's file name and capture time, the reference as entered and in metres, the stick's and tree's lengths in pixels, when it was saved, and the quickmeasure version.
- Session files: **Save session** writes every point placed, on every photo, to a `.json` file; **Open session** reads it back, and the points come back when the same photos are added again. Points are also kept in the browser between visits.
- The reference mark can be entered in m, cm or ft.
- **Measuring: Trees / Objects** switches the wording, so it reads naturally for anything upright. In object mode the ID fields are ID, Group and Row.
- **Try an example** loads a drawing of a tree 5.4 m tall with a 3 m reference mark, to practise on.
- A footer with the version and how to cite it.
