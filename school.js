(() => {
  'use strict';
  const one = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const menu = one('.burger');
  const mast = one('.mast');
  function openMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mast.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => {
    const next = !mast.classList.contains('open');
    openMenu(next);
    if(next) one('nav a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) openMenu(false); });
  document.addEventListener('focusin', e => { if (!mast.contains(e.target)) openMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mast.classList.contains('open')) {
      openMenu(false);
      menu.focus({preventScroll:true});
    }
  });
  window.matchMedia('(min-width:901px)').addEventListener('change', () => openMenu(false));

  // One selection follows the visitor from the board to the lesson plan.
  const switches = all('[data-track]');
  const audience = all('[data-for]');
  const parameters = new URLSearchParams(location.search);
  function choose(track) {
    one('#kids').hidden = track !== 'child';
    one('#puzzle').hidden = track !== 'adult';
    audience.forEach(item => {item.hidden = item.dataset.for !== track});
    switches.filter(b=>b.tagName==='BUTTON').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.track === track)));
    all('.paths a').forEach(button=>{
      button.classList.toggle('primary',button.dataset.track===track);
      button.classList.toggle('outline',button.dataset.track!==track);
    });
    const url=new URL(location.href);
    if(url.protocol.startsWith('http') && url.searchParams.get('for') !== track && (track==='adult'||url.searchParams.has('for'))){
      url.searchParams.set('for', track);
      history.replaceState(null,'',url.href);
    }
  }
  switches.forEach(control=>control.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey) return;
    const before=control.getBoundingClientRect().top;
    choose(control.dataset.track);
    if(control.tagName==='BUTTON') {
      const shift=control.getBoundingClientRect().top-before;
      if(Math.abs(shift)>1) window.scrollBy({top:shift,behavior:'instant'});
    }
  }));
  choose(parameters.get('for')==='adult'?'adult':'child');
  window.addEventListener('popstate',()=>choose(new URLSearchParams(location.search).get('for')==='adult'?'adult':'child'));

  const films=all('.film'), shots=all('.shot'), player=one('#player'), screen=one('.screen');
  let active=0;
  function showShot(index) { shots.forEach((s,i)=>s.classList.toggle('current',i===index)); }
  function play(index) {
    active=index;
    const film=films[index];
    showShot(index);
    const title=film.dataset.name+' · '+film.querySelector('time').textContent;
    one('#video-title').textContent=title;
    one('.player-bottom a').href=film.href;
    const frame=document.createElement('iframe');
    frame.title=title;
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube.com/embed/'+film.dataset.video+'?autoplay=1&playsinline=1&rel=0&hl=ru';
    screen.replaceChildren(frame);
    if (!player.open) player.showModal();
  }
  all('[data-video]').forEach(control=>control.addEventListener('click',e=>{
    if (e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||!player.showModal||location.protocol==='file:') return;
    const index=films.findIndex(f=>f.dataset.video===control.dataset.video);
    if(index<0) return;
    e.preventDefault();
    play(index);
  }));
  films.forEach((film,i)=>{
    film.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') showShot(i); });
    film.addEventListener('focus',()=>showShot(i));
  });
  one('.films').addEventListener('pointerleave',()=>{if(!player.open) showShot(0)});
  one('.films').addEventListener('focusout',e=>{ if(!player.open&&!e.currentTarget.contains(e.relatedTarget)) showShot(0); });
  one('.on-board').addEventListener('click',()=>player.close());
  one('.next').addEventListener('click',()=>play((active+1)%films.length));
  one('.player-top button').addEventListener('click',()=>player.close());
  player.addEventListener('click',e=>{if(e.target===player) player.close()});
  player.addEventListener('close',()=>{screen.replaceChildren();showShot(0)});
})();
