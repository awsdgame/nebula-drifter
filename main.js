const canvas = document.getElementById('gameCanvas');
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