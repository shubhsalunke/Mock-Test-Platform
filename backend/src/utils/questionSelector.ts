import { OPTION_KEYS } from "../config/constants";
import type { OptionKey, QuestionFormat } from "../types";
import { secureShuffle } from "./crypto";

export interface CandidateQuestion {
  id: number;
  current_version_id: number;
  subject_id: number;
  subject_slug: string;
  question_format: QuestionFormat;
  difficulty: string;
  correct_option: OptionKey;
  was_attempted: boolean;
}

export interface SelectionRequest {
  subjectDistribution: Record<string, number>;
  formatDistribution: Record<string, number>;
  allowReuseAttempted: boolean;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
}

export interface SelectionShortage {
  totalRequired: number;
  totalSelectable: number;
  totalUnattemptedSelectable: number;
  bySubject: Array<{ subject: string; required: number; available: number; deficit: number }>;
  byFormat: Array<{ format: string; required: number; available: number; deficit: number }>;
  canReuseAttempted: boolean;
}

export interface SelectedQuestionAssignment {
  question: CandidateQuestion;
  questionOrder: number;
  optionOrder: OptionKey[]; // Display A,B,C,D -> original option key
  correctOptionDisplay: OptionKey;
}

interface Edge {
  to: number;
  rev: number;
  cap: number;
}

function addEdge(graph: Edge[][], from: number, to: number, cap: number): number {
  const fwdIdx = graph[from].length;
  graph[from].push({ to, rev: graph[to].length, cap });
  graph[to].push({ to: from, rev: fwdIdx, cap: 0 });
  return fwdIdx;
}

/**
 * Edmonds-Karp Maximum Flow on tiny bipartite network:
 * Source (0) -> Subjects (1..S) -> Formats (S+1..S+F) -> Sink (S+F+1)
 * Guarantees an exact simultaneous satisfaction of subject & format quotas
 * whenever a feasible assignment exists.
 */
function runMaxFlowAssignment(
  subjects: string[],
  formats: string[],
  subjectQuotas: Record<string, number>,
  formatQuotas: Record<string, number>,
  buckets: Map<string, CandidateQuestion[]>,
  existingFlow?: Map<string, number>,
): { flow: number; usedPerCell: Map<string, number>; residualSubjectFlow: Map<string, number>; residualFormatFlow: Map<string, number> } {
  const S = subjects.length;
  const F = formats.length;
  const SRC = 0;
  const SUBJ_START = 1;
  const FMT_START = 1 + S;
  const SINK = 1 + S + F;
  const N = SINK + 1;

  const graph: Edge[][] = Array.from({ length: N }, () => []);
  const subjEdgeIdx: number[] = [];
  const fmtEdgeIdx: number[] = [];
  const cellEdges: Array<{ sIdx: number; fIdx: number; key: string; edgeIdx: number; baseUsed: number }> = [];

  // Track already-used counts per subject/format when augmenting phase 2
  const alreadySubj = new Map<string, number>();
  const alreadyFmt = new Map<string, number>();
  if (existingFlow) {
    for (const [key, count] of existingFlow.entries()) {
      const [s, f] = key.split("::");
      alreadySubj.set(s, (alreadySubj.get(s) ?? 0) + count);
      alreadyFmt.set(f, (alreadyFmt.get(f) ?? 0) + count);
    }
  }

  for (let i = 0; i < S; i++) {
    const s = subjects[i];
    const rem = Math.max(0, (subjectQuotas[s] ?? 0) - (alreadySubj.get(s) ?? 0));
    subjEdgeIdx.push(addEdge(graph, SRC, SUBJ_START + i, rem));
  }

  for (let j = 0; j < F; j++) {
    const f = formats[j];
    const rem = Math.max(0, (formatQuotas[f] ?? 0) - (alreadyFmt.get(f) ?? 0));
    fmtEdgeIdx.push(addEdge(graph, FMT_START + j, SINK, rem));
  }

  for (let i = 0; i < S; i++) {
    for (let j = 0; j < F; j++) {
      const key = `${subjects[i]}::${formats[j]}`;
      const list = buckets.get(key) ?? [];
      const baseUsed = existingFlow?.get(key) ?? 0;
      const cap = Math.max(0, list.length - baseUsed);
      if (cap > 0) {
        const eIdx = addEdge(graph, SUBJ_START + i, FMT_START + j, cap);
        cellEdges.push({ sIdx: i, fIdx: j, key, edgeIdx: eIdx, baseUsed });
      }
    }
  }

  let addedFlow = 0;
  while (true) {
    const parentNode = new Int32Array(N).fill(-1);
    const parentEdge = new Int32Array(N).fill(-1);
    const queue: number[] = [SRC];
    parentNode[SRC] = SRC;

    let head = 0;
    while (head < queue.length && parentNode[SINK] === -1) {
      const u = queue[head++];
      for (let ei = 0; ei < graph[u].length; ei++) {
        const e = graph[u][ei];
        if (e.cap > 0 && parentNode[e.to] === -1) {
          parentNode[e.to] = u;
          parentEdge[e.to] = ei;
          queue.push(e.to);
        }
      }
    }

    if (parentNode[SINK] === -1) break;

    let aug = Infinity;
    for (let v = SINK; v !== SRC; v = parentNode[v]) {
      const u = parentNode[v];
      aug = Math.min(aug, graph[u][parentEdge[v]].cap);
    }

    for (let v = SINK; v !== SRC; v = parentNode[v]) {
      const u = parentNode[v];
      const ei = parentEdge[v];
      const rev = graph[u][ei].rev;
      graph[u][ei].cap -= aug;
      graph[v][rev].cap += aug;
    }

    addedFlow += aug;
  }

  const usedPerCell = new Map<string, number>();
  if (existingFlow) {
    for (const [k, v] of existingFlow.entries()) {
      usedPerCell.set(k, v);
    }
  }
  for (const ce of cellEdges) {
    const e = graph[SUBJ_START + ce.sIdx][ce.edgeIdx];
    const usedNow = graph[FMT_START + ce.fIdx][e.rev].cap;
    if (usedNow > 0) {
      usedPerCell.set(ce.key, (usedPerCell.get(ce.key) ?? 0) + usedNow);
    }
  }

  const residualSubjectFlow = new Map<string, number>();
  for (let i = 0; i < S; i++) {
    const remCap = graph[SRC][subjEdgeIdx[i]].cap;
    residualSubjectFlow.set(subjects[i], remCap);
  }
  const residualFormatFlow = new Map<string, number>();
  for (let j = 0; j < F; j++) {
    const remCap = graph[FMT_START + j][fmtEdgeIdx[j]].cap;
    residualFormatFlow.set(formats[j], remCap);
  }

  const priorTotal = existingFlow
    ? Array.from(existingFlow.values()).reduce((a, b) => a + b, 0)
    : 0;

  return {
    flow: priorTotal + addedFlow,
    usedPerCell,
    residualSubjectFlow,
    residualFormatFlow,
  };
}

export function selectConstrainedQuestions(
  candidates: CandidateQuestion[],
  req: SelectionRequest,
):
  | { ok: true; selected: SelectedQuestionAssignment[]; reusedCount: number }
  | { ok: false; shortage: SelectionShortage } {
  const subjects = Object.entries(req.subjectDistribution)
    .filter(([, q]) => q > 0)
    .map(([s]) => s);
  const formats = Object.entries(req.formatDistribution)
    .filter(([, q]) => q > 0)
    .map(([f]) => f);

  const totalSubj = subjects.reduce(
    (sum, s) => sum + (req.subjectDistribution[s] ?? 0),
    0,
  );
  const totalFmt = formats.reduce(
    (sum, f) => sum + (req.formatDistribution[f] ?? 0),
    0,
  );

  if (totalSubj !== totalFmt || totalSubj === 0) {
    throw new Error(
      `Invalid distribution: subject total (${totalSubj}) must equal format total (${totalFmt}) and be > 0`,
    );
  }
  const totalRequired = totalSubj;

  // Build shuffled buckets (unattempted only & all candidates)
  const unattemptedBuckets = new Map<string, CandidateQuestion[]>();
  const allBuckets = new Map<string, CandidateQuestion[]>();
  const unattemptedAvailSubj = new Map<string, number>();
  const unattemptedAvailFmt = new Map<string, number>();
  const allAvailSubj = new Map<string, number>();
  const allAvailFmt = new Map<string, number>();

  for (const q of candidates) {
    const key = `${q.subject_slug}::${q.question_format}`;
    if (!allBuckets.has(key)) allBuckets.set(key, []);
    allBuckets.get(key)!.push(q);
    allAvailSubj.set(q.subject_slug, (allAvailSubj.get(q.subject_slug) ?? 0) + 1);
    allAvailFmt.set(q.question_format, (allAvailFmt.get(q.question_format) ?? 0) + 1);

    if (!q.was_attempted) {
      if (!unattemptedBuckets.has(key)) unattemptedBuckets.set(key, []);
      unattemptedBuckets.get(key)!.push(q);
      unattemptedAvailSubj.set(
        q.subject_slug,
        (unattemptedAvailSubj.get(q.subject_slug) ?? 0) + 1,
      );
      unattemptedAvailFmt.set(
        q.question_format,
        (unattemptedAvailFmt.get(q.question_format) ?? 0) + 1,
      );
    }
  }

  // Randomize order inside each bucket so repeated refreshes pick diverse questions
  for (const [key, list] of unattemptedBuckets.entries()) {
    unattemptedBuckets.set(key, secureShuffle(list));
  }
  for (const [key, list] of allBuckets.entries()) {
    // Keep unattempted first inside allBuckets for clean fallback picking
    const fresh = secureShuffle(list.filter((q) => !q.was_attempted));
    const old = secureShuffle(list.filter((q) => q.was_attempted));
    allBuckets.set(key, [...fresh, ...old]);
  }

  // Phase 1: Try strictly unattempted questions first
  const phase1 = runMaxFlowAssignment(
    subjects,
    formats,
    req.subjectDistribution,
    req.formatDistribution,
    unattemptedBuckets,
  );

  // Check if all pools together can satisfy it (for reporting canReuseAttempted)
  const fullCheck = runMaxFlowAssignment(
    subjects,
    formats,
    req.subjectDistribution,
    req.formatDistribution,
    allBuckets,
  );

  let finalFlow = phase1;
  if (phase1.flow < totalRequired) {
    if (!req.allowReuseAttempted) {
      const bySubject = subjects
        .map((subject) => {
          const required = req.subjectDistribution[subject] ?? 0;
          const available = unattemptedAvailSubj.get(subject) ?? 0;
          return { subject, required, available, deficit: Math.max(0, required - available) };
        })
        .filter((x) => x.deficit > 0);

      const byFormat = formats
        .map((format) => {
          const required = req.formatDistribution[format] ?? 0;
          const available = unattemptedAvailFmt.get(format) ?? 0;
          return { format, required, available, deficit: Math.max(0, required - available) };
        })
        .filter((x) => x.deficit > 0);

      return {
        ok: false,
        shortage: {
          totalRequired,
          totalSelectable: phase1.flow,
          totalUnattemptedSelectable: phase1.flow,
          bySubject,
          byFormat,
          canReuseAttempted: fullCheck.flow === totalRequired,
        },
      };
    }

    // Phase 2: Augment strictly from unattempted phase-1 result with all questions (preferring unattempted)
    if (fullCheck.flow < totalRequired) {
      const bySubject = subjects
        .map((subject) => {
          const required = req.subjectDistribution[subject] ?? 0;
          const available = allAvailSubj.get(subject) ?? 0;
          return { subject, required, available, deficit: Math.max(0, required - available) };
        })
        .filter((x) => x.deficit > 0);

      const byFormat = formats
        .map((format) => {
          const required = req.formatDistribution[format] ?? 0;
          const available = allAvailFmt.get(format) ?? 0;
          return { format, required, available, deficit: Math.max(0, required - available) };
        })
        .filter((x) => x.deficit > 0);

      return {
        ok: false,
        shortage: {
          totalRequired,
          totalSelectable: fullCheck.flow,
          totalUnattemptedSelectable: phase1.flow,
          bySubject,
          byFormat,
          canReuseAttempted: false,
        },
      };
    }

    finalFlow = fullCheck;
  }

  // Materialize distinct questions from cell allocations
  const picked: CandidateQuestion[] = [];
  const usedIds = new Set<number>();
  let reusedCount = 0;

  for (const [key, count] of finalFlow.usedPerCell.entries()) {
    const sourcePool =
      phase1.flow === totalRequired
        ? unattemptedBuckets.get(key) ?? []
        : allBuckets.get(key) ?? [];
    let taken = 0;
    for (const q of sourcePool) {
      if (taken >= count) break;
      if (usedIds.has(q.id)) continue;
      usedIds.add(q.id);
      picked.push(q);
      if (q.was_attempted) reusedCount++;
      taken++;
    }
  }

  const ordered = req.randomizeQuestions ? secureShuffle(picked) : picked;

  const selected: SelectedQuestionAssignment[] = ordered.map((q, idx) => {
    const optionOrder: OptionKey[] = req.randomizeOptions
      ? secureShuffle([...OPTION_KEYS])
      : [...OPTION_KEYS];
    const correctDisplayIdx = optionOrder.indexOf(q.correct_option);
    const correctOptionDisplay = OPTION_KEYS[correctDisplayIdx];
    return {
      question: q,
      questionOrder: idx + 1,
      optionOrder,
      correctOptionDisplay,
    };
  });

  return { ok: true, selected, reusedCount };
}
