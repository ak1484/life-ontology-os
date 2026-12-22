import type { EntityNode, ParsedCheckInFacts } from './schema';

/**
 * Local offline free-text check-in parser.
 * Zero network calls, zero AI API keys needed.
 *
 * Examples it handles smoothly:
 *   "45m Percentage shortcuts, 20 Qs in 26m, 17 right, weak on successive discounts"
 *   "0 hrs today, busy with work"
 *   "1.5 hr English subject-verb agreement, 30 questions 24 correct in 22 min"
 *   "25m GK polity articles revision"
 *   "15 Qs in 12m, 12/15 right, slow on geometry circles"
 */
export function parseCheckInText(rawText: string, nodes: EntityNode[]): ParsedCheckInFacts {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  if (!text) {
    return { isRestDay: false };
  }

  // Detect 0-hour / rest / busy days explicitly without punishing the user
  const restMatch =
    /\b(0\s*(?:hr|hrs|hour|hours|m|min|mins)|zero\s*(?:hr|hrs|hour|hours|time)|rest\s*day|skipped|no\s*study|busy\s+day|took\s+a\s+break|break\s+day)\b/i.test(
      text,
    );

  // 1. Extract question count
  let questions: number | undefined;
  let correct: number | undefined;

  // Pattern: "17/20" or "17 / 20" (correct / total)
  const slashMatch = lower.match(/\b(\d{1,3})\s*\/\s*(\d{1,3})(?:\s*(?:q|qs|questions?|right|correct))?\b/);
  if (slashMatch) {
    const a = Number(slashMatch[1]);
    const b = Number(slashMatch[2]);
    if (b > 0 && a <= b) {
      correct = a;
      questions = b;
    }
  }

  if (questions == null) {
    const qMatch = lower.match(/\b(\d{1,3})\s*(?:q|qs|ques|questions?|mcqs?|pyqs?)\b/);
    if (qMatch) {
      questions = Number(qMatch[1]);
    }
  }

  if (correct == null) {
    const rightMatch = lower.match(/\b(\d{1,3})\s*(?:right|correct|accurate|hits?)\b/);
    if (rightMatch) {
      correct = Number(rightMatch[1]);
    }
  }

  // Pattern: "3 wrong" when questions known
  if (correct == null && questions != null) {
    const wrongMatch = lower.match(/\b(\d{1,3})\s*(?:wrong|incorrect|missed|mistakes?)\b/);
    if (wrongMatch) {
      const wrong = Number(wrongMatch[1]);
      if (wrong >= 0 && wrong <= questions) {
        correct = questions - wrong;
      }
    }
  }

  // Pattern: explicit accuracy percent "85%"
  let accuracyPct: number | undefined;
  const pctMatch = lower.match(/\b(\d{1,3})\s*%/);
  if (pctMatch) {
    const val = Number(pctMatch[1]);
    if (val >= 0 && val <= 100) {
      accuracyPct = val;
      if (correct == null && questions != null) {
        correct = Math.round((val / 100) * questions);
      }
    }
  }
  if (accuracyPct == null && questions != null && questions > 0 && correct != null) {
    accuracyPct = Math.round((correct / questions) * 100);
  }

  // 2. Extract duration (prefer drill duration after "in Xm" for sec/Q calculation)
  let drillMinutes: number | undefined;
  const inDurMatch = lower.match(/\bin\s+(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minutes?)\b/);
  if (inDurMatch) {
    const num = Number(inDurMatch[1]);
    const unit = inDurMatch[2];
    drillMinutes = unit.startsWith('h') ? num * 60 : num;
  }

  // Collect all time mentions for total study minutes
  let totalMinutes = 0;
  const timeRegex = /(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minutes?)\b/gi;
  let m: RegExpExecArray | null;
  const timeMentions: number[] = [];
  while ((m = timeRegex.exec(lower)) !== null) {
    const num = Number(m[1]);
    const unit = m[2].toLowerCase();
    const mins = unit.startsWith('h') ? num * 60 : num;
    if (mins > 0) {
      timeMentions.push(mins);
      totalMinutes += mins;
    }
  }

  // If user wrote "45m Percentage, 20 Qs in 26m", the first 45m is total session, not 45+26
  const minutes =
    restMatch && totalMinutes === 0
      ? 0
      : timeMentions.length > 0
        ? Math.round(Math.max(...timeMentions))
        : undefined;

  // Compute sec/Q using explicit drill duration first, otherwise single time mention
  let secPerQ: number | undefined;
  const effectiveDrillMins = drillMinutes ?? (timeMentions.length === 1 ? timeMentions[0] : undefined);
  if (questions != null && questions > 0 && effectiveDrillMins != null && effectiveDrillMins > 0) {
    secPerQ = Number(((effectiveDrillMins * 60) / questions).toFixed(1));
  }

  // 3. Extract weak spot / takeaway note
  let weakNote: string | undefined;
  const weakMatch = text.match(
    /(?:weak\s+(?:on|in|at)|slow\s+(?:on|in|at)|confused\s+(?:by|on|about)|struggled\s+(?:with|on)|forgot|mistake[s]?\s*(?:on|in|:)|revise|recap)\s+([^.;!\n]+)/i,
  );
  if (weakMatch) {
    weakNote = weakMatch[0].trim();
  }

  const isRestDay =
    restMatch && (questions == null || questions === 0) && (minutes == null || minutes === 0);

  // 4. Match topic node using word-boundary token overlap (skip on pure rest days)
  const cleanedLower = lower.replace(/[^a-z0-9\s]/g, ' ');
  const textWords = new Set(cleanedLower.split(/\s+/).filter(Boolean));
  let bestNode: EntityNode | undefined;
  let bestScore = 0;

  const stopWords = new Set([
    'and',
    'the',
    'for',
    'with',
    'of',
    'in',
    'on',
    'to',
    'a',
    'an',
    'basics',
    'rules',
    'rule',
    'work',
    'time',
    'highlights',
    'modern',
    'ancient',
    'general',
  ]);

  if (!isRestDay) {
    for (const node of nodes) {
      const titleLower = node.title.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim();
      let score = 0;

      if (titleLower.length >= 4 && cleanedLower.includes(titleLower)) {
        score += 12;
      }

      const titleTokens = titleLower.split(/\s+/).filter((t) => t.length >= 3 && !stopWords.has(t));
      for (const token of titleTokens) {
        if (textWords.has(token)) {
          score += 4;
        } else if (token.length >= 5) {
          const stem = token.slice(0, 5);
          if ([...textWords].some((w) => w.startsWith(stem))) {
            score += 3;
          }
        }
      }

      // Small tie-breaker when user mentions subject name alongside a topic token
      if (score > 0 && textWords.has(node.catalogId)) {
        score += 2;
      }

      if (score > bestScore && score >= 4) {
        bestScore = score;
        bestNode = node;
      }
    }
  }

  return {
    minutes,
    questions,
    correct,
    accuracyPct,
    secPerQ,
    matchedNodeId: bestNode?.id,
    matchedCatalogId: bestNode?.catalogId,
    matchedTopicLabel: bestNode?.title,
    weakNote,
    isRestDay,
  };
}
