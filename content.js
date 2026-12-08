const BAD_SITES_LIST = [
  "youtube.com", 
  "tiktok.com", 
  "reddit.com", 
  "twitter.com", 
  "x.com", 
  "netflix.com", 
  "facebook.com", 
  "instagram.com"
];

const MOOD_THRESHOLDS = {
  HAPPY: 75,
  NEUTRAL: 40
};

const MAX_Z_INDEX = 2147483647;

const HAPPY_MESSAGES = [
  "Academic weapon 🐧",
  "Locked in! Keep it up 💪",
  "You're on fire! 🔥",
  "Straight A energy ✨",
  "Dean's list material 📚",
  "That's what I'm talking about! 🎯"
];

const NEUTRAL_MESSAGES = [
  "You're doing okay. Don't slip.",
  "Maintaining balance. Stay focused.",
  "Steady progress. Keep going.",
  "Not bad, but you can do better.",
  "Walking the line... carefully."
];

const ANGRY_BAD_SITE_MESSAGES = [
  (site) => `${site} again? Your GPA is shivering.`,
  (site) => `${site}? Really? Your degree is watching.`,
  (site) => `This is the 3rd time on ${site} today...`,
  (site) => `${site} won't pay your student loans.`,
  (site) => `${site}? Your future self is disappointed.`,
  (site) => `Scrolling ${site} while your grades scroll down?`,
  (site) => `${site} addiction detected. Intervention needed.`
];

const ANGRY_GENERAL_MESSAGES = [
  "Your discipline is freezing. Focus up.",
  "The ice is cracking. Get it together.",
  "This isn't study behavior. Do better.",
  "Your focus is melting away.",
  "Grades don't improve themselves.",
  "Time to lock in. This is embarrassing."
];

let shadowRoot = null;
let penguinImg = null;
let messageText = null;
let progressBarFill = null;
let scoreLabel = null;
let container = null;
let lastScore = null;
let toggleInput = null;
let overlay = null;

function getRandomMessage(messages) {
  return messages[Math.floor(Math.random() * messages.length)];
}

function getSiteName() {
  const hostname = window.location.hostname;
  let name = hostname.replace(/^www\./, '');
  name = name.split('.')[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function isBadSite() {
  const hostname = window.location.hostname.toLowerCase();
  return BAD_SITES_LIST.some(site => hostname.includes(site));
}

function getMood(score) {
  if (score >= MOOD_THRESHOLDS.HAPPY) {
    return {
      threshold: MOOD_THRESHOLDS.HAPPY,
      img: "penguin-happy.svg",
      getMsg: () => getRandomMessage(HAPPY_MESSAGES)
    };
  }
  
  if (score >= MOOD_THRESHOLDS.NEUTRAL) {
    return {
      threshold: MOOD_THRESHOLDS.NEUTRAL,
      img: "penguin-neutral.svg",
      getMsg: () => getRandomMessage(NEUTRAL_MESSAGES)
    };
  }
  
  return {
    threshold: 0,
    img: "penguin-angry.svg",
    getMsg: (site) => {
      if (isBadSite()) {
        const messageFunc = getRandomMessage(ANGRY_BAD_SITE_MESSAGES);
        return messageFunc(site || "This site");
      }
      return getRandomMessage(ANGRY_GENERAL_MESSAGES);
    }
  };
}

function createWidget() {
  const host = document.createElement('div');
  host.id = 'discipline-penguin-host';
  host.style.position = 'fixed';
  host.style.bottom = '0';
  host.style.right = '0';
  host.style.zIndex = MAX_Z_INDEX;
  host.style.pointerEvents = 'none';
  document.body.appendChild(host);

  shadowRoot = host.attachShadow({ mode: 'open' });

  const link = document.createElement('link');
  link.setAttribute('rel', 'stylesheet');
  link.setAttribute('href', chrome.runtime.getURL('penguin.css'));
  shadowRoot.appendChild(link);

  container = document.createElement('div');
  container.className = 'penguin-card';

  const row = document.createElement('div');
  row.className = 'penguin-row';

  penguinImg = document.createElement('img');
  penguinImg.className = 'penguin-img';
  
  messageText = document.createElement('div');
  messageText.className = 'penguin-msg';

  row.appendChild(penguinImg);
  row.appendChild(messageText);

  const progressContainer = document.createElement('div');
  progressContainer.className = 'progress-container';

  const barBg = document.createElement('div');
  barBg.className = 'progress-bar-bg';

  progressBarFill = document.createElement('div');
  progressBarFill.className = 'progress-bar-fill';

  barBg.appendChild(progressBarFill);

  scoreLabel = document.createElement('div');
  scoreLabel.className = 'score-label';

  progressContainer.appendChild(barBg);
  progressContainer.appendChild(scoreLabel);

  const toggleContainer = document.createElement('div');
  toggleContainer.className = 'toggle-container';
  
  const toggleLabel = document.createElement('span');
  toggleLabel.className = 'toggle-label';
  toggleLabel.textContent = 'Focus Mode';

  const switchLabel = document.createElement('label');
  switchLabel.className = 'switch';

  toggleInput = document.createElement('input');
  toggleInput.type = 'checkbox';
  
  toggleInput.addEventListener('change', (e) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ isFocusMode: e.target.checked });
    }
  });

  const slider = document.createElement('span');
  slider.className = 'slider';

  switchLabel.appendChild(toggleInput);
  switchLabel.appendChild(slider);
  
  toggleContainer.appendChild(toggleLabel);
  toggleContainer.appendChild(switchLabel);

  container.appendChild(row);
  container.appendChild(progressContainer);
  container.appendChild(toggleContainer);

  shadowRoot.appendChild(container);
}

function createOverlay() {
  if (overlay) return;

  const host = document.getElementById('discipline-penguin-host');
  if (host) host.style.pointerEvents = 'auto';

  overlay = document.createElement('div');
  overlay.className = 'focus-overlay';

  overlay.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  const main = document.createElement('div');
  main.className = 'focus-main';

  const penguin = document.createElement('img');
  penguin.className = 'focus-penguin';
  penguin.src = chrome.runtime.getURL('images/penguin-angry.svg');

  const msg = document.createElement('div');
  msg.className = 'focus-msg';
  msg.textContent = 'This site is paused while you study.';

  const btn = document.createElement('button');
  btn.className = 'focus-btn';
  btn.textContent = 'Disable Focus Mode';
  btn.onclick = (e) => {
    e.stopPropagation();
    removeOverlay();
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ isFocusMode: false });
    }
  };

  main.appendChild(penguin);
  main.appendChild(msg);

  overlay.appendChild(main);
  overlay.appendChild(btn);

  shadowRoot.appendChild(overlay);
}

function removeOverlay() {
  if (overlay) {
    overlay.remove();
    overlay = null;
  }
  const host = document.getElementById('discipline-penguin-host');
  if (host) host.style.pointerEvents = 'none';
}

function triggerAnimation(element, animationClass) {
  element.classList.remove(animationClass);
  void element.offsetWidth;
  element.classList.add(animationClass);
  setTimeout(() => {
    element.classList.remove(animationClass);
  }, 600);
}

function updateUI(score, isFocusMode) {
  if (!shadowRoot) createWidget();

  if (toggleInput.checked !== isFocusMode) {
    toggleInput.checked = isFocusMode;
  }

  if (isFocusMode && isBadSite()) {
    createOverlay();
    container.style.display = 'none';
  } else {
    removeOverlay();
    container.style.display = 'flex';
  }

  const mood = getMood(score);
  
  const imgUrl = chrome.runtime.getURL(`images/${mood.img}`);
  if (penguinImg.src !== imgUrl) {
    penguinImg.src = imgUrl;
  }

  messageText.textContent = mood.getMsg(getSiteName());

  progressBarFill.style.width = `${score}%`;
  
  let color = '#F44336';
  if (score >= 75) color = '#4CAF50';
  else if (score >= 40) color = '#FFC107';
  progressBarFill.style.backgroundColor = color;

  scoreLabel.textContent = `Discipline: ${score}%`;

  if (lastScore !== null && !overlay) {
    if (score < lastScore) {
      triggerAnimation(penguinImg, 'shake');
      triggerAnimation(container, 'shake');
    } else if (score > lastScore && score >= 75) {
      triggerAnimation(penguinImg, 'bounce');
    }
  }
  lastScore = score;
}

chrome.storage.local.get(["disciplineScore", "isFocusMode"], (result) => {
  const score = result.disciplineScore !== undefined ? result.disciplineScore : 60;
  const isFocusMode = result.isFocusMode || false;
  lastScore = score;
  updateUI(score, isFocusMode);
});

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local') {
    chrome.storage.local.get(["disciplineScore", "isFocusMode"], (result) => {
       updateUI(
         result.disciplineScore !== undefined ? result.disciplineScore : 60,
         result.isFocusMode || false
       );
    });
  }
});
