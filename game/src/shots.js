// Staged scenes for the screenshots: each one poses the real game state —
// the same entities, the same drawing — at a dramatic, readable moment.
// The game itself never reads this file during normal play.
export function stageShot(game, kind) {
  if (kind === 'title') {
    game.mode = 'title';
    return;
  }
  if (kind === 'escaped' || kind === 'caught') {
    game.mode = kind;
    game.score = kind === 'escaped' ? 2850 : 1150;
    game.elapsed = kind === 'escaped' ? 148 : 73;
    return;
  }
  const stageIndex = kind === 'kitchen' ? 1 : kind === 'forest' ? 2 : 0;
  game.startStage(stageIndex, true);
  game.mode = 'play';
  game.freezePursuers = true; // the scene holds its pose for the camera
  if (kind === 'farm') {
    game.player.x = 470; game.player.y = 450;
    game.farmer.x = 735; game.farmer.y = 335;
    game.farmer.state = 'chase'; game.farmer.alert = 82; game.farmer.face = -1;
    game.takeCorn(2);
    game.score = 200;
  } else if (kind === 'kitchen') {
    game.player.x = 430; game.player.y = 470;
    game.farmer.x = 880; game.farmer.y = 560;
    game.farmer.state = 'search'; game.farmer.alert = 90; game.farmer.face = -1;
    if (game.cook) {
      game.cook.telegraph = { x: game.player.x, y: game.player.y, timer: 0.4 };
      game.cook.knives.push({ x: 760, y: 330, vx: -300, vy: 180, spin: 2.2 });
    }
    game.takeCorn(3);
    game.score = 950;
    game.time = 4.9; // second oven mid-blast
  } else if (kind === 'forest') {
    game.player.x = 940; game.player.y = 380;
    game.farmer.x = 745; game.farmer.y = 475;
    game.farmer.state = 'chase'; game.farmer.alert = 76; game.farmer.face = 1;
    game.takeCorn(6);
    game.score = 1900;
  }
}
