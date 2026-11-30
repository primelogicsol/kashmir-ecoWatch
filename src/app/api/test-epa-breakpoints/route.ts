import { NextResponse } from 'next/server';
import { calculateUsAqi, calculateEpaNowcast } from '@/data/air-quality-registry';

export async function GET() {
  const testCases = [
    { conc: 9.0,   expected: 50,  desc: 'Good Upper Bound' },
    { conc: 35.4,  expected: 100, desc: 'Moderate Upper Bound' },
    { conc: 55.4,  expected: 150, desc: 'USG Upper Bound' },
    { conc: 125.4, expected: 200, desc: 'Unhealthy Upper Bound' },
    { conc: 225.4, expected: 300, desc: 'Very Unhealthy Upper Bound' },
    { conc: 225.5, expected: 301, desc: 'Hazardous Lower Bound' },
    { conc: 300.0, expected: 449, desc: 'Hazardous Mid-Point' },
    { conc: 325.4, expected: 500, desc: 'Hazardous Upper Bound / Max AQI' },
    { conc: 352.1, expected: 553, desc: 'Extrapolated (Srinagar NowCast)' },
    { conc: 500.4, expected: 849, desc: 'Extrapolated High Concentration' },
  ];

  const results = testCases.map((tc) => {
    const res = calculateUsAqi(tc.conc, null);
    return {
      conc: tc.conc,
      expected: tc.expected,
      actualAqi: res.aqi,
      category: res.category,
      isExtrapolated: res.isExtrapolated,
      passed: res.aqi === tc.expected,
      desc: tc.desc,
    };
  });

  const allBreakpointsPassed = results.every((r) => r.passed);

  // NowCast verification tests
  const nowcastMissingRecent = calculateEpaNowcast([100, null, null, 80, 70, 60]);
  const nowcastValid = calculateEpaNowcast([352.1, 350.0, null, 340.0]);
  const nowcastAqi = calculateUsAqi(352.1, null);

  const nowcastPassed =
    nowcastMissingRecent.valid === false &&
    nowcastMissingRecent.nowcastConc === null &&
    nowcastValid.valid === true &&
    nowcastValid.nowcastConc !== null &&
    nowcastAqi.aqi === 553;

  return NextResponse.json({
    allPassed: allBreakpointsPassed && nowcastPassed,
    allBreakpointsPassed,
    nowcastPassed,
    breakpointResults: results,
    nowcastMissingRecent,
    nowcastValid,
    nowcastAqi,
  });
}
