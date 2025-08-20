/* ========== CONFIG ========== */
const PASSWORD = "fulfos"; // gate password (case-insensitive)
const BIRTHDAY_MONTH = 8;  // August
const BIRTHDAY_DAY = 14;   // 21st

/* ========== ELEMENTS ========== */
const gate = document.getElementById('gate');
const pwdInput = document.getElementById('pwd');
const unlockBtn = document.getElementById('unlockBtn');
const pwError = document.getElementById('pwError');

const preIntro = document.getElementById('preIntro');
const heartDoorLeft = document.querySelector('.heart-left');
const heartDoorRight = document.querySelector('.heart-right');

const countdownScreen = document.getElementById('countdownScreen');
const enterEarlyBtn = document.getElementById('enterEarly');
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');

const mainPage = document.getElementById('mainPage');
const sparkleNickname = document.getElementById('sparkleNickname');
const openNoteBtn = document.getElementById('openNote');
const noteEl = document.getElementById('note');
const gallery = document.getElementById('gallery');
const cake = document.getElementById('cake');
const flames = document.querySelectorAll('.flame');
const bloom = document.getElementById('bloom');
const heartTrail = document.getElementById('heartTrail');

const confettiCanvas = document.getElementById('confetti');
const petalsCanvas = document.getElementById('petals');

/* ========== UTIL: get target birthday (next occurrence if needed) ========== */
function getNextBirthday(now = new Date()){
  // Use local time from browser. Decide year.
  const year = 2025;
  let candidate = new Date(year, BIRTHDAY_MONTH - 1, BIRTHDAY_DAY, 0, 0, 0, 0);
  // If today is same day but time already past midnight, treat as today -> show main
  if (candidate < now && !(candidate.toDateString() === now.toDateString())) {
    candidate = new Date(year + 1, BIRTHDAY_MONTH - 1, BIRTHDAY_DAY);
  }
  return candidate;
}

/* ========== GATE: unlock handling ========== */
unlockBtn.addEventListener('click', tryUnlock);
pwdInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlock(); });

function tryUnlock(){
  const val = (pwdInput.value || '').trim().toLowerCase();
  if (val === PASSWORD.toLowerCase()){
    pwError.classList.add('hidden');
    openAfterUnlock();
  } else {
    pwError.classList.remove('hidden');
    pwdInput.value = '';
    pwdInput.focus();
    setTimeout(()=> pwError.classList.add('hidden'), 2500);
  }
}

/* ========== AFTER UNLOCK: show pre-intro -> countdown or main ========== */
function openAfterUnlock(){
  // hide gate, show pre-intro first
  gate.classList.add('hidden');
  preIntro.classList.remove('hidden');
  // animate heart door open
  setTimeout(()=> {
    heartDoorLeft.style.transform = 'translateX(-80px) rotate(-10deg)';
    heartDoorRight.style.transform = 'translateX(80px) rotate(10deg)';
  }, 260);
  // after brief intro show countdown screen (or directly main if today)
  setTimeout(()=> {
    preIntro.classList.add('hidden');
    // decide whether to show countdown or main
    const now = new Date();
    const target = getNextBirthday(now);
    const isToday = (new Date().toDateString() === target.toDateString());
    if (isToday && now < new Date(target.getFullYear(), target.getMonth(), target.getDate(), 23,59,59,999)) {
      showMainPage();
    } else {
      showCountdown();
    }
  }, 1500);
}

/* ========== COUNTDOWN ========== */
let countdownInterval;
function showCountdown(){
  countdownScreen.classList.remove('hidden');
  updateCountdown(); // immediate
  countdownInterval = setInterval(updateCountdown, 600);
}
function updateCountdown(){
  const now = new Date();
  const target = getNextBirthday(now);
  const diff = target - now;
  if (diff <= 0){
    // time arrived
    clearInterval(countdownInterval);
    countdownScreen.classList.add('hidden');
    showMainPage();
    return;
  }
  const s = Math.floor(diff / 1000);
  const days = Math.floor(s / (3600 * 24));
  const hours = Math.floor((s % (3600 * 24)) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  daysEl.textContent = days;
  hoursEl.textContent = String(hours).padStart(2,'0');
  minutesEl.textContent = String(minutes).padStart(2,'0');
  secondsEl.textContent = String(seconds).padStart(2,'0');
}
enterEarlyBtn.addEventListener('click', () => {
  clearInterval(countdownInterval);
  countdownScreen.classList.add('hidden');
  showMainPage();
});

/* ========== MAIN PAGE: nickname sparkle letters ========== */
function typeSparkleName(name = "Fulfos Picchi"){
  sparkleNickname.innerHTML = ''; // clear
  const letters = [...name];
  letters.forEach((ch, idx) => {
    const span = document.createElement('span');
    span.className = 'sparkle-letter';
    span.textContent = ch;
    span.style.display = 'inline-block';
    span.style.opacity = '0';
    span.style.transform = 'translateY(8px) scale(0.96)';
    // staggered reveal
    setTimeout(()=>{
      span.style.transition = 'all 380ms cubic-bezier(.2,.8,.2,1)';
      span.style.opacity = '1';
      span.style.transform = 'translateY(0) scale(1)';
      // tiny sparkles
      span.animate([{filter:'drop-shadow(0 0 0 rgba(0,0,0,0))'},{filter:'drop-shadow(0 8px 22px rgba(255,93,158,0.15))'}], {duration:900, fill:'forwards'});
    }, idx * 80);
    sparkleNickname.appendChild(span);
  });
}

/* ========== GALLERY: shuffle on load ========== */
function shuffleGallery(){
  const items = Array.from(gallery.querySelectorAll('.polaroid'));
  // random rotation var
  items.forEach(it => it.style.setProperty('--r', Math.random().toFixed(2)));
  // shuffle DOM order
  for (let i = items.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    gallery.appendChild(items[j]);
    items.splice(j, 1);
  }
}

/* ========== HEART TRAIL: small hearts follow cursor ========== */
document.addEventListener('mousemove', e => {
  const heart = document.createElement('div');
  heart.className = 'trail-heart';
  heart.textContent = '❤';
  heart.style.position = 'fixed';
  heart.style.left = (e.clientX - 8) + 'px';
  heart.style.top = (e.clientY - 8) + 'px';
  heart.style.fontSize = (8 + Math.random() * 12) + 'px';
  heart.style.opacity = '0.95';
  heart.style.pointerEvents = 'none';
  heart.style.zIndex = 9999;
  document.body.appendChild(heart);
  heart.animate([{ transform: 'translateY(0) scale(1)', opacity: 0.95 }, { transform: 'translateY(-18px) scale(.8)', opacity: 0 }], { duration: 700 + Math.random()*300, easing:'ease-out', fill:'forwards' });
  setTimeout(() => heart.remove(), 1200);
});

/* ========== CONFETTI & PETALS: canvas based ========== */
function setupCanvases(){
  [confettiCanvas, petalsCanvas].forEach(c => {
    c.width = innerWidth;
    c.height = innerHeight;
    c.style.zIndex = 0;
  });
}
window.addEventListener('resize', setupCanvases);
setupCanvases();

const cctx = confettiCanvas.getContext('2d');
const pctx = petalsCanvas.getContext('2d');
let confettiPieces = [];
let petals = [];

function initParticles(){
  confettiPieces = [];
  petals = [];
  const cw = innerWidth, ch = innerHeight;
  for(let i=0;i<90;i++){
    confettiPieces.push({
      x: Math.random()*cw,
      y: Math.random()*ch - ch,
      size: 6 + Math.random()*8,
      color: ['#ff6b9a','#ff9bb0','#ffd26a','#ffb88c','#ffd6e0'][Math.floor(Math.random()*5)],
      speed: 1 + Math.random()*3,
      rot: Math.random()*360,
      swing: Math.random()*0.9
    });
  }
  for(let i=0;i<30;i++){
    petals.push({
      x: Math.random()*cw,
      y: Math.random()*ch,
      size: 14 + Math.random()*18,
      speed: 0.6 + Math.random()*1.6,
      angle: Math.random()*Math.PI*2,
      rot: Math.random()*360
    });
  }
}
initParticles();

function draw(){
  const w = innerWidth, h = innerHeight;
  cctx.clearRect(0,0,w,h);
  pctx.clearRect(0,0,w,h);
  // confetti
  for (const p of confettiPieces){
    cctx.save();
    cctx.translate(p.x, p.y);
    cctx.rotate(p.rot * Math.PI/180);
    cctx.fillStyle = p.color;
    cctx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.6);
    cctx.restore();
    p.y += p.speed;
    p.x += Math.sin(p.y * 0.01) * p.swing;
    p.rot += p.speed * 0.6;
    if (p.y > h + 20){ p.y = -20; p.x = Math.random()*w; }
  }
  // petals
  for (const pt of petals){
    pctx.save();
    pctx.translate(pt.x, pt.y);
    pctx.rotate(pt.angle);
    pctx.fillStyle = 'rgba(255,180,205,0.92)';
    pctx.beginPath();
    pctx.ellipse(0, 0, pt.size/2, pt.size/3, Math.PI/4, 0, Math.PI*2);
    pctx.fill();
    pctx.restore();
    pt.y += pt.speed;
    pt.x += Math.sin(pt.y * 0.01) * 0.6;
    pt.angle += 0.02;
    if (pt.y > h + 20){ pt.y = -10; pt.x = Math.random()*w; }
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

/* utility helper: small confetti burst */
function confettiBurst(count=30){
  for (let i=0;i<count;i++){
    confettiPieces.push({
      x: Math.random()*innerWidth,
      y: Math.random()*innerHeight*0.2,
      size: 6 + Math.random()*8,
      color: ['#ff6b9a','#ff9bb0','#ffd26a','#ffb88c','#ffd6e0'][Math.floor(Math.random()*5)],
      speed: 2 + Math.random()*4,
      rot: Math.random()*360,
      swing: Math.random()*1.6
    });
  }
}

/* ========== NICKNAME CLICK SURPRISE ========== */
document.getElementById('sparkleNickname').addEventListener('click', () => {
  confettiBurst(40);
});

/* ========== CAKE: blow and celebrate ========== */
let cakeCelebrated = false;
function celebrateCake(){
  if (cakeCelebrated) return;
  cakeCelebrated = true;
  // hide flames
  flames.forEach(f => f.style.display = 'none');
  // pop a confetti show + bloom appear
  confettiBurst(120);
  setTimeout(()=> {
    bloom.classList.remove('hidden');
    // show final message inside bloom (bloom already animates via CSS)
  }, 700);
  // small bounce on cake
  cake.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 700, easing: 'ease-out' });
}
cake.addEventListener('click', celebrateCake);
cake.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') celebrateCake(); });

/* ========== OPEN NOTE toggle ========== */
openNoteBtn.addEventListener('click', () => {
  noteEl.classList.toggle('hidden');
});

/* ========== SHOW MAIN PAGE ========== */
function showMainPage(){
  // reveal main page
  mainPage.classList.remove('hidden');
  // generate sparkle nickname text
  typeSparkleName("Fulfos Picchi");
  // shuffle gallery
  shuffleGallery();
  // reveal first intro animations: small delayed confetti/petals boost
  setTimeout(()=> confettiBurst(30), 350);
}

/* ========== init: if gate disabled -> automatically open (for dev) ========== */
// start with gate visible; focus input
pwdInput.focus();

/* If you want to bypass gate while testing locally uncomment: */
// setTimeout(()=> { openAfterUnlock(); }, 400);




// Modal references
const celebrationModal = document.getElementById('celebrationModal');
const btnYes = document.getElementById('btnYes');
const btnNo = document.getElementById('btnNo');
const reactionMessage = document.getElementById('reactionMessage');
const video = document.getElementById('boroVaiaVideo');

// Show celebration modal on cake click
document.querySelector('.cake').addEventListener('click', () => {
  celebrationModal.classList.remove('hidden');
  reactionMessage.textContent = '';
  video.currentTime = 0;
  video.pause();
});

// Yes button reaction
btnYes.addEventListener('click', () => {
  reactionMessage.textContent = '🎉 Yay! Thank you! 🎉';
  video.play();
  // When video ends or is paused (closed), show message for 5s
  const showMsg = () => {
    video.removeEventListener('ended', showMsg);
    video.removeEventListener('pause', showMsg);
    goToMainContent(true);
  };
  video.addEventListener('ended', showMsg);
  video.addEventListener('pause', showMsg);
});

// No button reaction
btnNo.addEventListener('click', () => {
  reactionMessage.textContent = '😢 Oh no! Maybe next time...';
  video.pause();
  goToMainContent(false);
});

// Function to simulate going to main content (could be countdown or wish)
function goToMainContent(happy) {
  celebrationModal.classList.add('hidden');
  if (happy) {
    startHappyAnimation();
  } else {
    startSadAnimation();
  }
  // Show birthday message for 5 seconds after video is closed
  showBirthdayMessage();
}

function showBirthdayMessage() {
  // Create overlay
  let msg = document.createElement('div');
  msg.id = 'birthdayMessageOverlay';
  msg.style.position = 'fixed';
  msg.style.top = '0';
  msg.style.left = '0';
  msg.style.width = '100vw';
  msg.style.height = '100vh';
  msg.style.background = 'rgba(0,0,0,0.7)';
  msg.style.display = 'flex';
  msg.style.flexDirection = 'column';
  msg.style.justifyContent = 'center';
  msg.style.alignItems = 'center';
  msg.style.zIndex = '9999';
  msg.style.color = '#fff';
  msg.style.fontSize = '2rem';
  msg.style.textAlign = 'center';
  msg.innerHTML = `<h2>Happy Birthday, Fulfos Picchi 🌸</h2><p style="font-size:1.2rem;max-width:90vw;">May your year be full of small wonders and big smiles — love always.</p>`;
  document.body.appendChild(msg);
  setTimeout(() => {
    msg.remove();
  }, 5000);
}

// Example happy animation
function startHappyAnimation() {
  alert("Happy animation starts!");
  // You can add confetti intensify or sparkle effect here
}

// Example sad animation
function startSadAnimation() {
  alert("Sad animation starts...");
  // You can add sad emoji rain or subtle effect here
}

/* ---------- Gallery navigation ----------- */
const gallerySection = document.getElementById('gallery');
const polaroids = Array.from(gallerySection.querySelectorAll('.polaroid'));
let currentIndex = 0;

// Show/hide arrows depending on position
const prevBtn = document.getElementById('prevImg');
const nextBtn = document.getElementById('nextImg');

function updateGalleryNav() {
  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === polaroids.length - 1;
}

// Show only one polaroid at a time, rest hidden
function updateGallery() {
  polaroids.forEach((p, idx) => {
    p.style.display = idx === currentIndex ? 'block' : 'none';
  });
  updateGalleryNav();
}

updateGallery();

prevBtn.addEventListener('click', () => {
  if(currentIndex > 0) {
    currentIndex--;
    updateGallery();
  }
});
nextBtn.addEventListener('click', () => {
  if(currentIndex < polaroids.length -1) {
    currentIndex++;
    updateGallery();
  }
});

// Swipe support for mobile
let touchStartX = 0;
let touchEndX = 0;
gallery.addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].screenX;
});
gallery.addEventListener('touchend', e => {
  touchEndX = e.changedTouches[0].screenX;
  handleSwipeGesture();
});
function handleSwipeGesture() {
  if (touchEndX < touchStartX - 30) {
    // swipe left
    if(currentIndex < polaroids.length -1) {
      currentIndex++;
      updateGallery();
    }
  }
  if (touchEndX > touchStartX + 30) {
    // swipe right
    if(currentIndex > 0) {
      currentIndex--;
      updateGallery();
    }
  }
}


function startHappyAnimation() {
  const duration = 3000;
  const confettiCount = 150;
  const confettiColors = ['#ff6b9a', '#ff9bb0', '#ffd26a', '#fff5d7'];
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.top = '0';
  container.style.left = '0';
  container.style.width = '100vw';
  container.style.height = '100vh';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '10000';
  document.body.appendChild(container);

  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement('div');
    confetti.style.position = 'absolute';
    confetti.style.width = '8px';
    confetti.style.height = '8px';
    confetti.style.backgroundColor = confettiColors[Math.floor(Math.random() * confettiColors.length)];
    confetti.style.top = '50%';
    confetti.style.left = '50%';
    confetti.style.borderRadius = '50%';
    confetti.style.opacity = '1';
    confetti.style.transform = `translate(0, 0) scale(1)`;
    container.appendChild(confetti);

    const angle = Math.random() * 2 * Math.PI;
    const radius = Math.random() * 300 + 100;

    confetti.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { 
        transform: `translate(${Math.cos(angle) * radius}px, ${Math.sin(angle) * radius}px) scale(0)`,
        opacity: 0 
      }
    ], {
      duration: duration,
      easing: 'ease-out',
      fill: 'forwards',
      delay: Math.random() * 500
    });
  }

  // Remove confetti container after animation
  setTimeout(() => {
    container.remove();
  }, duration + 600);
}



function startSadAnimation() {
  const duration = 3000;
  const heartCount = 80;
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.top = '0';
  container.style.left = '0';
  container.style.width = '100vw';
  container.style.height = '100vh';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '10000';
  document.body.appendChild(container);

  for (let i = 0; i < heartCount; i++) {
    const heart = document.createElement('div');
    heart.textContent = '💙';
    heart.style.position = 'absolute';
    heart.style.fontSize = `${Math.random() * 20 + 10}px`;
    heart.style.opacity = '1';
    heart.style.top = `${Math.random() * 100}%`;
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.userSelect = 'none';
    container.appendChild(heart);

    heart.animate([
      { transform: 'translateY(0)', opacity: 1 },
      { transform: `translateY(${window.innerHeight + 50}px)`, opacity: 0 }
    ], {
      duration: duration + Math.random() * 2000,
      easing: 'linear',
      fill: 'forwards',
      delay: Math.random() * 1000
    });
  }

  // Fade out container after animation
  container.animate([
    { opacity: 1 },
    { opacity: 0 }
  ], {
    duration: duration,
    delay: duration,
    fill: 'forwards'
  });

  setTimeout(() => {
    container.remove();
  }, duration * 2 + 1000);
}
