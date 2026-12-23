// Checks that quickmeasure works out heights exactly as the version used to measure the trees did
// (tests/fixtures/tree_height_artifact_2026-10-05.html), and that the repo's copies agree with each other.
//
// Run from the repository root with Node 18 or newer:   node tests/test_measure.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const app = readFileSync("index.html", "utf8");
const original = readFileSync("tests/fixtures/tree_height_artifact_2026-10-05.html", "utf8");

// 1. Pull the height function out of each page and run both on the same points
function extract(html, name) {
  const m = html.match(new RegExp(`function ${name}\\([^)]*\\)\\{[\\s\\S]*?\\n\\}\\n`));
  assert.ok(m, `couldn't find function ${name}`);
  return m[0];
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function load(html) {
  const state = { ref: 3 };
  const fn = new Function("state", "dist", extract(html, "measureTree") + "\nreturn measureTree;")(state, dist);
  return { state, fn };
}
const before = load(original), after = load(app);

// The function's text should be unchanged too
assert.equal(extract(app, "measureTree"), extract(original, "measureTree"), "measureTree's code differs from the original");

// Random points from a fixed seed, so every run checks the same 20,000 cases
let seed = 20261005;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const pt = () => ({ x: rand() * 6000, y: rand() * 4000, e: 0.75 + rand() * 3 });
let checked = 0;
for (let i = 0; i < 20000; i++) {
  const ref = [3, 2, 1.5, 0.3048 * 10, 0.01 * 250, rand() * 5 + 0.1][i % 6];
  before.state.ref = ref; after.state.ref = ref;
  const p = { stick: [pt(), pt()] }, t = { pts: [pt(), pt()] };
  const a = before.fn(p, t), b = after.fn(p, t);
  assert.deepEqual(b, a, `case ${i} gives a different result`);
  if (a) checked++;
}

// A hand-worked case: stick 3 m over 600 px, tree over 1,080 px, so 5.4 m
after.state.ref = 3;
const hand = after.fn({ stick: [{ x: 0, y: 1040, e: 0 }, { x: 0, y: 440, e: 0 }] }, { pts: [{ x: 10, y: 1040, e: 0 }, { x: 10, y: -40, e: 0 }] });
assert.ok(Math.abs(hand.h - 5.4) < 1e-12, `hand-worked case gave ${hand.h}`);

// 2. Height units: the helpers are pulled out of the page in the same way, with numbers written the US way so results don't depend on the computer
const constant = name => {
  const m = app.match(new RegExp(`(?<=\\n)const ${name} = (?:[^\\n]*|\\{[\\s\\S]*?\\n\\});\\n`));
  assert.ok(m, `couldn't find const ${name}`);
  return m[0];
};
const units = new Function(`const FT = ${app.match(/\bFT = ([\d.]+)/)[1]};
  const fmt = (n, d = 1) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  ${["UNITS", "HEIGHT_UNITS", "num", "heightText", "heightUnitOr"].map(constant).join("\n")}
  ${["heightDecimals", "heightParts", "errText", "heightCells"].map(n => extract(app, n)).join("\n")}
  return { UNITS, HEIGHT_UNITS, heightDecimals, heightText, errText, heightCells, heightUnitOr };`)();
assert.deepEqual(units.UNITS, { m: 1, cm: 0.01, mm: 0.001, in: 0.0254, ft: 0.3048, yd: 0.9144 });

// Each menu offers exactly the units the code knows
const menu = id => [...app.match(new RegExp(`<select id="${id}"[\\s\\S]*?</select>`))[0].matchAll(/value="([^"]+)"/g)].map(m => m[1]);
assert.deepEqual(menu("refUnit"), Object.keys(units.UNITS));
assert.deepEqual(menu("heightUnit"), Object.keys(units.HEIGHT_UNITS));

// What a height and its ± (both in metres) look like in each unit
const IN = 0.0254;
for (const [h, err, unit, height, error] of [
  [0.234, 0.004, "cm", "23.4 cm", "0.4 cm"],
  [0.234, 0.004, "mm", "234 mm", "4 mm"],
  [0.234, 0.004, "m", "0.234 m", "0.004 m"],
  [0.234, 0.004, "in", "9.2 in", "0.16 in"],
  [0.234, 0.0004, "cm", "23.40 cm", "0.04 cm"],
  [0.234, 0.0000001, "cm", "23.40 cm", null],            // never finer than about 0.1 mm
  [6.02, 0.08, "m", "6.0 m", "0.08 m"],
  [6.02, 0.05, "m", "6.02 m", "0.05 m"],
  [6.02, 0.9, "m", "6.0 m", "0.9 m"],                    // metres always have one decimal
  [6.02, 0.08, "ft", "19.8 ft", "0.3 ft"],
  [6.02, 0.08, "yd", "6.6 yd", "0.09 yd"],
  [6.02, 0.13, "cm", "602 cm", "13 cm"],
  [0, 0, "m", "0.0 m", "0 m"],
  [67.2 * IN, 0.2 * IN, "ftin", "5 ft 7.2 in", "0.2 in"],
  [71.96 * IN, 0.2 * IN, "ftin", "6 ft 0.0 in", "0.2 in"], // 5 ft 11.96 in: the inches carry over
  [71.96 * IN, 0.02 * IN, "ftin", "5 ft 11.96 in", "0.02 in"],
  [11.96 * IN, 0.2 * IN, "ftin", "1 ft 0.0 in", "0.2 in"],
  [9.21 * IN, 0.2 * IN, "ftin", "9.2 in", "0.2 in"],
]) {
  assert.equal(units.heightText(h, err, unit), height, `${h} m ± ${err} m in ${unit}`);
  if (error) assert.equal(units.errText(err, unit), error, `± ${err} m in ${unit}`);
}
for (let i = 0; i < 20000; i++) {
  const s = units.heightText(rand() * 10, 10 ** (-4 * rand()), "ftin");
  assert.ok(!/ 12(\.0*)? in$/.test(s), `inches weren't carried over: ${s}`);
}

// CSV cells for a small plant: Height_m, Height_ft, Error_m, Height, Error, Height_unit
const plant = { h: 0.23412, err: 0.00391 };
assert.deepEqual(units.heightCells(plant, "cm"), ["0.2341", "0.768", "0.0039", "23.41", "0.39", "cm"]);
assert.deepEqual(units.heightCells(plant, "ftin"), ["0.2341", "0.768", "0.0039", "0.768", "0.013", "ft"]);
assert.deepEqual(units.heightCells({ h: 1234.5, err: 0.0000001 }, "mm"), ["1234.5000", "4050.197", "0.0000", "1234500.0", "0.0", "mm"]);
assert.match(app, /"Height_m", "Height_ft", "Error_m", "Height", "Error", "Height_unit", "Status"/);

// Units missing from older files, or unknown, fall back to metres
for (const u of [undefined, null, "", "furlong", "toString", 3]) assert.equal(units.heightUnitOr(u), "m");
assert.equal(units.heightUnitOr("ftin"), "ftin");

// 3. Fields: the name, then the categories. `page` runs the page's own CSV and session-reading code on a state given here.
const fieldNames = ["readFields", "checkName", "treeField", "heightCells", "wallClock", "rows", "toCSV"];
const page = new Function("state", `const FT = ${app.match(/\bFT = ([\d.]+)/)[1]}, VERSION = "test";
  ${["UNITS", "HEIGHT_UNITS", "WORDS", "W", "FIELD_WORDS", "labelIn", "cleanName", "csvColumns", "num"].map(constant).join("\n")}
  ${fieldNames.map(n => extract(app, n)).join("\n")}
  return { WORDS, ${fieldNames.join(", ")} };`);
const usual = () => [{ key: "name", label: "" }, { key: "block", label: "" }, { key: "row", label: "" }];
// An entry as versions 1.0.0 and 1.1.0 before categories saved it
const old = { id: "a1", name: "p1", block: "3", row: "7, north", h: 5.4, err: 0.03, ref: 3, refVal: 3, refUnit: "m", stickPx: 375, treePx: 675,
  photo: "a.jpg", taken: Date.UTC(2026, 9, 5, 12), takenSrc: "exif", at: "2026-10-05T12:00:00.000Z", version: "1.0.0" };
const make = (over = {}) => { const st = { mode: "tree", heightUnit: "m", saved: [old], draft: {}, fields: usual(), ...over }; return { st, ...page(st) }; };
const header = p => p.toCSV().split("\n")[0];

// With nothing changed the header is, byte for byte, the one R scripts already read
const fixed = "Height_m,Height_ft,Error_m,Height,Error,Height_unit,Status,Photo,Photo_taken,Photo_time_source,Reference,Reference_unit,Reference_m,Stick_px";
assert.equal(header(make()), `Tree,Block,Row,${fixed},Tree_px,Saved_at,quickmeasure_version`);
assert.equal(header(make({ mode: "object" })), `ID,Group,Row,${fixed},Object_px,Saved_at,quickmeasure_version`);
const tail = "5.4000,17.717,0.0300,5.4000,0.0300,m,measured,a.jpg,2026-10-05 12:00:00,camera,3,m,3.0000,375.0,675.0,2026-10-05T12:00:00.000Z,1.0.0";
assert.equal(make().toCSV().split("\n")[1], `p1,3,"7, north",${tail}`);

// Name field renamed, Row removed, a category added: the same columns in both modes, apart from Block, which wasn't renamed
const custom = [{ key: "name", label: "Plant" }, { key: "block", label: "" }, { key: "cat_ab12", label: "Genotype, line" }];
const own = make({ fields: custom, saved: [{ ...old, cat_ab12: "WT" }, { id: "b", name: "p2", dead: true, h: null, at: "x", version: "y" }] });
assert.equal(header(own), `Plant,Block,"Genotype, line",${fixed},Tree_px,Saved_at,quickmeasure_version`);
assert.equal(own.toCSV().split("\n")[1], `p1,3,WT,${tail}`);
assert.equal(own.toCSV().split("\n")[2], `p2,,,,,,,,,dead_or_removed,,,,,,,,,x,y`);
assert.equal(header(make({ fields: custom, mode: "object" })), `Plant,Group,"Genotype, line",${fixed},Object_px,Saved_at,quickmeasure_version`);

// Names that can and can't be used
const { checkName, readFields, WORDS } = make();
const check = (name, key = "", fields = usual(), mode = "tree") => checkName(name, key, fields, WORDS[mode]);
assert.deepEqual(check("Genotype"), { label: "Genotype" });
assert.deepEqual(check("Plot", "block"), { label: "Plot" });
assert.deepEqual(check("block", "block"), { label: "block" });                        // its own name in other letters
assert.deepEqual(check("Block", "block", [usual()[0], { key: "block", label: "Plot" }]), { label: "" }); // back to following the mode
assert.deepEqual(check("Block", "block", usual(), "object"), { label: "Block" });     // the other mode's word is a name of its own
assert.deepEqual(check("Block", "block", [...usual(), { key: "cat_a", label: "Group" }]), { label: "Block" });
for (const name of ["", "Tree", "tree", "ROW", "Height_m", "height_M", "Height", "Status", "Tree_px", "Object_px", "Photo", "quickmeasure_version", ...fixed.split(",")])
  assert.ok(check(name).problem, `${name} should be refused`);
assert.match(check("row", "block").problem, /already in use/);
assert.match(check("Group").problem, /what Block is called when measuring objects/);
assert.match(check("Tree", "", usual(), "object").problem, /what ID is called when measuring trees/);

// Stored fields: none in older data, kept as they are in newer data, and made usable if a file was changed by hand
assert.deepEqual(readFields(undefined), usual());
assert.deepEqual(readFields(usual()), usual());
assert.deepEqual(readFields(custom), custom);
assert.deepEqual(readFields([{ key: "name", label: "" }]), [{ key: "name", label: "" }]);
assert.deepEqual(readFields([{ key: "block", label: "Block" }]), [{ key: "name", label: "" }, { key: "block", label: "Block" }]);
assert.deepEqual(readFields([null, { key: "h", label: "x" }, { key: "__proto__", label: "x" }, { key: "cat_a", label: " A  b " }, { key: "cat_a", label: "C" }, { key: "cat_b", label: "a B" }, { key: "cat_c" }, { key: "row", label: 5 }]),
  [{ key: "name", label: "" }, { key: "cat_a", label: "A b" }, { key: "cat_b", label: "Category 2" }, { key: "cat_c", label: "Category 3" }, { key: "row", label: "" }]);

// A new sample starts with the last values used; a saved one shows only its own, also in a category added later
const carry = make({ fields: custom, last_block: "9", last_cat_ab12: "mut" });
assert.equal(carry.treeField({}, {}, "cat_ab12"), "mut");
assert.equal(carry.treeField({}, { savedId: "a1" }, "cat_ab12"), "");
assert.equal(carry.treeField({}, { savedId: "a1", block: null }, "block"), "3");

// 4. The zoom box: what's typed, what's shown, the limits and the list
const zoom = new Function(`const MAXS = ${app.match(/\bMAXS = ([\d.]+)/)[1]};
  const fmt = (n, d = 1) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  ${["clamp", "clampZoom", "placeErr", "ZOOMS", "pctText", "parsePct", "zoomChoices"].map(n => n === "ZOOMS" ? `const ZOOMS = ${app.match(/\bZOOMS = (\[[^\]]*\])/)[1]};` : constant(n)).join("\n")}
  return { clampZoom, placeErr, pctText, parsePct, zoomChoices };`)();
for (const [text, s] of [["150", 1.5], ["150%", 1.5], [" 150 % ", 1.5], ["37,5", 0.375], ["37.5%", 0.375], [".5", 0.005], ["200.", 2], ["0", 0],
  ["", null], ["%", null], ["abc", null], ["-50", null], ["1e3", null], ["1.2.3", null], ["50%%", null], ["12px", null]]) assert.equal(zoom.parsePct(text), s, `typed “${text}”`);
for (const [s, shown, exact] of [[0.2344, "23%", "23.4%"], [0.23449, "23%", "23.4%"], [1.5, "150%", "150%"], [0.375, "38%", "37.5%"], [0.0825, "8.3%", "8.3%"], [0.09, "9.0%", "9.0%"], [0.0996, "10%", "10%"], [24, "2400%", "2400%"]]) {
  assert.equal(zoom.pctText(s), shown); assert.equal(zoom.pctText(s, true), exact);
}
assert.deepEqual([0.01, 0.1, 1.5, 24, 90].map(s => zoom.clampZoom(s, 0.2)), [0.1, 0.1, 1.5, 24, 24]);
assert.deepEqual(zoom.zoomChoices(0, 0.2), [0, 0.25, 0.5, 1, 2, 4]);
assert.deepEqual(zoom.zoomChoices(1.5, 1.2), [1.5, 0, 1, 2, 4]);         // 25% and 50% are below half the fitted view
assert.deepEqual(zoom.zoomChoices(2, 0.2), [2, 0, 0.25, 0.5, 1, 4]);     // not listed twice
// The percent is the zoom in the uncertainty: 100% gives 1.5 photo pixels, 200% and above the least, 0.75
assert.deepEqual(["50", "100", "150", "199", "200", "400"].map(t => zoom.placeErr({ view: { s: zoom.parsePct(t) } })), [3, 1.5, 1, 1.5 / 1.99, 0.75, 0.75]);

// 5. The example drawing inside the page is the same as examples/example_tree.svg
const svg = readFileSync("examples/example_tree.svg", "utf8").replace(/\n$/, "");
const inPage = app.match(/const EXAMPLE_SVG = `([\s\S]*?)`;/)[1];
assert.equal(inPage, svg, "the example drawing in index.html is out of date: run python3 tools/embed_assets.py");

// 6. The version is the same in the app and in CITATION.cff. Between releases the app can be ahead: CITATION.cff then still
//    describes the last release, and CHANGELOG.md must list the app's version as unreleased.
const version = app.match(/const VERSION = "([^"]+)"/)[1];
const cff = readFileSync("CITATION.cff", "utf8").match(/^version: "?([^"\n]+)"?$/m)[1];
const unreleased = readFileSync("CHANGELOG.md", "utf8").includes(`## ${version} (unreleased)\n`);
if (!unreleased) assert.equal(cff, version, "CITATION.cff and index.html give different versions");

console.log(`ok: ${checked} heights identical to the 2026-10-05 version; height units, categories, CSV and zoom box as expected; example drawing in step; version ${version}${unreleased ? ` (unreleased; CITATION.cff has ${cff})` : " in step"}`);
