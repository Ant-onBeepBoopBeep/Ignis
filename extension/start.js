chrome.action.onClicked.addListener(async tab => {
  if (new URL(tab.url || 'about:blank').hostname !== 'web.telegram.org') {
    await chrome.action.setBadgeText({tabId:tab.id,text:'TG'});
    await chrome.action.setTitle({tabId:tab.id,title:'Откройте чат на web.telegram.org'});
    return;
  }
  await chrome.scripting.executeScript({target:{tabId:tab.id},files:['collect.js']});
});
