const GOOD_SITES = [
  "docs.google.com",
  "notion.so",
  "wikipedia.org",
  "khanacademy.org",
  "canva.com",
  "linkedin.com",
  "github.com"
];

const BAD_SITES = [
  "youtube.com",
  "tiktok.com",
  "reddit.com",
  "x.com",
  "netflix.com",
  "facebook.com",
  "instagram.com"
];

const MAX_SCORE = 100;
const MIN_SCORE = 0;
const INITIAL_SCORE = 60;
const SCORE_INC = 3;
const SCORE_DEC = 5;

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["disciplineScore"], (result) => {
    if (result.disciplineScore === undefined) {
      chrome.storage.local.set({ disciplineScore: INITIAL_SCORE });
    }
  });
});

function getUrlCategory(url) {
  if (!url) return "neutral";
  
  const lowerUrl = url.toLowerCase();
  
  if (GOOD_SITES.some(site => lowerUrl.includes(site))) {
    return "good";
  }
  
  if (BAD_SITES.some(site => lowerUrl.includes(site))) {
    return "bad";
  }
  
  return "neutral";
}

function updateScore(category) {
  chrome.storage.local.get(["disciplineScore"], (result) => {
    let currentScore = result.disciplineScore;
    if (currentScore === undefined) currentScore = INITIAL_SCORE;

    let newScore = currentScore;
    
    if (category === "good") {
      newScore += SCORE_INC;
    } else if (category === "bad") {
      newScore -= SCORE_DEC;
    }

    newScore = Math.max(MIN_SCORE, Math.min(MAX_SCORE, newScore));

    if (newScore !== currentScore) {
      chrome.storage.local.set({ disciplineScore: newScore });
    }
  });
}

chrome.tabs.onActivated.addListener((activeInfo) => {
  chrome.tabs.get(activeInfo.tabId, (tab) => {
    if (chrome.runtime.lastError) return;
    
    const category = getUrlCategory(tab.url);
    updateScore(category);
  });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    const category = getUrlCategory(tab.url);
    updateScore(category);
  }
});
