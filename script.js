
const startMenu = document.getElementById('start-menu');
const startBtn = document.getElementById('start-btn');
const playerInput = document.getElementById('player-input');
const musicToggle = document.getElementById('music-toggle');

const characterSelect = document.getElementById('character-select');
const characters = document.querySelectorAll('.character');

const quizContainer = document.getElementById('quiz-container');
const questionContainer = document.getElementById('question-container');
const hudChar = document.getElementById('hud-character');
const playerDisplay = document.getElementById('player-display');
const pointsEl = document.getElementById('points');
const progressEl = document.getElementById('progress');

const resultContainer = document.getElementById('result-container');
const playerNameSpan = document.getElementById('player-name');
const scoreEl = document.getElementById('score');
const replayBtn = document.getElementById('replay-btn');

const bgMusic = document.getElementById('bg-music');
const correctSound = document.getElementById('correct-sound');
const wrongSound = document.getElementById('wrong-sound');
const victorySound = document.getElementById('victory-sound');

let questions = [];
let currentQuestion = 0;
let score = 0;
let playerName = '';
let selectedCharSrc = '';
let musicPlaying = false;


const fallbackQuestions = [
  { question: "En quelle année a eu lieu la Marche Verte ?", options:["1973","1975","1977","1980"], answer:"1975" },
  { question: "Qui était le roi pendant la Marche Verte ?", options:["Mohammed V","Hassan II","Mohammed VI","Abdelaziz"], answer:"Hassan II" },
  { question: "Combien de personnes ont participé (environ) ?", options:["150 000","250 000","350 000","500 000"], answer:"350 000" },
  { question: "Quel était l'objectif principal ?", options:["Récupérer le Sahara","Organiser une fête","Faire un marché","Protester"], answer:"Récupérer le Sahara" },
  { question: "Quel symbole tenaient les marcheurs ?", options:["Le drapeau","Le Coran","Les deux","Aucun"], answer:"Les deux" }
];


fetch('questions.json')
  .then(r => r.json())
  .then(data => { questions = data; })
  .catch(err => { console.warn('questions.json absent ou erreur; utilisation des questions par défaut.', err); questions = fallbackQuestions; });


startBtn.addEventListener('click', () => {
  const val = playerInput.value.trim();
  if(!val){ alert("Entre ton prénom avant de commencer !"); playerInput.focus(); return; }
  playerName = val;
  startMenu.style.display = 'none';
  characterSelect.style.display = 'block';
});


musicToggle.addEventListener('click', () => {
  if(!musicPlaying){
    bgMusic.play().catch(e => console.log('autoplay blocked', e));
    musicToggle.textContent = '🔊';
  } else {
    bgMusic.pause();
    musicToggle.textContent = '🔇';
  }
  musicPlaying = !musicPlaying;
});


characters.forEach(img => {
  img.addEventListener('click', () => {
    selectedCharSrc = img.src;
    hudChar.src = selectedCharSrc;
    characterSelect.style.display = 'none';
    quizContainer.style.display = 'block';
    playerDisplay.textContent = playerName;

    
    if(!musicPlaying){
      bgMusic.play().catch(e => console.log('music blocked', e));
      musicToggle.textContent = '🔊';
      musicPlaying = true;
    }

    
    currentQuestion = 0;
    score = 0;
    updateProgressUI(0);
    pointsEl.textContent = `Points: ${score}`;
    showQuestion();
  });
});

function showQuestion(){
  if(currentQuestion >= questions.length) return endQuiz();
  const q = questions[currentQuestion];
  questionContainer.innerHTML = `
    <h2>Question ${currentQuestion+1} / ${questions.length}</h2>
    <h2>${q.question}</h2>
    <div class="options">
      ${q.options.map(opt => `<button class="option">${opt}</button>`).join('')}
    </div>
    <div id="feedback" style="min-height:36px; margin-top:14px;"></div>
  `;

  document.querySelectorAll('.option').forEach(btn => {
    btn.addEventListener('click', () => handleAnswer(btn, q.answer));
  });
}

function handleAnswer(btn, correct){
  document.querySelectorAll('.option').forEach(b => b.disabled = true);
  const text = btn.textContent.trim();
  const feedback = document.getElementById('feedback');

  if(text === correct){
    score += 10;
    btn.classList.add('correct');
    feedback.textContent = '✅ Bonne réponse !';
    try{ correctSound.currentTime = 0; correctSound.play(); }catch(e){}
  } else {
    btn.classList.add('wrong');
    feedback.textContent = '❌ Mauvaise réponse';
    try{ wrongSound.currentTime = 0; wrongSound.play(); }catch(e){}
    
    document.querySelectorAll('.option').forEach(o => { if(o.textContent.trim()===correct) o.classList.add('correct'); });
  }

  pointsEl.textContent = `Points: ${score}`;

  
  setTimeout(()=> {
    currentQuestion++;
    const percentAfter = (currentQuestion / (questions.length)) * 100;
    updateProgressUI(percentAfter);
  }, 500);

  setTimeout(()=> {
    if(currentQuestion < questions.length) showQuestion();
    else endQuiz();
  }, 1400);
}

function updateProgressUI(percent){
  const p = Math.max(0, Math.min(100, percent));
  progressEl.style.width = p + '%';
}


function endQuiz(){
  quizContainer.style.display = 'none';
  resultContainer.style.display = 'block';
  document.getElementById('player-name').textContent = playerName;
  scoreEl.textContent = `Ton score final : ${score} points (${questions.length} questions)`;

  
  try{ victorySound.currentTime = 0; victorySound.play(); }catch(e){ console.log('victory sound blocked', e); }
  launchFlagConfetti();
}


function launchFlagConfetti(){
  const conf = document.createElement('div');
  conf.className = 'confetti';
  document.body.appendChild(conf);

  
  for(let i=0;i<18;i++){
    const f = document.createElement('img');
    f.src = 'assets/flag.png';
    f.className = 'flag-fall';
    
    const left = Math.random()*100;
    const dur = 3 + Math.random()*3; 
    const delay = Math.random()*1;
    f.style.left = left + 'vw';
    f.style.animationDuration = dur + 's';
    f.style.animationDelay = delay + 's';
    f.style.transform = `rotate(${(Math.random()*60)-30}deg)`;
    conf.appendChild(f);
  }

  
  const colors = ['#c0392b', '#2a9d8f', '#ffffff'];
  for(let i=0;i<80;i++){
    const piece = document.createElement('div');
    piece.className = 'piece';
    piece.style.background = colors[Math.floor(Math.random()*colors.length)];
    piece.style.left = Math.random()*100 + 'vw';
    piece.style.width = (6 + Math.random()*10) + 'px';
    piece.style.height = (10 + Math.random()*20) + 'px';
    piece.style.animationDuration = (2.5 + Math.random()*3) + 's';
    piece.style.animationDelay = (Math.random()*1.5) + 's';
    conf.appendChild(piece);
  }

 
  setTimeout(()=> conf.remove(), 7000);
}


replayBtn.addEventListener('click', ()=> location.reload());


playerInput.addEventListener('keydown', (e) => {
  if(e.key === 'Enter') startBtn.click();
});
