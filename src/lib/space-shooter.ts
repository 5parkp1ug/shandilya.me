interface Bullet {
  x: number;
  y: number;
}

interface Target {
  x: number;
  y: number;
  alive: boolean;
}

export function mountSpaceShooter(
  canvas: HTMLCanvasElement,
  onScore: (score: number) => void,
): () => void {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable.');

  const keys = new Set<string>();
  const bullets: Bullet[] = [];
  const targets: Target[] = [];
  const colors = getComputedStyle(document.documentElement);
  const ink = colors.getPropertyValue('--ink-primary').trim();
  const accent = colors.getPropertyValue('--accent').trim();
  const muted = colors.getPropertyValue('--bg-surface-muted').trim();
  let width = 0;
  let height = 0;
  let playerX = 0;
  let score = 0;
  let lastTime = 0;
  let animationFrame = 0;
  let active = true;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    playerX = Math.min(width - 22, Math.max(22, playerX || width / 2));
    if (targets.length === 0) {
      for (let index = 0; index < 5; index += 1) {
        targets.push({
          x: width * (0.18 + index * 0.16),
          y: Math.max(32, height * 0.18),
          alive: true,
        });
      }
    } else {
      targets.forEach((target, index) => {
        target.x = width * (0.18 + index * 0.16);
      });
    }
  }

  function shoot() {
    bullets.push({ x: playerX, y: height - 52 });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (['ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(event.key)) event.preventDefault();
    keys.add(event.key);
    if (event.key === ' ' || event.key === 'Spacebar') shoot();
  }

  function onKeyUp(event: KeyboardEvent) {
    keys.delete(event.key);
  }

  function onPointerDown(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    playerX = Math.max(16, Math.min(width - 16, event.clientX - bounds.left));
    shoot();
  }

  function draw(time: number) {
    if (!active || !context) return;
    const delta = Math.min(0.04, (time - lastTime) / 1000 || 0);
    lastTime = time;

    if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) playerX -= delta * 270;
    if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) playerX += delta * 270;
    playerX = Math.max(18, Math.min(width - 18, playerX));

    context.clearRect(0, 0, width, height);
    context.fillStyle = muted;
    context.fillRect(0, 0, width, height);

    targets.forEach((target) => {
      if (!target.alive) return;
      context.fillStyle = accent;
      context.fillRect(target.x - 12, target.y - 10, 24, 20);
      context.strokeStyle = ink;
      context.lineWidth = 2;
      context.strokeRect(target.x - 12, target.y - 10, 24, 20);
    });

    context.fillStyle = ink;
    context.beginPath();
    context.moveTo(playerX, height - 54);
    context.lineTo(playerX - 16, height - 24);
    context.lineTo(playerX + 16, height - 24);
    context.closePath();
    context.fill();

    context.fillStyle = accent;
    for (let index = bullets.length - 1; index >= 0; index -= 1) {
      const bullet = bullets[index];
      bullet.y -= delta * 420;
      context.fillRect(bullet.x - 2, bullet.y - 8, 4, 12);
      const hit = targets.find(
        (target) => target.alive && Math.abs(target.x - bullet.x) < 18 && Math.abs(target.y - bullet.y) < 16,
      );
      if (hit) {
        hit.alive = false;
        score += 1;
        onScore(score);
        bullets.splice(index, 1);
      } else if (bullet.y < 0) {
        bullets.splice(index, 1);
      }
    }

    if (targets.every((target) => !target.alive)) {
      targets.forEach((target) => {
        target.alive = true;
      });
    }
    animationFrame = requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.focus();
  animationFrame = requestAnimationFrame(draw);

  return () => {
    active = false;
    cancelAnimationFrame(animationFrame);
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('pointerdown', onPointerDown);
    keys.clear();
  };
}
