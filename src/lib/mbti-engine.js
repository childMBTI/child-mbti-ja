/**
 * Child MBTI Engine v2.0 - Weighted Scoring & Bayesian Type Determination
 *
 * Features:
 * - Per-question discrimination weights
 * - Age-adjusted scoring (6-8, 9-12, 13-16)
 * - Cross-dimension influence
 * - 5-point Likert scale support (backward compatible with binary)
 * - Bayesian 16-type probability distribution
 * - Per-dimension confidence levels
 * - Response pattern validation
 * - Test-retest stability tracking
 *
 * @module mbti-engine
 */

// ============================================================
// SECTION 1: CONFIGURATION
// ============================================================

/**
 * Per-question discrimination weight.
 * Higher = better at distinguishing the target dimension.
 *   Core construct items:  1.3 – 1.5
 *   Standard items:        1.0 – 1.2
 *   Confounded items:      0.6 – 0.9
 */
const QUESTION_WEIGHTS = {
  // E/I (Q1-6)
  1:  1.5,  // Social preference – core E/I indicator
  2:  1.3,  // Energy recharging – core
  3:  1.2,  // Social initiative
  4:  1.0,  // Activity preference (partial confound with age)
  5:  0.6,  // Communication mode (generation/habit effect)
  6:  1.4,  // Classroom participation – directly observable

  // S/N (Q7-12)
  7:  1.5,  // Learning style – core S/N
  8:  1.3,  // Problem-solving approach
  9:  1.0,  // Conversation topics
  10: 0.8,  // Travel preference (adventure ≠ intuition)
  11: 1.2,  // Task approach (partial J/P overlap)
  12: 0.7,  // Genre preference (strongly age-dependent)

  // T/F (Q13-18)
  13: 1.5,  // Decision criteria – core T/F
  14: 1.3,  // Response to others' mistakes
  15: 1.2,  // Conflict mediation
  16: 1.1,  // Helping style
  17: 0.8,  // Evaluation of others (social desirability bias)
  18: 1.4,  // Group decision values

  // J/P (Q19-24)
  19: 1.5,  // Daily pattern – core J/P
  20: 1.4,  // Incomplete-task anxiety – core emotional response
  21: 0.8,  // Plan importance (high overlap with Q19)
  22: 0.9,  // Trip planning (overlaps Q19)
  23: 1.2,  // Project execution style
  24: 1.3,  // Decision closure vs openness
};

/**
 * Maps each question ID → primary dimension and trait polarity.
 * first  = trait for likertValue < 0  (option A)
 * second = trait for likertValue > 0  (option B)
 */
const DIMENSION_MAP = {
  1:  { dim: 'EI', first: 'E', second: 'I' },
  2:  { dim: 'EI', first: 'E', second: 'I' },
  3:  { dim: 'EI', first: 'E', second: 'I' },
  4:  { dim: 'EI', first: 'E', second: 'I' },
  5:  { dim: 'EI', first: 'E', second: 'I' },
  6:  { dim: 'EI', first: 'E', second: 'I' },
  7:  { dim: 'SN', first: 'S', second: 'N' },
  8:  { dim: 'SN', first: 'S', second: 'N' },
  9:  { dim: 'SN', first: 'S', second: 'N' },
  10: { dim: 'SN', first: 'S', second: 'N' },
  11: { dim: 'SN', first: 'S', second: 'N' },
  12: { dim: 'SN', first: 'S', second: 'N' },
  13: { dim: 'TF', first: 'T', second: 'F' },
  14: { dim: 'TF', first: 'T', second: 'F' },
  15: { dim: 'TF', first: 'T', second: 'F' },
  16: { dim: 'TF', first: 'T', second: 'F' },
  17: { dim: 'TF', first: 'T', second: 'F' },
  18: { dim: 'TF', first: 'T', second: 'F' },
  19: { dim: 'JP', first: 'J', second: 'P' },
  20: { dim: 'JP', first: 'J', second: 'P' },
  21: { dim: 'JP', first: 'J', second: 'P' },
  22: { dim: 'JP', first: 'J', second: 'P' },
  23: { dim: 'JP', first: 'J', second: 'P' },
  24: { dim: 'JP', first: 'J', second: 'P' },
};

/**
 * Age-specific weight overrides.
 * When a question's validity varies by developmental stage.
 */
const AGE_ADJUSTMENTS = {
  5:  { '6-8': 0.3, '9-12': 0.5, '13-16': 0.8 },
  12: { '6-8': 0.4, '9-12': 0.7, '13-16': 1.2 },
  13: { '6-8': 0.7, '9-12': 1.3, '13-16': 1.5 },
  17: { '6-8': 0.5, '9-12': 0.8, '13-16': 1.0 },
};

/**
 * Cross-dimension influence.
 * Some questions partially measure a secondary dimension.
 */
const CROSS_DIMENSION = {
  11: { secondaryDim: 'JP', weight: 0.4, mapping: { S: 'J', N: 'P' } },
  8:  { secondaryDim: 'JP', weight: 0.3, mapping: { S: 'J', N: 'P' } },
  6:  { secondaryDim: 'TF', weight: 0.3, mapping: { E: 'T', I: 'F' } },
};

/**
 * Population base-rate priors for Bayesian estimation.
 * Source: MBTI Manual, 4th Edition (approximate global averages).
 */
const TYPE_PRIORS = {
  ISTJ: 0.116, ISFJ: 0.138, INFJ: 0.015, INTJ: 0.021,
  ISTP: 0.054, ISFP: 0.088, INFP: 0.044, INTP: 0.033,
  ESTP: 0.043, ESFP: 0.085, ENFP: 0.081, ENTP: 0.032,
  ESTJ: 0.087, ESFJ: 0.122, ENFJ: 0.025, ENTJ: 0.018,
};

const DIMENSIONS = ['EI', 'SN', 'TF', 'JP'];

// ============================================================
// SECTION 2: MAIN ENTRY POINT
// ============================================================

/**
 * Calculate MBTI type with full analysis.
 *
 * @param {Array} answers - Answer objects.
 *   New Likert: { questionId, likertValue: -2|-1|0|1|2, responseTime? }
 *   Legacy binary: { questionId, choice: 'A'|'B', type: 'E'|'I'|..., category: 'E/I'|... }
 * @param {number} [age=10] - Child's age (6-16).
 * @returns {Object} Comprehensive MBTI result.
 */
export function calculateMBTI(answers, age = 10) {
  const ageGroup = getAgeGroup(age);
  const normalized = normalizeAnswers(answers);
  const dimScores = calculateDimensionScores(normalized, ageGroup);
  const consistency = calculateConsistency(normalized);

  // Build per-dimension result
  const dimensions = {};
  for (const dim of DIMENSIONS) {
    const score = dimScores[dim].normalized;
    const cons = consistency[dim];
    const conf = getConfidence(score, cons);

    dimensions[dim] = {
      score,                                       // -1.0 ~ +1.0
      letter: score <= 0 ? dim[0] : dim[1],        // winning trait
      percentage: Math.round(50 + Math.abs(score) * 50),
      confidence: conf,
      consistency: Math.round(cons * 100),
      raw: { first: dimScores[dim].first, second: dimScores[dim].second },
    };
  }

  const mbtiType =
    dimensions.EI.letter +
    dimensions.SN.letter +
    dimensions.TF.letter +
    dimensions.JP.letter;

  const topTypes = bayesianTypeProbabilities(dimensions);
  const validation = validateResponses(normalized);

  const avgCons =
    DIMENSIONS.reduce((s, d) => s + consistency[d], 0) / DIMENSIONS.length;

  return {
    mbtiType,
    dimensions,
    topTypes: topTypes.slice(0, 5),
    reliability: {
      level: avgCons >= 0.7 ? 'high' : avgCons >= 0.4 ? 'moderate' : 'low',
      consistencyScore: Math.round(avgCons * 100),
      warnings: validation.warnings,
    },
    // Legacy-compatible flat scores for backward compat
    scores: {
      E: Math.round(dimScores.EI.first * 10) / 10,
      I: Math.round(dimScores.EI.second * 10) / 10,
      S: Math.round(dimScores.SN.first * 10) / 10,
      N: Math.round(dimScores.SN.second * 10) / 10,
      T: Math.round(dimScores.TF.first * 10) / 10,
      F: Math.round(dimScores.TF.second * 10) / 10,
      J: Math.round(dimScores.JP.first * 10) / 10,
      P: Math.round(dimScores.JP.second * 10) / 10,
    },
    age,
    ageGroup,
    engineVersion: '2.0',
  };
}

// ============================================================
// SECTION 3: SCORING
// ============================================================

function getAgeGroup(age) {
  if (typeof age !== 'number' || isNaN(age) || age < 6) return '6-8';
  if (age <= 8) return '6-8';
  if (age <= 12) return '9-12';
  return '13-16';
}

/**
 * Convert legacy binary answers to Likert format.
 */
function normalizeAnswers(answers) {
  return answers.map((ans) => {
    if (ans.likertValue !== undefined) return ans;

    // Legacy: { questionId, choice, type, category }
    const dimInfo = DIMENSION_MAP[ans.questionId];
    if (!dimInfo) return { ...ans, likertValue: 0 };

    const isFirst = ans.type === dimInfo.first;
    return { ...ans, likertValue: isFirst ? -2 : 2 };
  });
}

/**
 * Calculate weighted raw scores per dimension.
 */
function calculateDimensionScores(answers, ageGroup) {
  const scores = {};
  for (const dim of DIMENSIONS) {
    scores[dim] = { first: 0, second: 0, maxPossible: 0, normalized: 0 };
  }

  for (const ans of answers) {
    const qId = ans.questionId;
    const dimInfo = DIMENSION_MAP[qId];
    if (!dimInfo) continue;

    let weight = QUESTION_WEIGHTS[qId] ?? 1.0;
    if (AGE_ADJUSTMENTS[qId]?.[ageGroup] !== undefined) {
      weight = AGE_ADJUSTMENTS[qId][ageGroup];
    }

    const likert = ans.likertValue ?? 0;
    const absLikert = Math.abs(likert);

    // Primary dimension
    if (likert < 0) {
      scores[dimInfo.dim].first += absLikert * weight;
    } else if (likert > 0) {
      scores[dimInfo.dim].second += absLikert * weight;
    }
    scores[dimInfo.dim].maxPossible += 2 * weight;

    // Cross-dimension influence
    const cross = CROSS_DIMENSION[qId];
    if (cross && likert !== 0) {
      const primaryTrait = likert < 0 ? dimInfo.first : dimInfo.second;
      const secondaryTrait = cross.mapping[primaryTrait];
      if (secondaryTrait) {
        const sDim = cross.secondaryDim;
        if (secondaryTrait === sDim[0]) {
          scores[sDim].first += absLikert * cross.weight;
        } else {
          scores[sDim].second += absLikert * cross.weight;
        }
        scores[sDim].maxPossible += 2 * cross.weight;
      }
    }
  }

  // Normalize each dimension → -1.0 ~ +1.0
  for (const dim of DIMENSIONS) {
    const { first, second } = scores[dim];
    const total = first + second;
    if (total === 0) {
      scores[dim].normalized = 0;
    } else {
      // negative = first trait dominant, positive = second trait dominant
      scores[dim].normalized = Math.max(
        -1,
        Math.min(1, (second - first) / total),
      );
    }
  }

  return scores;
}

// ============================================================
// SECTION 4: CONSISTENCY & CONFIDENCE
// ============================================================

/**
 * Measures answer-pattern consistency within each dimension.
 * Fewer direction-switches across sequential questions = higher consistency.
 * Returns 0.0 (every answer flips) – 1.0 (all same direction).
 */
function calculateConsistency(answers) {
  const result = {};

  for (const dim of DIMENSIONS) {
    const dimAnswers = answers
      .filter((a) => DIMENSION_MAP[a.questionId]?.dim === dim)
      .sort((a, b) => a.questionId - b.questionId);

    if (dimAnswers.length <= 1) {
      result[dim] = 1.0;
      continue;
    }

    // Count direction switches (ignoring neutrals)
    const nonNeutral = dimAnswers.filter((a) => a.likertValue !== 0);
    if (nonNeutral.length <= 1) {
      result[dim] = 0.5; // mostly neutral = low signal
      continue;
    }

    let switches = 0;
    for (let i = 1; i < nonNeutral.length; i++) {
      const prevDir = nonNeutral[i - 1].likertValue > 0;
      const currDir = nonNeutral[i].likertValue > 0;
      if (prevDir !== currDir) switches++;
    }

    result[dim] = 1 - switches / (nonNeutral.length - 1);
  }

  return result;
}

/**
 * Derive a confidence label from dimension score magnitude + consistency.
 */
function getConfidence(score, consistency) {
  const magnitude = Math.abs(score);
  const adjusted = magnitude * (0.5 + consistency * 0.5);

  let level, label;
  if (adjusted >= 0.5) {
    level = 'high';
    label = 'clear';      // 명확
  } else if (adjusted >= 0.25) {
    level = 'moderate';
    label = 'moderate';    // 보통
  } else if (adjusted >= 0.1) {
    level = 'low';
    label = 'weak';        // 약함
  } else {
    level = 'borderline';
    label = 'borderline';  // 경계선
  }

  return { level, label, adjusted: Math.round(adjusted * 100) };
}

// ============================================================
// SECTION 5: BAYESIAN TYPE PROBABILITIES
// ============================================================

function gaussianLikelihood(observed, expected, sigma = 0.6) {
  const diff = observed - expected;
  return Math.exp(-(diff * diff) / (2 * sigma * sigma));
}

/**
 * Compute posterior probability for each of the 16 types.
 * Returns sorted array [{ type, probability }].
 */
function bayesianTypeProbabilities(dimensions) {
  const posteriors = {};

  for (const [type, prior] of Object.entries(TYPE_PRIORS)) {
    // For each dimension, expected score is -1 (first trait) or +1 (second trait)
    const expected = {
      EI: type[0] === 'E' ? -1 : 1,
      SN: type[1] === 'S' ? -1 : 1,
      TF: type[2] === 'T' ? -1 : 1,
      JP: type[3] === 'J' ? -1 : 1,
    };

    let likelihood = 1;
    for (const dim of DIMENSIONS) {
      likelihood *= gaussianLikelihood(dimensions[dim].score, expected[dim]);
    }

    posteriors[type] = prior * likelihood;
  }

  // Normalize to sum = 1
  const total = Object.values(posteriors).reduce((s, v) => s + v, 0);
  const ranked = Object.entries(posteriors)
    .map(([type, raw]) => ({
      type,
      probability: total > 0 ? Math.round((raw / total) * 100) : 0,
    }))
    .sort((a, b) => b.probability - a.probability);

  return ranked;
}

// ============================================================
// SECTION 6: RESPONSE VALIDATION
// ============================================================

function validateResponses(answers) {
  const warnings = [];

  // 1. Speed check – average response time < 2 seconds
  const timed = answers.filter((a) => a.responseTime > 0);
  if (timed.length > 0) {
    const avgTime = timed.reduce((s, a) => s + a.responseTime, 0) / timed.length;
    if (avgTime < 2000) {
      warnings.push({
        type: 'speed',
        severity: 'high',
        message: 'Very fast responses detected. Results may be less reliable.',
      });
    }
  }

  // 2. All-same pattern
  const allNeg = answers.every((a) => (a.likertValue ?? 0) < 0);
  const allPos = answers.every((a) => (a.likertValue ?? 0) > 0);
  if (allNeg || allPos) {
    warnings.push({
      type: 'pattern',
      severity: 'critical',
      message: 'All answers are in the same direction.',
    });
  }

  // 3. All-neutral
  const neutralCount = answers.filter((a) => a.likertValue === 0).length;
  if (neutralCount > answers.length * 0.5) {
    warnings.push({
      type: 'neutral',
      severity: 'moderate',
      message: 'Many neutral answers. Type determination has low confidence.',
    });
  }

  // 4. Per-dimension extremes (6:0 on all questions)
  for (const dim of DIMENSIONS) {
    const dimAns = answers.filter(
      (a) => DIMENSION_MAP[a.questionId]?.dim === dim,
    );
    const firstCount = dimAns.filter((a) => (a.likertValue ?? 0) < 0).length;
    const secondCount = dimAns.filter((a) => (a.likertValue ?? 0) > 0).length;
    if (
      dimAns.length >= 6 &&
      (firstCount === dimAns.length || secondCount === dimAns.length)
    ) {
      // Extreme but possible – only flag if ALL answers are at max intensity
      const allMax = dimAns.every((a) => Math.abs(a.likertValue) === 2);
      if (allMax) {
        warnings.push({
          type: 'extreme',
          severity: 'low',
          message: `Extremely strong preference in ${dim} dimension.`,
        });
      }
    }
  }

  return { warnings };
}

// ============================================================
// SECTION 7: TEST-RETEST COMPARISON
// ============================================================

/**
 * Compare current result with a previous one.
 * @returns {Object|null} Comparison data or null if no previous result.
 */
export function compareWithPrevious(current, previous) {
  if (!previous?.dimensions) return null;

  const changes = {};
  let stableDims = 0;

  for (const dim of DIMENSIONS) {
    const prev = previous.dimensions[dim]?.score ?? 0;
    const curr = current.dimensions[dim]?.score ?? 0;
    const shift = Math.abs(curr - prev);
    const letterChanged =
      (prev <= 0 ? dim[0] : dim[1]) !== (curr <= 0 ? dim[0] : dim[1]);

    changes[dim] = {
      previousScore: prev,
      currentScore: curr,
      shift: Math.round(shift * 100),
      letterChanged,
      stable: shift < 0.25,
    };

    if (changes[dim].stable) stableDims++;
  }

  const stabilityScore = stableDims / DIMENSIONS.length;

  return {
    changes,
    typeChanged: current.mbtiType !== previous.mbtiType,
    stabilityScore: Math.round(stabilityScore * 100),
  };
}

// ============================================================
// SECTION 8: EXPORTS
// ============================================================

export {
  QUESTION_WEIGHTS,
  DIMENSION_MAP,
  AGE_ADJUSTMENTS,
  CROSS_DIMENSION,
  TYPE_PRIORS,
  DIMENSIONS,
  getAgeGroup,
  normalizeAnswers,
  calculateDimensionScores,
  calculateConsistency,
  getConfidence,
  bayesianTypeProbabilities,
  validateResponses,
};
