import { CaptureParseAmbiguity } from './capture.model';

const DUE_CLAUSE_REG_EX = /@[^+#@]+/gi;

const VAGUE_DATE_PATTERNS: ReadonlyArray<{
  pattern: RegExp;
  reason: string;
}> = [
  {
    pattern: /\b(?:soon|later|someday|sometime|asap)\b/i,
    reason: 'vague relative date',
  },
  {
    pattern: /\b(?:end of day|end of week|end of month|eod)\b/i,
    reason: 'vague boundary date',
  },
  {
    pattern: /\b(?:this|next)\s+(?:week|month|weekend)\b/i,
    reason: 'date range without exact day',
  },
  {
    pattern: /(?:尽快|稍后|晚点|改天|有空)/,
    reason: 'vague Chinese relative date',
  },
  {
    pattern: /^(?:本周|下周|本月|下个月|周末|本周末|下周末)$/,
    reason: 'Chinese date range without exact day',
  },
];

export const getCaptureDateAmbiguities = (rawText: string): CaptureParseAmbiguity[] => {
  const dueClauses = rawText.match(DUE_CLAUSE_REG_EX) ?? [];

  return dueClauses.flatMap((clause) => {
    const clauseText = clause.slice(1).trim();
    if (!clauseText) {
      return [];
    }

    const vagueMatch = VAGUE_DATE_PATTERNS.find(({ pattern }) =>
      pattern.test(clauseText),
    );

    if (!vagueMatch) {
      return [];
    }

    return [
      {
        field: 'dueDay',
        reason: vagueMatch.reason,
        options: [clauseText],
      },
    ];
  });
};
