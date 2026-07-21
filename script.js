let flashcards = [
  { id: 1, category: 'biology', front: 'What is the function of Mitochondria?', back: 'Produces cellular energy in the form of ATP.' },
  { id: 2, category: 'biology', front: 'Define Photosynthesis.', back: 'Process used by plants to convert light into chemical energy.' },
  { id: 3, category: 'cs', front: 'What does Big-O notation measure?', back: 'Algorithm time and space complexity efficiency.' },
  { id: 4, category: 'cs', front: 'What are the 4 pillars of OOP?', back: 'Encapsulation, Abstraction, Inheritance, and Polymorphism.' },
  { id: 5, category: 'history', front: 'When was the Magna Carta signed?', back: 'In 1215 AD in England.' }
];

let currentIndex = 0;
let knownCount = 0;
let dontKnowCount = 0;
let isFlipped = false;
let autoRead = true;

document.addEventListener('DOMContentLoaded', () => {
  renderList();
  setupEvents();
});

function renderList() {
  document.getElementById('statCardsCount').innerText = flashcards.length;
  const list = document.getElementById('cardList');
  list.innerHTML = flashcards.map(c => `
    <div class="card-item">
      <span>${c.front}</span>
      <button onclick="deleteCard(${c.id})" style="background:none;color:red;padding:0;">🗑️</button>
    </div>
  `).join('');
}

function deleteCard(id) {
  flashcards = flashcards.filter(c => c.id !== id);
  renderList();
}

function switchView(view) {
  document.getElementById('homeView').classList.remove('active');
  document.getElementById('studyView').classList.remove('active');
  document.getElementById('resultsView').classList.remove('active');

  if (view === 'home') document.getElementById('homeView').classList.add('active');
  if (view === 'study') { document.getElementById('studyView').classList.add('active'); startSession(); }
  if (view === 'results') { document.getElementById('resultsView').classList.add('active'); showResults(); }
}

function startSession() {
  currentIndex = 0; knownCount = 0; dontKnowCount = 0;
  loadCard();
}

function loadCard() {
  if (flashcards.length === 0) return switchView('home');
  isFlipped = false;
  document.getElementById('flashcard').classList.remove('flipped');
  const c = flashcards[currentIndex];
  document.getElementById('cardQuestionText').innerText = c.front;
  document.getElementById('cardAnswerText').innerText = c.back;
  document.getElementById('studyProgress').innerText = `Card ${currentIndex + 1} of ${flashcards.length}`;
  if (autoRead) speak(c.front);
}

function toggleFlip() {
  isFlipped = !isFlipped;
  document.getElementById('flashcard').classList.toggle('flipped');
  if (autoRead) speak(isFlipped ? flashcards[currentIndex].back : flashcards[currentIndex].front);
}

function speak(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }
}

function answer(known) {
  if (known) knownCount++; else dontKnowCount++;
  if (currentIndex + 1 < flashcards.length) { currentIndex++; loadCard(); }
  else switchView('results');
}

function showResults() {
  const total = knownCount + dontKnowCount;
  document.getElementById('scorePercent').innerText = `${Math.round((knownCount / total) * 100)}%`;
  document.getElementById('resKnow').innerText = knownCount;
  document.getElementById('resDontKnow').innerText = dontKnowCount;
  document.getElementById('statMasteredCount').innerText = knownCount;
}

function setupEvents() {
  document.getElementById('themeToggleBtn').addEventListener('click', () => document.body.classList.toggle('dark-mode'));
  document.getElementById('autoReadToggle').addEventListener('click', (e) => {
    autoRead = !autoRead;
    e.target.innerText = autoRead ? '🔊 Auto-Read: ON' : '🔇 Auto-Read: OFF';
  });

  document.getElementById('startStudyBtn').addEventListener('click', () => switchView('study'));
  document.getElementById('studyBackHomeBtn').addEventListener('click', () => switchView('home'));
  document.getElementById('resultsBackHomeBtn').addEventListener('click', () => switchView('home'));
  document.getElementById('startOverBtn').addEventListener('click', () => switchView('study'));

  document.getElementById('flipBtn').addEventListener('click', toggleFlip);
  document.getElementById('flashcard').addEventListener('click', toggleFlip);
  document.getElementById('knowBtn').addEventListener('click', () => answer(true));
  document.getElementById('dontKnowBtn').addEventListener('click', () => answer(false));
  document.getElementById('studyVoiceReplay').addEventListener('click', () => speak(isFlipped ? flashcards[currentIndex].back : flashcards[currentIndex].front));

  const modal = document.getElementById('addModal');
  document.getElementById('openAddModalBtn').addEventListener('click', () => modal.classList.add('active'));
  document.getElementById('cancelModalBtn').addEventListener('click', () => modal.classList.remove('active'));
  document.getElementById('addCardForm').addEventListener('submit', (e) => {
    e.preventDefault();
    flashcards.push({
      id: Date.now(),
      category: document.getElementById('newCardCategory').value,
      front: document.getElementById('newCardFront').value,
      back: document.getElementById('newCardBack').value
    });
    renderList();
    modal.classList.remove('active');
    document.getElementById('addCardForm').reset();
  });
}