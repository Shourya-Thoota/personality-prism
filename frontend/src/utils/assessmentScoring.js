const round = (value) => Math.round(value);

const percentagePair = (first, second) => {
  const total = first + second;
  if (total === 0) return { first: 50, second: 50 };
  return {
    first: round((first / total) * 100),
    second: round((second / total) * 100),
  };
};

const confidenceLevel = (margin, isInconclusive) => {
  if (isInconclusive) return 'inconclusive';
  if (margin >= 20) return 'high';
  if (margin >= 10) return 'moderate';
  return 'low';
};

/**
 * Score the four MBTI-style preference pairs without inventing a letter when
 * either side is tied. Callers should not persist a result whose
 * `is_inconclusive` flag is true.
 */
export function scoreMbtiAssessment(questions, answers) {
  const raw = {
    EI: { E: 0, I: 0 },
    SN: { S: 0, N: 0 },
    TF: { T: 0, F: 0 },
    JP: { J: 0, P: 0 },
  };

  questions.forEach((question) => {
    const answer = answers[question.id];
    if (answer === undefined) return;
    const adjusted = answer * question.direction;

    if (question.dimension === 'EI') {
      if (adjusted > 0) raw.EI.E += adjusted;
      if (adjusted < 0) raw.EI.I += Math.abs(adjusted);
    } else if (question.dimension === 'SN') {
      if (adjusted > 0) raw.SN.N += adjusted;
      if (adjusted < 0) raw.SN.S += Math.abs(adjusted);
    } else if (question.dimension === 'TF') {
      if (adjusted > 0) raw.TF.F += adjusted;
      if (adjusted < 0) raw.TF.T += Math.abs(adjusted);
    } else if (question.dimension === 'JP') {
      if (adjusted > 0) raw.JP.P += adjusted;
      if (adjusted < 0) raw.JP.J += Math.abs(adjusted);
    }
  });

  const ei = percentagePair(raw.EI.E, raw.EI.I);
  const sn = percentagePair(raw.SN.N, raw.SN.S);
  const tf = percentagePair(raw.TF.T, raw.TF.F);
  const jp = percentagePair(raw.JP.J, raw.JP.P);
  const dimensions = [
    { key: 'EI', first: raw.EI.E, second: raw.EI.I, firstLetter: 'E', secondLetter: 'I', margin: Math.abs(ei.first - ei.second) },
    { key: 'SN', first: raw.SN.N, second: raw.SN.S, firstLetter: 'N', secondLetter: 'S', margin: Math.abs(sn.first - sn.second) },
    { key: 'TF', first: raw.TF.T, second: raw.TF.F, firstLetter: 'T', secondLetter: 'F', margin: Math.abs(tf.first - tf.second) },
    { key: 'JP', first: raw.JP.J, second: raw.JP.P, firstLetter: 'J', secondLetter: 'P', margin: Math.abs(jp.first - jp.second) },
  ];
  const tiedDimensions = dimensions.filter(
    (dimension) => dimension.first === dimension.second || dimension.margin === 0,
  );
  const answeredValues = questions
    .map((question) => answers[question.id])
    .filter((answer) => answer !== undefined);
  const isInconclusive = answeredValues.length === 0 || tiedDimensions.length > 0;
  const minimumMargin = Math.min(...dimensions.map((dimension) => dimension.margin));
  const personalityType = isInconclusive
    ? null
    : dimensions
        .map((dimension) => (dimension.first > dimension.second ? dimension.firstLetter : dimension.secondLetter))
        .join('');
  const responseStrength = answeredValues.length
    ? answeredValues.reduce((sum, answer) => sum + Math.abs(answer), 0) / answeredValues.length
    : 0;

  return {
    personality_type: personalityType,
    variant: isInconclusive ? null : responseStrength >= 2 ? 'A' : 'T',
    scores: {
      extraversion: ei.first,
      introversion: ei.second,
      intuition: sn.first,
      sensing: sn.second,
      thinking: tf.first,
      feeling: tf.second,
      judging: jp.first,
      perceiving: jp.second,
    },
    answers: questions.map((question) => answers[question.id]),
    is_inconclusive: isInconclusive,
    confidence: {
      level: confidenceLevel(minimumMargin, isInconclusive),
      minimum_margin: minimumMargin,
      tied_dimensions: tiedDimensions.map((dimension) => dimension.key),
    },
  };
}

/**
 * Normalize Enneagram scores by the maximum possible score for each type.
 * This prevents a type represented by seven questions from automatically
 * outranking one represented by six questions.
 */
export function scoreEnneagramAssessment(questions, answers, typeNames = {}) {
  const rawScores = {};
  const counts = {};
  for (let type = 1; type <= 9; type += 1) {
    rawScores[type] = 0;
    counts[type] = 0;
  }

  questions.forEach((question) => {
    const answer = answers[question.id];
    if (answer === undefined) return;
    rawScores[question.type] += answer + 3;
    counts[question.type] += 1;
  });

  const precisePercentages = {};
  const percentages = {};
  Object.keys(rawScores).forEach((type) => {
    const maximum = counts[type] * 6;
    const percentage = maximum > 0 ? (rawScores[type] / maximum) * 100 : 0;
    precisePercentages[type] = percentage;
    percentages[type] = round(percentage);
  });

  const ranked = Object.entries(precisePercentages).sort((a, b) => b[1] - a[1]);
  const topScore = ranked[0]?.[1] ?? 0;
  const secondScore = ranked[1]?.[1] ?? 0;
  // A normalized endorsement gap under one percentage point is below the display
  // quantum (a rounded percent). Declaring a single dominant type from such a gap —
  // or from a pure rounding artifact like 64.49% vs 64.50% — is not meaningful, so
  // every type within TIE_MARGIN of the top precise score is reported as tied.
  const TIE_MARGIN = 1;
  const tiedTypes = ranked
    .filter(([, precise]) => topScore - precise <= TIE_MARGIN)
    .map(([type]) => Number(type));
  const answeredCount = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const isInconclusive = answeredCount === 0 || tiedTypes.length !== 1;
  const margin = Math.max(0, round(topScore - secondScore));
  const dominantType = isInconclusive ? null : tiedTypes[0];

  return {
    test_type: 'enneagram',
    dominant_type: dominantType,
    type_name: dominantType ? typeNames[dominantType] : null,
    type_scores: rawScores,
    percentages,
    is_inconclusive: isInconclusive,
    confidence: {
      level: confidenceLevel(margin, isInconclusive),
      margin,
      tied_types: tiedTypes,
      question_counts: counts,
    },
  };
}

/** Score DISC dimensions and leave the dominant style empty on a top tie. */
export function scoreDiscAssessment(questions, answers, dimensionNames = {}) {
  const scores = { D: 0, I: 0, S: 0, C: 0 };
  const counts = { D: 0, I: 0, S: 0, C: 0 };

  questions.forEach((question) => {
    const answer = answers[question.id];
    if (answer === undefined) return;
    scores[question.dimension] += answer * question.direction;
    counts[question.dimension] += 1;
  });

  const precisePercentages = {};
  const percentages = {};
  Object.keys(scores).forEach((dimension) => {
    const maximum = counts[dimension] * 3;
    let percentage = maximum > 0 ? ((scores[dimension] + maximum) / (maximum * 2)) * 100 : 50;
    if (!Number.isFinite(percentage)) percentage = 50;
    percentage = Math.max(0, Math.min(100, percentage));
    precisePercentages[dimension] = percentage;
    percentages[dimension] = round(percentage);
  });

  const ranked = Object.entries(precisePercentages).sort((a, b) => b[1] - a[1]);
  const topScore = ranked[0]?.[1] ?? 50;
  const secondScore = ranked[1]?.[1] ?? 50;
  // A behavioral-style percentage gap under one point is below the display
  // quantum; styles within that band tie rather than inventing a winner from a
  // rounding artifact.
  const TIE_MARGIN = 1;
  const tiedStyles = ranked
    .filter(([, precise]) => topScore - precise <= TIE_MARGIN)
    .map(([dimension]) => dimension);
  const answeredCount = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const isInconclusive = answeredCount === 0 || tiedStyles.length !== 1;
  const margin = Math.max(0, round(topScore - secondScore));

  return {
    scores,
    percentages,
    dimension_names: dimensionNames,
    dominant_style: isInconclusive ? null : tiedStyles[0],
    is_inconclusive: isInconclusive,
    confidence: {
      level: confidenceLevel(margin, isInconclusive),
      margin,
      tied_styles: tiedStyles,
    },
  };
}

/**
 * Score Big Five (and any -3..3 Likert "dimensional" assessment) with explicit
 * reverse-key handling: each item contributes `answer * direction`, so a
 * reverse-keyed item (direction -1) inverts the response before it is added to
 * its domain total. Percentages map the bounded raw range [-maxRaw, +maxRaw] to
 * [0, 100] and are clamped + NaN-guarded, so a domain with no answers reports 50%.
 */
export function scoreBigFiveAssessment(questions, answers, dimensionNames = {}) {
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

  const percentages = {};
  Object.keys(scores).forEach((dimension) => {
    const count = counts[dimension] || 1;
    const maxRaw = count * 3;
    const raw = scores[dimension];
    let percentage = maxRaw > 0 ? ((raw + maxRaw) / (maxRaw * 2)) * 100 : 50;
    if (!Number.isFinite(percentage)) percentage = 50;
    percentage = Math.max(0, Math.min(100, Math.round(percentage)));
    percentages[dimension] = percentage;
  });

  return { scores, percentages, dimension_names: dimensionNames };
}

function rmseDistance(profile, prototype, dimensionCodes) {
  const squared = dimensionCodes.map((code) => {
    const difference = (profile[code] ?? 50) - (prototype[code] ?? 50);
    return difference * difference;
  });
  return Math.sqrt(squared.reduce((sum, value) => sum + value, 0) / squared.length);
}

/**
 * Score any of the eight Personality Prism Assessment Package frameworks (dimension
 * averaging on this app's existing -3..+3 answer scale, same as
 * scoreBigFiveAssessment) and add nearest-prototype pattern-type matching on
 * top — ported from the Personality Prism Assessment Package's src/scoring.mjs
 * `scoreAssessment()`. Dimensional scores are primary; the matched type is
 * an interpretive summary only, per the package's own framing.
 *
 * This one function is shared by every package-derived test runner (Trait
 * Mosaic, Decision Lens, Emotional Navigation, Goal Momentum, Motive Engine,
 * Social Signature, Adaptive Mindset, Values Compass) — the math is
 * identical across all eight (they share one scoring engine in the source
 * package), so each framework passing its own `dimensions`/`types` here is
 * the "existing pattern," not a case for eight near-duplicate functions.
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