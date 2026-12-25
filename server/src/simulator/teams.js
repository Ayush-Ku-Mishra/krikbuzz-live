const makeTeam = (name, code) => ({
  name,
  players: Array.from({ length: 11 }, (_, i) => `${code} Player ${i + 1}`),
});

export default [
  makeTeam("Mumbai Mavericks", "MM"),
  makeTeam("Delhi Dynamos", "DD"),
];
