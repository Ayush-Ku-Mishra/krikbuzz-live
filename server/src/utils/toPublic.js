export default function toPublic(ball) {
  const { _id, __v, nextState, updatedAt, ...rest } = ball;
  return { type: "ball", ...rest };
}
