const get = (id) => document.getElementById(id);
const install = get('install');
let deferred, session, selected = 'desktop', run;
window.addEventListener('beforeinstallprompt', event=>{event.preventDefault();deferred=event;});
get('save').addEventListener('click',async()=>{
  if (deferred) { const prompt=deferred; deferred=null; try { await prompt.prompt(); return; } catch {} }
  install.showModal();
});
async function start(mode) {
  if (run) return;
  selected=mode;
  document.body.dataset.mode=mode;
  get('launch').hidden=true;
  get('work').hidden=false;
  get('mode').textContent=mode==='iphone'?'Switch to Desktop Mode':'Switch to iPhone Mode';
  if (session) { session.setMode(mode); return; }
  const viewport=get('viewport');
  viewport.setAttribute('aria-busy','true');
  run=import('./review.js').then(module=> {
    session=module.createReview(viewport,mode);
    viewport.focus({preventScroll:true});
  }).catch(error=>{
    console.error(error);
    get('render-failure').textContent='The 3D preview could not start. Enable WebGL 2 or try a supported browser with hardware acceleration.';
    get('render-failure').hidden=false;
  }).finally(()=>{viewport.removeAttribute('aria-busy');run=null;});
}
get('desktop').addEventListener('click',()=>start('desktop'));
get('iphone').addEventListener('click',()=>start('iphone'));
get('mode').addEventListener('click',()=>start(selected==='iphone'?'desktop':'iphone'));
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register(new URL('./sw.js',document.baseURI))
    .then(async registration=>{
      const offerUpdate=()=>{ if (registration.waiting && navigator.serviceWorker.controller) get('apply-update').hidden=false; };
      offerUpdate();
      registration.addEventListener('updatefound',()=>{
        const incoming=registration.installing;
        incoming?.addEventListener('statechange',offerUpdate);
      });
      get('apply-update').addEventListener('click',()=>{
        if (!registration.waiting || !window.confirm('Reload to update? Any open local model will need to be reopened.')) return;
        navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});
        registration.waiting.postMessage({type:'SKIP_WAITING'});
      });
      const active=await navigator.serviceWorker.ready;
      if (registration.scope === active.scope && active.active) get('offline').textContent='Offline demo ready';
    })
    .catch(()=>{get('offline').textContent='Offline setup unavailable';});
} else {
  get('offline').textContent='Offline setup requires the production build';
}
