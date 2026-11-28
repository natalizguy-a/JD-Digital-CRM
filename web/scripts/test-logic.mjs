// Unit tests for the CRM's pure logic (scoring, funnel, CPL, Overpass mapping, CSV, diff).
import assert from "node:assert";
import { scoreLead, cpl, funnel, osmToLead, toCSV, parseCSV, lineDiff, STAGES } from "../src/lib/core.js";
import { buildQuery } from "../src/lib/osm-query.js";

assert.equal(scoreLead({ need: 4, budget: 2, city: "Cambridge" }), 9);
assert.equal(scoreLead({ need: 9, budget: 9, city: "Somerville" }), 9, "clamped need 4 + budget 3 + Boston area 2");
assert.equal(scoreLead({ need: 1, budget: 0, city: "Worcester" }), 1);
assert.equal(cpl(420, 21), 20);
assert.equal(cpl(100, 0), null, "no leads -> no CPL (never guess)");
const f = funnel([{ stage: "new" }, { stage: "contacted" }, { stage: "proposal" }, { stage: "won" }, { stage: "lost" }]);
assert.deepEqual(f.steps.map((s) => s.count), [5, 3, 3, 2, 2, 1]);
assert.equal(f.steps[1].conversion, 60);
assert.equal(f.lost, 1);
const lead = osmToLead({ type: "node", id: 42, tags: { name: "Fresh Pond Camp", "addr:housenumber": "10", "addr:street": "Main St", website: "https://x.org" } }, "Cambridge", "camp");
assert.deepEqual([lead.organization, lead.address, lead.city, lead.osm_id, lead.segment, lead.stage], ["Fresh Pond Camp", "10 Main St", "Cambridge", "node/42", "camp", "new"]);
const csv = toCSV([{ organization: 'Acme, "Inc"', notes: "line1\nline2" }], ["organization", "notes"]);
assert.deepEqual(parseCSV(csv), [{ organization: 'Acme, "Inc"', notes: "line1\nline2" }]);
const d = lineDiff("a\nb\nc", "a\nB\nc");
assert.deepEqual(d.map((x) => x.type + x.text), [" a", "-b", "+B", " c"]);
assert.ok(buildQuery("Cambridge", "camps").includes('leisure"="summer_camp"](42.352,-71.161,42.404,-71.064)'));
assert.throws(() => buildQuery("Cambridge\"];out;", "camps"), /Unknown town/);
assert.equal(STAGES.length, 7);
console.log("All logic tests passed.");
