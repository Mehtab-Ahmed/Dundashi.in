// The "Play now" cards and the phone's buttons on the home page are built from this list.
// To add a game: create games/<folder>/ with index.html and cover.svg, then add a line here.
//   toon:  the character on its card (dun, shi or dash)
//   color: 0 coral, 1 blue, 2 green, 3 violet, 4 pink, 5 teal
const GAMES = [
  { folder: 'stack', title: 'Stack', type: 'Timing', toon: 'dun', color: 0, about: 'Drop each block on the last one. Miss the edge and it gets smaller.' },
  { folder: 'pop', title: 'Pop', type: 'Puzzle', toon: 'shi', color: 3, about: 'Clear groups that match. Bigger groups score more.' },
  { folder: 'dodge', title: 'Dodge', type: 'Arcade', toon: 'dash', color: 1, about: 'Fly through the gaps and grab the gems as the blocks fall faster.' },
];
