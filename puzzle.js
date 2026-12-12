(() => {
  'use strict';
  const root = document.getElementById('puzzle');
  if (!root || root.dataset.mounted) return;
  root.dataset.mounted = 'true';

  // All coordinates are from White's side, as in the original lesson.
  const files = 'abcdefgh';
  const map = sq => [files.indexOf(sq[0]), 8 - Number(sq[1])];
  const moveTo = sq => {
    const [x,y] = map(sq);
    return 'translate(' + 100*x + '%, ' + 100*y + '%)';
  };
  const art = {
    tower: '<path d="M12 9h9v8h7V9h8v8h7V9h9v15l-7 6 1 14 5 5v4H13v-4l5-5 1-14-7-6Z"/><path class="mz-detail" d="M14 24h36M19 30h26M18 44h28M14 49h36"/>',
    king: '<path d="M29.5 4h5v5h5v4h-5v7h-5v-7h-5V9h5Z"/><path d="M32 36C25 30 22 22 32 16c10 6 7 14 0 20Z"/><path d="M18 43C15 36 7 32 10 24c3-8 16-6 22 7 6-13 19-15 22-7 3 8-5 12-8 19v4l4 4v3H14v-3l4-4Z"/><path class="mz-detail" d="M32 31v7M17 41q15-5 30 0M18 46q14-4 28 0M15 51q17-3 34 0"/>',
    pawn: '<path d="M15 55v-4c0-6 9-7 10-19l-4-3v-4h5a9.5 9.5 0 1 1 12 0h5v4l-4 3c1 12 10 13 10 19v4Z"/><path class="mz-detail" d="M23 29h18M18 48h28"/>',
    queen: '<path d="M17 43 9 21l12 10-1-16 8 14 4-18 4 18 8-14-1 16 12-10-8 22v4l4 5v2H13v-2l4-5Z"/><circle cx="9" cy="20" r="3"/><circle cx="19" cy="13" r="3"/><circle cx="32" cy="8" r="3"/><circle cx="45" cy="13" r="3"/><circle cx="55" cy="20" r="3"/><path class="mz-detail" d="M16 40q16-5 32 0M17 45q15-4 30 0M15 50h34"/>'
  };
  function pieceSVG(type) {
    return '<svg aria-hidden="true" focusable="false" viewBox="0 0 64 64" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' + art[type] + '</svg>';
  }
  // 1R6/K5k1/P7/8/8/8/1r6/8 b - - 0 1
  const glyphs = {
    wk: ['king','a7'], wr: ['tower','b8'], wp: ['pawn','a6'],
    bk: ['king','g7'], br: ['tower','b2']
  };
  const cells = Array.from({length:64}, (_,i) => {
    const x = i%8, y = Math.floor(i/8), id = files[x] + (8-y);
    return '<div class="mz-tile' + ((x+y)%2 ? ' mz-dark' : '') + '" data-square="'+id+'">' +
      (x===0 ? '<small class="mz-rank">'+(8-y)+'</small>' : '') +
      (y===7 ? '<small class="mz-file">'+files[x]+'</small>' : '') + '</div>';
  }).join('');
  root.innerHTML = `
    <div class="mz-stage" role="group" aria-label="Шахматная доска" aria-describedby="mz-position">
      <div class="mz-grid" aria-hidden="true">${cells}</div>
      <span class="mz-hidden" id="mz-position"></span>
      ${Object.entries(glyphs).map(([id,[type,sq]]) =>
        '<div aria-hidden="true" data-id="'+id+'" class="mz-piece '+(id[0]==='b'?'mz-black':'mz-white')+'" style="transform:'+moveTo(sq)+'">'+pieceSVG(type)+'</div>'
      ).join('')}
      <button type="button" class="mz-hit" data-hit="b2" style="transform:${moveTo('b2')}" aria-pressed="false" aria-label="Выбрать чёрную ладью на b2"></button>
      <button type="button" class="mz-hit" data-hit="b8" style="transform:${moveTo('b8')}" aria-label="Взять белую ладью на b8"></button>
    </div>
    <div class="mz-copy">
      <div role="status" aria-live="polite" aria-atomic="true">
        <p class="mz-caption"></p>
        <h3 class="mz-title"></h3>
        <p class="mz-body"></p>
      </div>
      <div class="mz-options">
        <button type="button" class="mz-main"></button>
        <button type="button" class="mz-other"></button>
      </div>
      <a class="mz-video" target="_blank" rel="noopener noreferrer" href="https://t.me/MayaChess/835" aria-label="Смотреть разбор Майи в Telegram, откроется в новой вкладке">
        <svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="none" stroke="currentColor" stroke-width="1.4"/><path fill="currentColor" d="M13 10.5 22 16l-9 5.5Z"/></svg>Смотреть разбор Майи
      </a>
    </div>`;
  const $ = sel => root.querySelector(sel);
  const primary = $('.mz-main'), other = $('.mz-other'), origin = $('[data-hit="b2"]'), target = $('[data-hit="b8"]');
  const chessman = id => $('[data-id="'+id+'"]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const initialPosition = 'У белых король на a7, ладья на b8 и пешка на a6. У чёрных король на g7 и ладья на b2. Ход чёрных.';
  const question = 'Чёрная ладья под ударом. Если взять белую, король заберёт вашу. Кому выгоден размен?';
  const occupancy = text => $('#mz-position').textContent = text;
  let state = 'start', busy = false, token = 0;
  const wait = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? 0 : ms));
  function display(caption,title,description,first,second) {
    $('.mz-caption').textContent = caption;
    $('.mz-title').textContent = title;
    $('.mz-body').textContent = description;
    primary.textContent = first;
    other.hidden = !second;
    if (second) other.textContent = second;
  }
  function mark(...squares) {
    root.querySelectorAll('.mz-mark').forEach(tile=>tile.classList.remove('mz-mark'));
    squares.forEach(sq=>$('[data-square="'+sq+'"]').classList.add('mz-mark'));
  }
  function requestFocus() {
    if(root.contains(document.activeElement)) primary.focus({preventScroll:true});
  }
  function start() {
    ++token;
    state = 'start';
    busy = false;
    primary.removeAttribute('aria-disabled');
    root.classList.remove('mz-picked');
    root.classList.add('mz-reset');
    for(const [id,[type,sq]] of Object.entries(glyphs)) {
      const el = chessman(id);
      el.style.transform = moveTo(sq);
      el.classList.remove('mz-gone','mz-moving');
      if (id === 'wp') el.innerHTML = pieceSVG(type);
    }
    void root.offsetWidth;
    root.classList.remove('mz-reset');
    mark();
    origin.hidden = target.hidden = false;
    origin.setAttribute('aria-pressed','false');
    occupancy(initialPosition);
    display('Ход чёрных','А если взять ладью?', question, 'Взять ладью','Сохранить ладью');
  }
  function select() {
    const selected = root.classList.toggle('mz-picked');
    origin.setAttribute('aria-pressed',String(selected));
    $('.mz-body').textContent = selected
      ? 'Ладья на b2 выбрана. Нажмите на b8, чтобы разменяться, или на a2, чтобы сохранить ладью.'
      : question;
  }
  function begin() {
    if (busy) return;
    busy = true;
    requestFocus();
    root.classList.remove('mz-picked');
    origin.setAttribute('aria-pressed','false');
    origin.hidden = target.hidden = true;
    primary.setAttribute('aria-disabled','true');
    other.hidden = false;
    other.textContent = 'Сначала';
  }
  async function move(id,from,to,capture,version) {
    if (version !== token) return;
    const piece = chessman(id);
    mark(from,to);
    piece.classList.add('mz-moving');
    piece.style.transform = moveTo(to);
    await wait(300);
    if (version !== token) return;
    if (capture) chessman(capture).classList.add('mz-gone');
    await wait(225);
    if (version !== token) return;
    piece.classList.remove('mz-moving');
  }
  function finish(stage) {
    state = stage;
    busy = false;
    primary.removeAttribute('aria-disabled');
  }
  async function take() {
    if (busy) return;
    // Rewind without animating a second move by Black.
    if (state==='keep') start();
    const version = ++token;
    begin();
    primary.textContent = 'Размен…';
    await wait(140);
    if (version !== token) return;
    await move('br','b2','b8','wr',version);
    if (version !== token) return;
    primary.textContent = 'Ответ белых…';
    await wait(350);
    await move('wk','a7','b8','br',version);
    if (version !== token) return;
    occupancy('После размена у белых король на b8 и пешка на a6. Чёрный король на g7. Ход чёрных.');
    display('1… Лxb8   2. Крxb8','Что теперь с пешкой?', 'До превращения пешки в ферзя два хода. Посмотрите, успеет ли чёрный король добраться до поля a8.', 'Показать продолжение','Сначала');
    finish('taken');
  }
  async function keep() {
    if (busy) return;
    const version = ++token;
    begin();
    await move('br','b2','a2',null,version);
    if (version !== token) return;
    occupancy('Чёрные сыграли ладьёй на a2. Король на g7. У белых король на a7, пешка на a6 и ладья на b8.');
    display('1… Лa2','Сохраняем ладью', 'С a2 ладья нападает на пешку сзади. Пока её защищает король на a7. Что изменится, если вместо этого разменять ладьи?', 'Проверить размен','Сначала');
    finish('keep');
  }
  async function promote() {
    if (busy) return;
    const version = ++token;
    begin();
    const line = [
      ['bk','g7','f6','2… Крf6'],['wp','a6','a7','3. a7'],
      ['bk','f6','e6','3… Крe6'],['wp','a7','a8','4. a8=Ф']
    ];
    for (const [id,from,to,label] of line) {
      if (version !== token) return;
      primary.textContent = label;
      await move(id,from,to,null,version);
      if (to!=='a8') await wait(280);
    }
    if(version !== token) return;
    chessman('wp').innerHTML = pieceSVG('queen');
    if (document.activeElement===other) requestFocus();
    occupancy('Белый ферзь на a8, белый король на b8, чёрный король на e6.');
    display('2… Крf6   3. a7 Крe6   4. a8=Ф','На доске ферзь', 'Чёрный король не успел. Перед разменом мысленно уберите обе ладьи. Какая из оставшихся фигур решит партию?', 'Попробовать ещё раз', '');
    finish('complete');
  }
  origin.addEventListener('click',select);
  target.addEventListener('click',take);
  $('.mz-stage').addEventListener('click',event=>{
    if (busy || state!=='start') return;
    const tile = event.target.closest('[data-square]');
    if (!tile) return;
    const square = tile.dataset.square;
    if (square==='a2') return keep();
    const side = square==='g7' ? 'Здесь сравним два хода ладьёй.' :
      (square==='a6' || square==='a7') ? 'Вы играете за чёрных.' :
      'В этом примере разберём два варианта.';
    $('.mz-body').textContent = side + ' На b8 ладьи разменяются, на a2 ваша ладья останется в игре.';
  });
  primary.addEventListener('click',()=>{
    if (busy) return;
    if (state==='complete') start();
    else if (state==='taken') promote();
    else take();
  });
  other.addEventListener('click',()=>{
    if (state==='start' && !busy) keep();
    else start();
  });
  root.addEventListener('keydown',e=>{
    if (e.key==='Escape') {
      if (root.classList.contains('mz-picked')) select();
      else start();
    }
  });
  start();
})();
