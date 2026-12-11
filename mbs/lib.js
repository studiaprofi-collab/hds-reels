(() => {
const W = window;
if (!W.__hdsPatched) { W.__hdsPatched = 1;
  const oc = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function () { if (this.type === 'file') { W.__hdsInput = this; return; } return oc.call(this); };
  W.addEventListener('message', e => { if (e.origin === 'https://studiaprofi-collab.github.io' && e.data && e.data.hdsFiles) W.__hds = e.data.hdsFiles.map(f => new File([f.buf], f.name, {type: f.type})); });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
W.__sleep = sleep;
W.__hdsLoad = async (urls, ms = 180000) => { W.__hds = null; const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;top:-10px'; f.src = 'https://studiaprofi-collab.github.io/hds-reels/send.html?u=' + urls.join(',') + '&t=' + Date.now(); document.body.appendChild(f); const t0 = Date.now(); while (!W.__hds && Date.now() - t0 < ms) await sleep(500); f.remove(); return W.__hds; };
W.__hdsSet = (inp, files) => { const dt = new DataTransfer(); files.forEach(x => dt.items.add(x)); inp.files = dt.files; inp.dispatchEvent(new Event('input', {bubbles: true})); inp.dispatchEvent(new Event('change', {bubbles: true})); };
W.__btn = (txt) => [...document.querySelectorAll('[role=button],button,a')].filter(b => b.offsetParent && (b.innerText || '').trim() === txt);
W.__hdsPrep = async (it) => {
  const log = [];
  W.__hdsInput = null;
  const add = W.__btn('Добавить видео')[0]; if (!add) return 'no add btn'; add.click(); await sleep(800);
  if (!W.__hdsInput) return 'no video input';
  const vin = W.__hdsInput;
  const fs = await W.__hdsLoad([it.url_video]); if (!fs) return 'video load fail';
  W.__hdsSet(vin, fs); log.push('video ' + fs[0].size);
  // caption
  for (let k = 0; k < 20 && !document.querySelector('[contenteditable=true]'); k++) await sleep(500);
  const ed = document.querySelector('[contenteditable=true]'); ed.focus();
  const dt = new DataTransfer(); dt.setData('text/plain', it.caption); ed.dispatchEvent(new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true}));
  await sleep(600); log.push('cap ' + (ed.innerText.trim().length) + '/' + it.caption.length);
  // cover: wait for thumbnail section
  let tab; for (let k = 0; k < 60 && !(tab = W.__btn('Загрузить изображение')[0]); k++) await sleep(1000);
  if (!tab) return log.concat('no cover tab').join('; ');
  tab.click(); await sleep(800);
  W.__hdsInput = null;
  const links = W.__btn('Загрузить изображение'); links[links.length - 1].click(); await sleep(800);
  if (!W.__hdsInput) return log.concat('no cover input').join('; ');
  const cin = W.__hdsInput; const cf = await W.__hdsLoad([it.url_cover], 30000); if (!cf) return log.concat('cover load fail').join('; ');
  W.__hdsSet(cin, cf); log.push('cover ' + cf[0].size);
  await sleep(1500);
  const cb=[...document.querySelectorAll('[role=combobox]')].find(c=>/atelier|studioo/i.test(c.innerText||''));
  if (cb) { cb.click(); await sleep(800); const opts=[...document.querySelectorAll('[role=option]')].filter(e=>e.offsetParent);
    for (const o of opts) { const t=o.innerText.trim(); const isIG=/^[a-z0-9._]+$/.test(t); if (t==='Сохранить настройку') continue; if (!isIG && o.getAttribute('aria-selected')==='true') { o.click(); await sleep(600); } if (isIG && o.getAttribute('aria-selected')!=='true') { o.click(); await sleep(600);} }
    document.body.click(); await sleep(500); log.push('place ' + cb.innerText.replace(/\s+/g,' ').trim()); }
  const ed2=document.querySelector('[contenteditable=true]'); log.push('cap2 '+(ed2?ed2.innerText.trim().length:0));
  for (let k=0;k<8;k++){ const s=W.__btn('Запланировать')[0]; if (s) { s.click(); await sleep(1000); log.push('sched tab'); break; } const n=W.__btn('Далее')[0]; if(n && n.getAttribute('aria-disabled')!=='true') n.click(); await sleep(2500);}
  return log.join('; ');
};
W.__schedCheck = (dPrefix, h, m) => { const d=[...document.querySelectorAll('input')].find(i=>i.placeholder==='дд.мм.гггг').value; const hv=document.querySelector('input[aria-label=часы]').getAttribute('aria-valuenow'); const mv=document.querySelector('input[aria-label=минуты]').getAttribute('aria-valuenow'); return [d.startsWith(dPrefix) && hv===String(h) && mv===String(m), d, hv, mv]; };
W.__finish = async (dPrefix,h,m) => { const c=W.__schedCheck(dPrefix,h,m); if(!c[0]) return JSON.stringify(c); W.__btn('Расписание')[0].click(); for(let k=0;k<20;k++){ await sleep(1000); const d=[...document.querySelectorAll('[role=dialog]')].map(d=>d.innerText).join(' '); if(/запланировано/.test(d)) return 'SCHEDULED '+d.replace(/\s+/g,' ').slice(0,150);} return 'no confirm'; };
return 'lib ok';
})()
