function rmseDistance(profile, prototype, dimensionCodes) {
  const squared = dimensionCodes.map((code) => {
    const difference = (profile[code] ?? 50) - (prototype[code] ?? 50);
    return difference * difference;
  });
  return Math.sqrt(squared.reduce((sum, value) => sum + value, 0) / squared.length);
}

/**
 * Score any of the eight current Personality Prism frameworks (dimension
 * averaging on this app's -3..+3 answer scale) and add nearest-prototype
 * pattern-type matching on top — ported from the Personality Prism Assessment
 * Package's src/scoring.mjs `scoreAssessment()`. Dimensional scores are
 * primary; the matched type is an interpretive summary only, per the package's
 * own framing.
 *
 * This one function is shared by every current test runner (Trait Mosaic,
 * Decision Lens, Emotional Navigation, Goal Momentum, Motive Engine, Social
 * Signature, Adaptive Mindset, Values Compass) — the math is identical across
 * all eight (they share one scoring engine in the source package), so each
 * framework passing its own `dimensions`/`types` here is the "existing
 * pattern," not a case for eight near-duplicate functions.
 *
 * `dimensions` is a map of code -> { name, ... } (dimension metadata);
 * `types` is an array of { id, name, prototype: { code: number, ... }, ... }.
 * Primary/secondary type matching only runs when every dimension has a
 * score — an incomplete or all-neutral response set still returns dimension
 * percentages with confidence: 'insufficient-data' and no type match.
 */
export function scoreDimensionalAssessment(questions, answers, dimensions, types) {
  const scores = {};
  const counts = {};
  questions.forEach((question) => {
    const dimension = question.dimension;
    if (!dimension) return;
    if (scores[dimension] === undefined) {
      scores[dimension] = 0;
      counts[dimension] = 0;
    }
    const ans = answers[question.id];
    if (ans === undefined || ans === null || Number.isNaN(ans)) return;
    scores[dimension] += ans * (question.direction ?? 1);
    counts[dimension] += 1;
  });

  const dimensionCodes = Object.keys(dimensions);
  const percentages = {};
  dimensionCodes.forEach((dimension) => {
    const count = counts[dimension] || 0;
    if (count === 0) return;
    const maxRaw = count * 3;
    const raw = scores[dimension] || 0;
    let percentage = maxRaw > 0 ? ((raw + maxRaw) / (maxRaw * 2)) * 100 : 50;
    if (!Number.isFinite(percentage)) percentage = 50;
    percentages[dimension] = Math.max(0, Math.min(100, Math.round(percentage)));
  });

  const dimensionNames = Object.fromEntries(
    dimensionCodes.map((code) => [code, dimensions[code].name])
  );

  const canClassify = dimensionCodes.every((code) => Number.isFinite(percentages[code]));
  let primaryType = null;
  let secondaryType = null;
  let blended = false;
  let confidence = 'insufficient-data';
  let matchSeparation = null;
  let rankedMatches = [];

  if (canClassify) {
    rankedMatches = types
      .map((type) => ({
        id: type.id,
        name: type.name,
        distance: Math.round(rmseDistance(percentages, type.prototype, dimensionCodes) * 100) / 100,
      }))
      .sort((a, b) => a.distance - b.distance);

    primaryType = types.find((type) => type.id === rankedMatches[0]?.id) ?? null;
    secondaryType = types.find((type) => type.id === rankedMatches[1]?.id) ?? null;
    matchSeparation = rankedMatches.length > 1
      ? Math.round((rankedMatches[1].distance - rankedMatches[0].distance) * 100) / 100
      : null;

    if (matchSeparation == null || matchSeparation >= 8) {
      confidence = 'clear-profile-match';
    } else if (matchSeparation >= 4) {
      confidence = 'moderate-profile-match';
    } else {
      confidence = 'blended-profile-match';
      blended = true;
    }
  }

  return {
    scores,
    percentages,
    dimension_names: dimensionNames,
    primaryType,
    secondaryType,
    blended,
    confidence,
    matchSeparation,
    rankedMatches,
  };
}
