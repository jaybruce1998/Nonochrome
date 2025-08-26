chrome.action.onClicked.addListener((tab) => {
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["solver.js"],
    world: "MAIN"   // <-- run inside the page’s JS context
  });
});