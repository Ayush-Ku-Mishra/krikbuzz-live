export const startState = (gameNo = 1, innings = 1, target = null) => ({
  gameNo,
  innings,
  target,
  score: 0,
  wickets: 0,
  legalBalls: 0,
  striker: 0,
  nonStriker: 1,
  nextBatter: 2,
});

export function applyBall(state, outcome) {
  const type = outcome.type || "";
  const isWicket = type === "wicket";
  const isPenalty = type === "wide" || type === "noball";
  const isBye = type === "bye" || type === "legbye";
  const extraType = isPenalty || isBye ? type : "";
  const runs = isBye ? 0 : outcome.runs || 0; // off the bat
  const extras = isPenalty ? 1 : isBye ? outcome.runs : 0;
  const isLegal = !isPenalty;
  const ranRuns = isBye ? extras : runs; // used to swap batters

  let { score, wickets, legalBalls, striker, nonStriker, nextBatter } = state;
  const over = Math.floor(legalBalls / 6) + 1;
  const ballInOver = (legalBalls % 6) + 1;

  score += runs + extras;
  if (isLegal) legalBalls++;
  if (isWicket) {
    wickets++;
    striker = nextBatter++;
  }
  // batters swap ends on odd runs, and again at the end of an over
  if (ranRuns % 2 === 1) [striker, nonStriker] = [nonStriker, striker];
  if (isLegal && legalBalls % 6 === 0)
    [striker, nonStriker] = [nonStriker, striker];

  const ball = {
    gameNo: state.gameNo,
    innings: state.innings,
    target: state.target,
    over,
    ballInOver,
    runs,
    extras,
    extraType,
    isWicket,
    isLegal,
    score,
    wickets,
    legalBalls,
  };

  const inningsOver =
    wickets === 10 ||
    legalBalls === 120 ||
    (state.target !== null && score >= state.target);

  let nextState = {
    ...state,
    score,
    wickets,
    legalBalls,
    striker,
    nonStriker,
    nextBatter,
  };
  if (inningsOver) {
    nextState =
      state.innings === 1
        ? startState(state.gameNo, 2, score + 1)
        : startState(state.gameNo + 1);
  }

  return { ball, nextState };
}
