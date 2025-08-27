
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

// Player ship
const ship = {
  x: W/2,
  y: H/2,
  vx: 0,
  vy: 0,
  radius: 12,
  thrust: 0.12,
  maxSpeed: 6
};

let keys = {};
let asteroids = [];
let lastSpawn = 0;
let spawnInterval = 1500; // ms
let lastTime = performance.now();
let startTime = null;
let gameOver = false;

const scoreEl = document.getElementById('score');
const restartBtn = document.getElementById('restart');
restartBtn.addEventListener('click', () => reset());

// Controls
window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

function reset(){
  ship.x = W/2; ship.y = H/2; ship.vx = 0; ship.vy = 0;
  asteroids = [];
  lastSpawn = performance.now();
  lastTime = performance.now();
  startTime = performance.now();
  gameOver = false;
  restartBtn.style.display = 'none';
  scoreEl.textContent = 'Time: 0.0s';
  requestAnimationFrame(loop);
}

function spawnAsteroid(){
  // spawn at random edge with random inward velocity
  const edge = Math.floor(Math.random()*4);
  let x,y,vx,vy;
  const speed = 0.3 + Math.random()*1.2;
  if(edge===0){ x = -30; y = Math.random()*H; vx = speed + Math.random()*0.6; vy = (Math.random()-0.5)*1.0; }
  if(edge===1){ x = W+30; y = Math.random()*H; vx = -speed - Math.random()*0.6; vy = (Math.random()-0.5)*1.0; }
  if(edge===2){ x = Math.random()*W; y = -30; vx = (Math.random()-0.5)*1.0; vy = speed + Math.random()*0.6; }
  if(edge===3){ x = Math.random()*W; y = H+30; vx = (Math.random()-0.5)*1.0; vy = -speed - Math.random()*0.6; }
  const r = 12 + Math.random()*22;
  asteroids.push({x,y,vx,vy,r});
}

function update(dt){
  if(gameOver) return;
  // Controls: WASD / arrows apply thrust
  let ax = 0, ay = 0;
  if(keys['arrowup'] || keys['w']) ay -= ship.thrust;
  if(keys['arrowdown'] || keys['s']) ay += ship.thrust;
  if(keys['arrowleft'] || keys['a']) ax -= ship.thrust;
  if(keys['arrowright'] || keys['d']) ax += ship.thrust;

  ship.vx += ax * dt;
  ship.vy += ay * dt;

  // cap speed
  const speed = Math.hypot(ship.vx, ship.vy);
  if(speed > ship.maxSpeed){ ship.vx = (ship.vx/speed)*ship.maxSpeed; ship.vy = (ship.vy/speed)*ship.maxSpeed; }

  // gentle space friction for playability
  ship.vx *= 0.999;
  ship.vy *= 0.999;

  ship.x += ship.vx * dt * 60;
  ship.y += ship.vy * dt * 60;

  // wrap or bounce on edges — choose bounce to keep arena bounded
  if(ship.x < ship.radius){ ship.x = ship.radius; ship.vx *= -0.5; }
  if(ship.x > W-ship.radius){ ship.x = W-ship.radius; ship.vx *= -0.5; }
  if(ship.y < ship.radius){ ship.y = ship.radius; ship.vy *= -0.5; }
  if(ship.y > H-ship.radius){ ship.y = H-ship.radius; ship.vy *= -0.5; }

  // spawn asteroids over time, increase difficulty slowly
  const now = performance.now();
  if(now - lastSpawn > spawnInterval){ spawnAsteroid(); lastSpawn = now; if(spawnInterval > 500) spawnInterval *= 0.98; }

  // update asteroids
  for(let a of asteroids){
    a.x += a.vx * dt * 60;
    a.y += a.vy * dt * 60;
  }

  // collision detection ship ↔ asteroid
  for(let a of asteroids){
    const dx = a.x - ship.x, dy = a.y - ship.y;
    const dist = Math.hypot(dx,dy);
    if(dist < a.r + ship.radius - 2){ // collision
      endGame();
      return;
    }
  }
}

function draw(){
  // background
  ctx.clearRect(0,0,W,H);

  // subtle starfield
  for(let i=0;i<80;i++){
    const sx = (i*37)%W; const sy = ((i*13)+Math.floor(performance.now()/100))%H;
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(sx,sy,1,1);
  }

  // draw asteroids
  ctx.fillStyle = '#8a7f72';
  for(let a of asteroids){
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r, 0, Math.PI*2);
    ctx.fill();
  }

  // draw ship (triangle)
  ctx.save();
  ctx.translate(ship.x, ship.y);
  // draw simple ship body: circle with small thrust flame
  ctx.beginPath();
  ctx.fillStyle = '#bfefff';
  ctx.arc(0,0,ship.radius,0,Math.PI*2);
  ctx.fill();

  // thrust flame
  if(keys['w'] || keys['arrowup'] || keys['a'] || keys['arrowleft'] || keys['s'] || keys['arrowdown'] || keys['d'] || keys['arrowright']){
    ctx.beginPath(); ctx.fillStyle = 'rgba(255,180,80,0.9)'; ctx.moveTo(-6, ship.radius-2); ctx.lineTo(0, ship.radius+10); ctx.lineTo(6, ship.radius-2); ctx.fill();
  }
  ctx.restore();
}

function endGame(){
  gameOver = true;
  restartBtn.style.display = 'inline-block';
}

function loop(now){
  const dt = Math.min(0.032, (now - lastTime)/1000);
  lastTime = now;
  if(!startTime) startTime = now;
  update(dt);
  draw();
  // update score
  if(!gameOver){
    const elapsed = (now - startTime)/1000;
    scoreEl.textContent = `Time: ${elapsed.toFixed(1)}s`;
    requestAnimationFrame(loop);
  }
}

// start
reset();