// Run: node scripts/audit/aqi-data-integrity-test.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const source = fs.readFileSync('src/data/air-quality-registry.ts', 'utf8');
const out = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }, reportDiagnostics: true });
assert.equal((out.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error).length, 0);
const moduleExports = {};
vm.runInNewContext(out.outputText, { exports: moduleExports, module: { exports: moduleExports }, Math, Number, Date, RangeError });
const calculate = moduleExports.calculateUsAqi;
for (const [pm, expected] of [[0,0],[9,50],[9.1,51],[35.4,100],[35.5,101],[55.4,150],[55.5,151],[125.4,200],[125.5,201],[225.4,300],[225.5,301],[325.4,500],[425.4,699]]) {
  assert.equal(calculate(pm, 0).aqi, expected, 'PM2.5 '+pm);
}
assert.equal(calculate(0,604).aqi,500);
assert.ok(calculate(0,700).aqi>500);
assert.throws(()=>calculate(NaN,10), /finite non-negative/);
assert.throws(()=>calculate(-1,10), /finite non-negative/);
const route = fs.readFileSync('src/app/api/environmental-monitoring/air-pollution/route.ts','utf8');
const page = fs.readFileSync('src/app/environmental-monitoring/air-pollution/page.tsx','utf8');
assert.match(route,/domains=cams_global/);
assert.match(route,/status: 503/);
assert.match(route,/coverageStatus/);
assert.doesNotMatch(route,/getInitialAirQualitySnapshot|\?\? 25\.0|\?\? 42\.0|\|\| regionalUnits\[0\]/);
assert.doesNotMatch(page,/makeDeficientRecord|localStorage|getInitialAirQualitySnapshot/);
assert.match(page,/json\.isLiveTelemetry !== true/);
console.log('AQI calculation boundaries and source-level integrity guards passed.');
