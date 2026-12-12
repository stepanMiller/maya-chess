(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const all = sel => Array.from(document.querySelectorAll(sel));
  const header = $('header'), menu = $('.menu-toggle');
  const links = all('#menu a').filter(link=>link.hash), sections = links.map(a=> $(a.hash));
  function refreshHeader(){
    header.classList.toggle('solid', window.scrollY > 26);
    const line = header.offsetHeight + 20;
    sections.forEach((section,i)=>{
      const rect = section.getBoundingClientRect();
      if(rect.top <= line && rect.bottom > line) links[i].setAttribute('aria-current','location');
      else links[i].removeAttribute('aria-current');
    });
  }
  refreshHeader();
  document.addEventListener('scroll',refreshHeader,{passive:true});
  window.addEventListener('resize',refreshHeader);
  function openMenu(value){
    document.body.classList.toggle('open',value);
    menu.setAttribute('aria-expanded',String(value));
    menu.setAttribute('aria-label',value?'Закрыть меню':'Открыть меню');
  }
  menu.addEventListener('click',()=> {
    const opening = !document.body.classList.contains('open');
    openMenu(opening);
    if(opening && matchMedia('(hover:hover)').matches) links[0].focus({preventScroll:true});
  });
  document.addEventListener('click',event=>{
    if(!event.target.closest('.menu-toggle')) openMenu(false);
  });
  document.addEventListener('focusin',event=>{
    if(!header.contains(event.target))openMenu(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && document.body.classList.contains('open')){
      openMenu(false);
      menu.focus({preventScroll:true});
    }
  });
  matchMedia('(max-width:960px)').addEventListener('change',()=>openMenu(false));
  // One choice carries through both examples, the lesson outline and the booking.
  function choose(track){
    const forChild = track === 'child';
    $('#kids').hidden = !forChild;
    $('#puzzle').hidden = forChild;
    all('[data-audience]').forEach(block => {block.hidden=block.dataset.audience!==track;});
    all('button[data-track]').forEach(control => {
      control.setAttribute('aria-pressed',String(control.dataset.track===track));
    });
    refreshHeader();
  }
  all('[data-track]').forEach(control => control.addEventListener('click',event=>{
    if(event.metaKey || event.ctrlKey || event.shiftKey) return;
    const before = control.getBoundingClientRect().top;
    choose(control.dataset.track);
    if(control.tagName==='BUTTON'){
      const change = control.getBoundingClientRect().top - before;
      if(Math.abs(change)>1)window.scrollBy({top:change,behavior:'instant'});
    }
  }));
  choose(new URLSearchParams(location.search).get('for')==='adult'?'adult':'child');

  // Load a single official YouTube player only after a click. Closing destroys it.
  const films=all('.film'), player=$('#player'), screen=$('.screen'), shots=all('.shot');
  let selected=0;
  function showShot(idx){
    $('.hero').classList.toggle('alternate',idx!==0);
    shots.forEach((shot,i)=>shot.classList.toggle('current',i===idx));
  }
  function play(idx){
    selected=idx;
    const film=films[idx], name=film.lastElementChild.textContent;
    const caption=(idx===0?'Знакомство с Майей':name)+' · '+film.querySelector('time').textContent;
    $('#video-title').textContent=caption;
    $('.player-foot a').href=film.href;
    const frame=document.createElement('iframe');
    frame.title=caption;
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube.com/embed/'+film.dataset.film+'?autoplay=0&playsinline=1&rel=0&hl=ru';
    screen.replaceChildren(frame);
    if(!player.open)player.showModal();
  }
  all('[data-film]').forEach(link=>link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||!player.showModal||location.protocol==='file:')return;
    const idx=films.findIndex(x=>x.dataset.film===link.dataset.film);
    if(idx<0)return;
    event.preventDefault();
    play(idx);
  }));
  films.forEach((film,i)=>{
    film.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showShot(i)});
    film.addEventListener('focus',()=>showShot(i));
  });
  $('.films').addEventListener('pointerleave',()=>showShot(0));
  $('.films').addEventListener('focusout',e=>{if(!e.currentTarget.contains(e.relatedTarget))showShot(0)});
  $('.next').addEventListener('click',()=>play((selected+1)%films.length));
  $('.player-top button').addEventListener('click',()=>player.close());
  player.addEventListener('click',e=>{if(e.target===player)player.close()});
  player.addEventListener('close',()=>{screen.replaceChildren();showShot(0)});
})();
