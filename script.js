const cv = document.getElementById('game'), c = cv.getContext('2d');
const el = id => document.getElementById(id);
const H = 360, TANAH = 300, GRAVITASI = 2400, LOMPAT = 830;
let W = 900;

function ukur(){
  const lebar = cv.parentElement.clientWidth;
  W = lebar < 600 ? 560 : 900;
  const d = window.devicePixelRatio || 1;
  cv.width = W * d; cv.height = H * d;
  c.setTransform(d,0,0,d,0,0);
}
addEventListener('resize', ukur); ukur();

let rekor = 0;
try { rekor = +localStorage.getItem('trexRekor') || 0; } catch(e){}
el('rekor').textContent = rekor;

let status = 'mulai', waktu = 0, geser = 0, meter, daging, kecepatan, rex, rintangan, makanan, burung, teks, jedaR, jedaM;

function reset(){
  meter = 0; daging = 0; kecepatan = 340; geser = 0;
  rex = {x:70, y:TANAH, vy:0, lompatan:0};
  rintangan = []; makanan = []; teks = [];
  burung = [0,1,2].map(i => buatBurung(150 + i*260));
  jedaR = 1.4; jedaM = 1;
}
function buatBurung(x){
  return {x, y:40 + Math.random()*110, v:30 + Math.random()*50, s:.6 + Math.random()*.6, f:Math.random()*6};
}

/* ---------- gambar ---------- */
function poligon(titik, warna){
  c.fillStyle = warna; c.beginPath();
  titik.forEach((p,i) => i ? c.lineTo(p[0],p[1]) : c.moveTo(p[0],p[1]));
  c.closePath(); c.fill();
}
function oval(x,y,rx,ry,warna,putar=0){
  c.fillStyle = warna; c.beginPath(); c.ellipse(x,y,rx,ry,putar,0,7); c.fill();
}

function latar(){
  const g = c.createLinearGradient(0,0,0,TANAH);
  g.addColorStop(0,'#3d2463'); g.addColorStop(.55,'#d9534f'); g.addColorStop(1,'#ffc46b');
  c.fillStyle = g; c.fillRect(0,0,W,H);
  oval(W*.72, 150, 46,46, '#ffe29a');

  for(let i=0;i<3;i++){
    const x = ((i*520 - geser*.08) % 1560 + 1560) % 1560 - 320;
    poligon([[x,TANAH],[x+130,120],[x+175,120],[x+320,TANAH]], '#5b2f45');
    poligon([[x+130,120],[x+175,120],[x+168,142],[x+158,132],[x+148,158],[x+140,134]], '#ff6b2d');
    for(let k=0;k<4;k++){
      const t = (waktu*.25 + k/4) % 1;
      oval(x+152+t*40, 115-t*85, 8+t*20, 7+t*14, `rgba(80,60,75,${.55*(1-t)})`);
    }
  }
  c.fillStyle = '#3f2a3d'; c.beginPath(); c.moveTo(0,TANAH);
  for(let x=0;x<=W+20;x+=20){
    const p = x + geser*.25;
    c.lineTo(x, 238 + Math.sin(p/90)*22 + Math.sin(p/37)*8);
  }
  c.lineTo(W,TANAH); c.fill();
  for(let i=0;i<5;i++){
    const x = ((i*260 - geser*.55) % 1300 + 1300) % 1300 - 100;
    const t = 75 + (i%3)*20, atas = TANAH - t;
    poligon([[x-5,TANAH],[x-2,atas],[x+3,atas],[x+7,TANAH]], '#2a1c25');
    for(let a=0;a<6;a++){
      const s = -Math.PI + a*Math.PI/5;
      oval(x+Math.cos(s)*25, atas+Math.sin(s)*15+6, 28,6, '#24402f', Math.atan2(Math.sin(s)*.8,Math.cos(s)));
    }
  }
  c.fillStyle = '#8a5a34'; c.fillRect(0,TANAH,W,H-TANAH);
  c.fillStyle = '#6f8f3a'; c.fillRect(0,TANAH,W,8);
  c.fillStyle = '#6b4226';
  for(let i=0;i<30;i++){
    const x = ((i*67 - geser) % 2010 + 2010) % 2010 - 30;
    c.fillRect(x, TANAH+16+(i*13)%36, 10+(i%4)*5, 4);
  }
}

function gambarBurung(b){
  const k = Math.sin(waktu*9 + b.f) * 13;
  c.save(); c.translate(b.x,b.y); c.scale(b.s,b.s);
  poligon([[-6,0],[4,-k-3],[10,0]], '#2b1830');
  oval(0,2,14,6,'#2b1830');
  oval(-13,-1,6,5,'#2b1830');
  poligon([[-18,-2],[-26,1],[-18,2]], '#ffb443');
  poligon([[12,0],[24,-3],[22,6]], '#2b1830');
  poligon([[-4,2],[6,-k],[12,3]], '#4a2d52');
  c.restore();
}

function kaki(x, fase, warna){
  const udara = rex.y < TANAH;
  const a = udara ? 5 : Math.sin(fase)*11;
  const angkat = udara ? 8 : Math.max(0, Math.cos(fase))*8;
  c.strokeStyle = warna; c.lineCap = 'round'; c.lineJoin = 'round';
  c.lineWidth = 11; c.beginPath(); c.moveTo(x,-34); c.lineTo(x+a*.4+7,-18-angkat*.5); c.stroke();
  c.lineWidth = 7; c.beginPath(); c.lineTo(x+a*.4+7,-18-angkat*.5); c.lineTo(x+a,-4-angkat); c.lineTo(x+a+10,-4-angkat); c.stroke();
}

function gambarRex(){
  const f = geser/22;
  c.save(); c.translate(rex.x, rex.y);
  kaki(36, f+Math.PI, '#3e6b2f');
  c.fillStyle = '#5c9a3f'; c.beginPath();
  c.moveTo(38,-58); c.quadraticCurveTo(5,-48,-26,-62+Math.sin(f)*4);
  c.quadraticCurveTo(2,-22,42,-28); c.fill();
  oval(45,-45,27,21,'#5c9a3f',-.35);
  poligon([[48,-62],[66,-82],[80,-66],[64,-40]], '#5c9a3f');
  poligon([[62,-84],[72,-94],[88,-93],[110,-82],[111,-72],[78,-68],[64,-70]], '#5c9a3f');
  poligon([[68,-66],[106,-65],[101,-56],[76,-55]], '#4b8434');
  poligon([[78,-69],[108,-72],[105,-65],[80,-63]], '#7a2230');
  for(let x=82;x<106;x+=6){
    poligon([[x,-70],[x+4,-70],[x+2,-65]], '#fff');
    poligon([[x+2,-65],[x+6,-65],[x+4,-69]], '#fff');
  }
  oval(80,-84,5,5,'#ffe45c'); oval(82,-84,2,4,'#1b1b1b');
  poligon([[72,-91],[84,-93],[87,-87]], '#2f5524');
  oval(103,-82,2,1.5,'#1b1b1b');
  oval(45,-35,18,10,'#d8cf7c',-.35);
  for(let i=0;i<5;i++) poligon([[20+i*9,-55-i*3],[25+i*9,-68-i*3.4],[31+i*9,-59-i*3]], '#e0712e');
  c.strokeStyle='#3e6b2f'; c.lineWidth=5; c.beginPath();
  c.moveTo(62,-48); c.lineTo(73,-41); c.lineTo(78,-45); c.stroke();
  kaki(46, f, '#5c9a3f');
  c.restore();
}

const JENIS = {
  batu:   {w:52, h:40},
  kayu:   {w:70, h:34},
  tulang: {w:38, h:58},
  lava:   {w:80, h:14}
};
function gambarRintangan(r){
  const {x} = r, y = TANAH;
  if(r.jenis==='batu'){
    poligon([[x,y],[x+8,y-28],[x+25,y-40],[x+42,y-30],[x+52,y]], '#7d7480');
    poligon([[x+8,y-28],[x+25,y-40],[x+22,y-18]], '#a59ca8');
  } else if(r.jenis==='kayu'){
    c.fillStyle='#704121'; c.fillRect(x+8,y-34,54,34);
    oval(x+10,y-17,10,17,'#d9a066'); oval(x+10,y-17,5,9,'#a9713f'); oval(x+60,y-17,10,17,'#704121');
  } else if(r.jenis==='tulang'){
    c.strokeStyle='#f3ead3'; c.lineCap='round'; c.lineWidth=7;
    [0,13,26].forEach((d,i) => {
      c.beginPath(); c.moveTo(x+d+4,y); c.quadraticCurveTo(x+d-4,y-45-(i==1?20:0),x+d+12,y-45-(i==1?9:0)); c.stroke();
    });
  } else {
    oval(x+40,y+3,42,11,'#b92d12'); oval(x+40,y+1,34,7,'#ff7a1f');
    for(let i=0;i<3;i++) oval(x+18+i*22, y-4-Math.abs(Math.sin(waktu*5+i*2))*9, 5,5,'#ffd23f');
  }
}

function gambarDaging(m){
  c.save(); c.translate(m.x, m.y + Math.sin(waktu*5 + m.x/50)*3); c.rotate(-.6);
  oval(0,0,20,20,'rgba(255,235,150,.35)');
  c.fillStyle='#fff5dc'; c.fillRect(4,-3,15,6); oval(19,-4,4,4,'#fff5dc'); oval(19,4,4,4,'#fff5dc');
  oval(-4,0,13,10,'#c1432b'); oval(-7,-3,5,3,'#ee8a5c');
  c.restore();
}

/* ---------- logika ---------- */
const skor = () => Math.floor(meter) + daging*25;

function update(dt){
  const v = kecepatan * (W<700 ? .8 : 1);
  kecepatan = Math.min(660, kecepatan + 7*dt);
  geser += v*dt; meter += v*dt/40;

  rex.vy += GRAVITASI*dt; rex.y += rex.vy*dt;
  if(rex.y >= TANAH){ rex.y = TANAH; rex.vy = 0; rex.lompatan = 0; }

  if((jedaR -= dt) <= 0){
    const nama = Object.keys(JENIS)[Math.random()*4|0];
    rintangan.push({jenis:nama, x:W+20, ...JENIS[nama]});
    jedaR = 1.15 + Math.random()*.9;
  }
  if((jedaM -= dt) <= 0){
    const x = W+20, y = TANAH - 45 - Math.random()*120;
    if(!rintangan.some(r => Math.abs(r.x - x) < 110)) makanan.push({x,y});
    jedaM = .7 + Math.random()*.9;
  }
  rintangan.forEach(r => r.x -= v*dt);
  makanan.forEach(m => m.x -= v*dt);
  burung.forEach(b => b.x -= (b.v + v*.15)*dt);
  burung = burung.map(b => b.x < -40 ? buatBurung(W + 40 + Math.random()*200) : b);
  teks.forEach(t => { t.y -= 40*dt; t.umur -= dt; });
  rintangan = rintangan.filter(r => r.x > -100);
  teks = teks.filter(t => t.umur > 0);

  const badan = {x:rex.x+22, y:rex.y-62, w:50, h:60}, kepala = {x:rex.x+68, y:rex.y-90, w:36, h:30};
  const kena = (a,x,y,w,h) => a.x < x+w && a.x+a.w > x && a.y < y+h && a.y+a.h > y;

  makanan = makanan.filter(m => {
    if(kena(badan,m.x-16,m.y-16,32,32) || kena(kepala,m.x-16,m.y-16,32,32)){
      daging++; teks.push({x:m.x, y:m.y, umur:.8}); return false;
    }
    return m.x > -30;
  });
  if(rintangan.some(r => [badan,kepala].some(a => kena(a, r.x+7, TANAH-r.h+4, r.w-14, r.h)))) selesai();

  el('jarak').textContent = Math.floor(meter) + ' m';
  el('daging').textContent = daging;
  el('skor').textContent = skor();
}

function selesai(){
  status = 'over';
  const s = skor(), baru = s > rekor;
  if(baru){ rekor = s; try { localStorage.setItem('trexRekor', s); } catch(e){} }
  el('rekor').textContent = rekor;
  el('hasil').textContent = `${baru ? '🎉 Rekor baru! ' : ''}Skor ${s} · ${Math.floor(meter)} m · ${daging} daging`;
  el('over').hidden = false;
  el('btnUlang').disabled = true;
  setTimeout(() => el('btnUlang').disabled = false, 500);
}

function mulai(){
  reset(); status = 'main';
  el('mulai').hidden = true; el('over').hidden = true;
  document.activeElement.blur();
}
function lompat(){
  if(status !== 'main' || rex.lompatan >= 2) return;
  rex.vy = -LOMPAT * (rex.lompatan ? .8 : 1); rex.lompatan++;
}

addEventListener('keydown', e => {
  if(e.code !== 'Space' && e.code !== 'ArrowUp') return;
  e.preventDefault();
  if(e.repeat) return;
  if(status === 'main') lompat();
  else if(status === 'mulai' || !el('btnUlang').disabled) mulai();
});
cv.addEventListener('pointerdown', e => { e.preventDefault(); lompat(); });
el('btnMulai').onclick = mulai;
el('btnUlang').onclick = mulai;

let lalu = 0;
function putar(t){
  const dt = Math.min((t - lalu)/1000, .033); lalu = t;
  if(status !== 'over') waktu += dt;
  if(status === 'main') update(dt);
  latar();
  burung.forEach(gambarBurung);
  rintangan.forEach(gambarRintangan);
  makanan.forEach(gambarDaging);
  gambarRex();
  c.font = 'bold 18px sans-serif'; c.fillStyle = '#fff';
  teks.forEach(x => c.fillText('+25', x.x, x.y));
  requestAnimationFrame(putar);
}
reset();
status = 'main';
requestAnimationFrame(putar);
