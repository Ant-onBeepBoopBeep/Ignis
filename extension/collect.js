(() => {
  if (document.querySelector('#ignis-panel')) return;
  const host=document.createElement('div');
  host.id='ignis-panel';
  host.style.cssText='position:fixed;z-index:2147483647;right:16px;bottom:16px;width:325px;max-width:94vw';
  document.body.append(host);
  const ui=host.attachShadow({mode:'closed'});
  ui.innerHTML=`<style>*{box-sizing:border-box}section{background:#fff;color:#20232b;padding:18px;border:1px solid #bbb;border-radius:12px;box-shadow:0 4px 24px #0003;font:14px/1.45 "Segoe UI",sans-serif}strong{font-size:20px}button,input{font:inherit;margin:4px 0;padding:6px}input{width:100%}button{cursor:pointer}#close{float:right}p{margin:8px 0}</style><section><button id="close" aria-label="Закрыть">×</button><strong>Игнис</strong><p>Открой начальный пост. Сбор идёт от текущего экрана к новым сообщениям.</p><label>Хештег<input id="tag" placeholder="#название"></label><button id="go">Найти главы</button> <button id="stop" disabled>Пауза</button><p id="status" role="status"></p><button id="save" disabled>Сохранить для Игниса</button></section>`;
  const el=id=>ui.getElementById(id);
  let origin;
  const rows=new Map();
  let running=false, timer, topic='';
  const selector='.bubble[data-mid], .Message[data-message-id], .Message[id^="message-"]';
  function visibleMessages(){
    return [...document.querySelectorAll(selector)].filter(m=>m.getClientRects().length);
  }
  function pause(msg){
    running=false;clearTimeout(timer);el('go').disabled=false;el('stop').disabled=true;el('status').textContent=msg;
  }
  function collect(messages){
    for(const m of messages){
      const textNode=m.querySelector('.message, .text-content') || m;
      const text=textNode.innerText || '';
      const tags=text.match(/#[\p{L}\p{N}_]+/gu)||[];
      if(!tags.some(t=>t.toLowerCase()===topic))continue;
      const id=m.dataset.mid || m.dataset.messageId || m.id;
      const chapter=/(?:глава|главы|chapter)\s*[№#]?\s*\d+/i;
      let linked=false;
      for(const a of textNode.querySelectorAll('a[href]')){
        let label=a.innerText.trim();
        if(/^читать$/i.test(label)){
          const range=document.createRange();
          range.selectNodeContents(textNode);
          range.setEndBefore(a);
          const prefix=range.toString().slice(-80);
          const num=prefix.match(/(\d+)\s*глава\s*[-–—:]?\s*$/i);
          if(num)label='Глава '+num[1];
          else if(chapter.test(prefix.split('\n').pop()))label=prefix.match(/(?:глава|chapter)\s*[№#]?\s*\d+\s*[-–—:]?\s*$/i)?.[0].replace(/\s*[-–—:]\s*$/,'') || label;
        }
        if(!chapter.test(label))continue;
        let url=a.href;
        if(!url.startsWith('https://') || !['telegra.ph','te.legra.ph','graph.org','teletype.in'].includes(new URL(url).hostname))continue;
        rows.set(id+'|'+url,{label,url});linked=true;
      }
      if(!linked){
        const lines=text.split(/\n/).map(x=>x.trim()).filter(Boolean);
        const pos=lines.findIndex(l=>chapter.test(l)&&l.length<110);
        const body=lines.slice(pos+1).filter(l=>!l.toLowerCase().includes(topic)).join('\n');
        if(pos>=0 && body.length>=80)rows.set(id+'|text',{label:lines[pos],text:body});
      }
    }
    el('save').disabled=!rows.size;
  }
  el('go').onclick=()=>{
    origin ??= location.pathname+location.hash; if(location.pathname+location.hash!==origin){pause('Чат изменился. Закрой панель и открой её в нужном чате.');return;}
    const tag=el('tag').value.trim().replace(/^\\?#/,'').toLowerCase();
    if(!/^[\p{L}\p{N}_]+$/u.test(tag)){el('status').textContent='Введи один хештег.';return;}
    topic='#'+tag;
    const msgs=visibleMessages();
    const first=msgs.find(m=>m.getBoundingClientRect().bottom>0 && m.getBoundingClientRect().top<innerHeight);
    if(!first){pause('Сообщения не видны. Открой пост в Telegram Web и повтори.');return;}
    let pane=first.parentElement;
    while(pane && !(pane.scrollHeight>pane.clientHeight && /auto|scroll|overlay/.test(getComputedStyle(pane).overflowY)))pane=pane.parentElement;
    el('tag').disabled=true;running=true;el('go').disabled=true;el('stop').disabled=false;
    let idle=0;
    function step(){
      if(!running)return;
      if(location.pathname+location.hash!==origin || !first.isConnected && pane && !pane.isConnected){pause('Страница изменилась. Можно сохранить уже найденное.');return;}
      const list=visibleMessages().filter(m=>!pane || pane.contains(m));
      const ref=pane?pane.getBoundingClientRect():{top:0,bottom:innerHeight};
      collect(list.filter(m=>{const r=m.getBoundingClientRect();return r.bottom>ref.top && r.top<ref.bottom;}));
      el('status').textContent='Найдено разделов: '+rows.size;
      if(!pane){pause('Текущий экран проверен. Разделов: '+rows.size);return;}
      const y=pane.scrollTop;pane.scrollTop+=Math.max(1,pane.clientHeight*.72);
      idle=Math.abs(pane.scrollTop-y)<1?idle+1:0;
      if(idle>=10){pause('Прокрутка остановилась. Найдено разделов: '+rows.size);return;}
      timer=setTimeout(step,450);
    }
    step();
  };
  el('stop').onclick=()=>pause('На паузе. Разделов: '+rows.size);
  el('close').onclick=()=>{pause('');host.remove();};
  el('save').onclick=()=>{
    pause('Список сохранён для импорта в Игнис.');
    const data={format:'ignis-1',tag:topic,entries:[...rows.values()]};
    const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=topic.slice(1)+'.ignis';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
})();

