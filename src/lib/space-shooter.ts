import type { ContributionLevel, ContributionMatrix } from './github-contributions';

type Direction = 'left' | 'right' | 'fire';
interface Particle { x: number; y: number; vx: number; vy: number; life: number }
interface Bullet { x: number; y: number }
interface Target { level: ContributionLevel; hp: number }

export const arcadeGeometry = { width: 960, height: 540, gridX: 12, gridY: 72, cellStep: 18, cellSize: 15 } as const;

export function mountSpaceShooter(
  canvas: HTMLCanvasElement,
  matrix: ContributionMatrix,
  onUpdate: (score: number, cleared: number) => void,
) {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable.');
  const ctx = context;
  const { width, height, gridX, gridY, cellStep, cellSize } = arcadeGeometry;
  const total = matrix.flat().filter(Boolean).length;
  const bullets: Bullet[] = [];
  const particles: Particle[] = [];
  const held = new Set<Direction>();
  let targets: Target[][] = [];
  let ship = width / 2;
  let score = 0;
  let cleared = 0;
  let playing = true;
  let visible = true;
  let auto = true;
  let last = 0;
  let cooldown = 0;
  let frame = 0;
  let colors: string[] = [];

  function readColors() {
    const style = getComputedStyle(canvas);
    colors = ['--arcade-bg', '--arcade-empty', '--accent-green', '--accent-orange', '--accent-yellow']
      .map((name) => style.getPropertyValue(name).trim());
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(bounds.width * ratio));
    canvas.height = Math.max(1, Math.round(bounds.height * ratio));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.imageSmoothingEnabled = false;
    render();
  }

  function shoot() {
    if (cooldown > 0) return;
    bullets.push({ x: ship, y: 460 });
    cooldown = 0.13;
  }

  function reset() {
    targets = matrix.map((week) => week.map((level) => ({ level, hp: level })));
    bullets.length = 0;
    particles.length = 0;
    held.clear();
    ship = width / 2;
    score = 0;
    cleared = 0;
    cooldown = 0;
    onUpdate(score, cleared);
    render();
  }

  function render() {
    ctx.fillStyle = colors[0];
    ctx.fillRect(0, 0, width, height);
    targets.forEach((week, x) => week.forEach((target, y) => {
      ctx.fillStyle = colors[1];
      ctx.fillRect(gridX + x * cellStep, gridY + y * cellStep, cellSize, cellSize);
      if (target.hp > 0) {
        ctx.globalAlpha = 0.32 + target.level * 0.17;
        ctx.fillStyle = colors[2];
        ctx.fillRect(gridX + x * cellStep, gridY + y * cellStep, cellSize, cellSize);
        ctx.globalAlpha = 1;
      }
    }));
    ctx.fillStyle = colors[3];
    ctx.beginPath();
    ctx.moveTo(ship, 447);
    ctx.lineTo(ship + 19, 486);
    ctx.lineTo(ship + 7, 480);
    ctx.lineTo(ship - 7, 480);
    ctx.lineTo(ship - 19, 486);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = colors[4];
    bullets.forEach((bullet) => ctx.fillRect(bullet.x - 3, bullet.y - 12, 6, 18));
    particles.forEach((particle) => ctx.fillRect(particle.x, particle.y, 5, 5));
  }

  function tick(time: number) {
    frame = 0;
    if (!playing || !visible || document.hidden) { last = 0; return; }
    const delta = Math.min(0.04, last ? (time - last) / 1000 : 0);
    last = time;
    cooldown = Math.max(0, cooldown - delta);
    if (auto && cleared < total) {
      const candidates = targets.flatMap((week, index) => week.some((target) => target.hp > 0) ? [gridX + index * cellStep + cellSize / 2] : []);
      const destination = candidates.reduce((nearest, candidate) =>
        Math.abs(candidate - ship) < Math.abs(nearest - ship) ? candidate : nearest, candidates[0]);
      if (Math.abs(destination - ship) < 5) { ship = destination; shoot(); }
      else ship += Math.sign(destination - ship) * Math.min(Math.abs(destination - ship), delta * 210);
    } else if (!auto) {
      ship += ((held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0)) * delta * 300;
      if (held.has('fire')) shoot();
    }
    ship = Math.max(18, Math.min(width - 18, ship));
    for (let index = bullets.length - 1; index >= 0; index--) {
      const bullet = bullets[index];
      const oldY = bullet.y;
      bullet.y -= delta * 480;
      const column = Math.floor((bullet.x - gridX) / cellStep);
      const week = targets[column];
      let hit = false;
      if (week && (bullet.x - gridX) % cellStep < cellSize) {
        for (let row = week.length - 1; row >= 0; row--) {
          const target = week[row];
          const bottom = gridY + row * cellStep + cellSize;
          if (target.hp > 0 && bullet.y - 12 <= bottom && oldY >= gridY + row * cellStep) {
            target.hp--;
            for (let part = 0; part < 4; part++) {
              particles.push({ x: bullet.x, y: bottom, vx: (part % 2 ? 1 : -1) * (35 + part * 12), vy: (part < 2 ? -1 : 1) * 55, life: 0.4 });
            }
            if (!target.hp) {
              score += target.level * 10;
              cleared++;
              onUpdate(score, cleared);
            }
            hit = true;
            break;
          }
        }
      }
      if (hit || bullet.y < 0) bullets.splice(index, 1);
    }
    for (let index = particles.length - 1; index >= 0; index--) {
      const particle = particles[index];
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.life -= delta;
      if (particle.life <= 0) particles.splice(index, 1);
    }
    render();
    frame = requestAnimationFrame(tick);
  }

  function schedule() {
    if (playing && visible && !document.hidden && !frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    } else if ((!playing || !visible || document.hidden) && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      held.clear();
    }
  }

  const onVisibility = () => schedule();
  const themeObserver = new MutationObserver(() => { readColors(); render(); });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  readColors();
  reset();
  resize();
  schedule();

  return {
    reset,
    setPlaying(value: boolean) { playing = value; schedule(); },
    setVisible(value: boolean) { visible = value; schedule(); },
    setAuto(value: boolean) { auto = value; held.clear(); },
    setHeld(direction: Direction, value: boolean) { if (value) held.add(direction); else held.delete(direction); },
    tap(direction: Direction) {
      if (!playing || !visible || auto) return;
      if (direction === 'fire') shoot();
      else ship = Math.max(18, Math.min(width - 18, ship + (direction === 'left' ? -35 : 35)));
      render();
    },
    destroy() {
      playing = false;
      schedule();
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      held.clear();
    },
  };
}
