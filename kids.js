(() => {
  'use strict';
  const root = document.getElementById('kids');
  if (!root || root.dataset.mounted) return;
  root.dataset.mounted = 'true';

  const files = 'abcdefgh';
  const at = sq => 'translate(' + 100 * files.indexOf(sq[0]) + '%, ' + 100 * (8 - +sq[1]) + '%)';
  const art = {
    tower: '<path d="M12 9h9v8h7V9h8v8h7V9h9v15l-7 6 1 14 5 5v4H13v-4l5-5 1-14-7-6Z"/><path class="mz-detail" d="M14 24h36M19 30h26M18 44h28M14 49h36"/>',
    king: '<path d="M29.5 4h5v5h5v4h-5v7h-5v-7h-5V9h5Z"/><path d="M32 36C25 30 22 22 32 16c10 6 7 14 0 20Z"/><path d="M18 43C15 36 7 32 10 24c3-8 16-6 22 7 6-13 19-15 22-7 3 8-5 12-8 19v4l4 4v3H14v-3l4-4Z"/><path class="mz-detail" d="M32 31v7M17 41q15-5 30 0M18 46q14-4 28 0M15 51q17-3 34 0"/>',
    pawn: '<path d="M15 55v-4c0-6 9-7 10-19l-4-3v-4h5a9.5 9.5 0 1 1 12 0h5v4l-4 3c1 12 10 13 10 19v4Z"/><path class="mz-detail" d="M23 29h18M18 48h28"/>',
    knight: '<path d="M16 48c1-10 14-13 16-23l-9 5-7 7-7-4 1-5 11-13 4-2 1-9 6 7C48 11 54 29 49 48l4 4v3H12v-3Z"/><path d="M30 13l6-7 1 6"/><path class="mz-detail" d="M35 16c9 5 11 16 9 27M17 48h32M14 52h37m-36-21 1-2"/><circle cx="24" cy="20" r="1.7" fill="#16291f" stroke="none"/>'
  };
  const tiles = Array.from({length:64},(_,i)=>{
    const x=i%8,y=Math.floor(i/8),sq=files[x]+(8-y);
    return '<div class="mz-tile' + ((x+y)%2 ? ' mz-dark' : '') + '" data-square="'+sq+'">' +
      (x===0?'<small class="mz-rank">'+(8-y)+'</small>':'') +
      (y===7?'<small class="mz-file">'+files[x]+'</small>':'') + '</div>';
  }).join('');
  // 6k1/8/1p6/5r2/3N4/8/1K6/8 w - - 0 1
  const pieces = [['wk','king','b2'],['bk','king','g8'],['bp','pawn','b6'],['br','tower','f5'],['wn','knight','d4']];
  const hits = [['d4','Подсказка для белого коня на d4'],['b6','Выбрать пешку на b6'],['f5','Взять ладью на f5']];
  root.innerHTML = `
    <div class="mz-stage" role="group" aria-label="Шахматная доска" aria-describedby="kid-position">
      <div class="mz-grid" aria-hidden="true">${tiles}</div>
      <span class="mz-hidden" id="kid-position"></span>
      <svg class="kid-path" viewBox="0 0 800 800" aria-hidden="true" focusable="false">
        <path d="M350 450H550V350" fill="none" stroke="currentColor" stroke-width="8" stroke-dasharray="6 16" stroke-linecap="round"/>
        <circle cx="550" cy="450" r="10" fill="currentColor"/>
      </svg>
      ${pieces.map(([id,type,sq])=>`
        <div class="mz-piece${id[0]==='b'?' mz-black':''}" data-id="${id}" style="transform:${at(sq)}" aria-hidden="true">
          <svg viewBox="0 0 64 64" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" focusable="false">${art[type]}</svg>
        </div>`).join('')}
      ${hits.map(([sq,label])=>`<button class="mz-hit" type="button" data-choice="${sq}" aria-label="${label}" style="transform:${at(sq)}"></button>`).join('')}
    </div>
    <div class="mz-copy">
      <div role="status" aria-live="polite" aria-atomic="true">
        <p class="mz-caption"></p>
        <h3 class="mz-title"></h3>
        <p class="mz-body"></p>
      </div>
      <div class="mz-options">
        <button type="button" class="mz-main kid-choice" data-choice="b6">Взять пешку</button>
        <button type="button" class="mz-main kid-choice" data-choice="f5">Взять ладью</button>
        <button type="button" class="mz-main" data-choice="again" hidden>Попробовать ещё раз</button>
      </div>
      <button type="button" class="mz-video" data-choice="hint" aria-pressed="false">
        <svg aria-hidden="true" viewBox="0 0 32 32" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round"><path d="M12 22c0-5-5-5-5-11a9 9 0 0 1 18 0c0 6-5 6-5 11Zm1 4h6m-5 4h4"/></svg>
        <span>Подсказка</span>
      </button>
    </div>`;
  const $ = sel => root.querySelector(sel);
  const position = $('#kid-position'), knight = $('[data-id="wn"]');
  const again = $('[data-choice="again"]'), hint = $('[data-choice="hint"]');
  const display = (caption,title,body) => {
    $('.mz-caption').textContent = caption;
    $('.mz-title').textContent = title;
    $('.mz-body').textContent = body;
  };
  function show(state, square) {
    const won = state==='won', help = state==='hint';
    root.classList.toggle('kid-won',won);
    root.classList.toggle('kid-hint',help);
    root.classList.toggle('kid-miss',state==='miss');
    knight.style.transform = at(won?'f5':'d4');
    position.textContent = won
      ? 'Белый конь на f5 взял чёрную ладью. Белый король на b2, чёрный король на g8, чёрная пешка на b6.'
      : 'Белый король на b2, белый конь на d4. Чёрный король на g8, чёрная пешка на b6 и ладья на f5. Ход белых.';
    root.querySelectorAll('[data-choice]').forEach(button=>{
      button.hidden = button===again ? !won : won;
    });
    hint.setAttribute('aria-pressed',String(help));
    $('[data-choice="d4"]').setAttribute('aria-pressed',String(help));
    hint.querySelector('span').textContent = help?'Скрыть подсказку':'Подсказка';
    if(won) {
      display('Конь с d4 на f5','Верно! Ладья твоя','Две клетки вправо и одна вверх. Получилась буква «Г». А можешь показать этот путь пальцем?');
    } else if(help) {
      display('Ход белых','Найди букву «Г»','От коня отсчитай две клетки вправо, потом одну вверх. Нажми на фигуру в конце пути.');
    } else if(state==='miss') {
      display('Попробуй ещё раз','До пешки не допрыгнуть','До неё две клетки влево и две вверх. А конь прыгает на две клетки прямо и одну вбок. Попробуй ещё раз.');
    } else if (state==='square') {
      const dx = Math.abs(files.indexOf(square[0])-3);
      const dy = Math.abs(Number(square[1])-4);
      const note = square==='b2' ? 'Это твой король. Найди белого коня в центре доски.' :
        square==='g8' ? 'Это чёрный король. Попробуй выбрать пешку или ладью.' :
        dx*dy===2 ? 'Сюда конь может прыгнуть, но клетка пустая. Найди чёрную фигуру, которую он может взять.' :
        'Сюда конь не допрыгнет за один ход. Попробуй сделать букву «Г» или открой подсказку.';
      display('Ход белых','Кого возьмёт конь?',note);
    } else {
      display('Ход белых','Кого возьмёт конь?','Найди белого коня. Нажми на чёрную фигуру, которую он может взять за один ход.');
    }
  }
  root.addEventListener('click',event=>{
    const button = event.target.closest('button[data-choice]');
    if (!button) {
      const tile = event.target.closest('[data-square]');
      if (tile && !root.classList.contains('kid-won')) show('square', tile.dataset.square);
      return;
    }
    if (button.hidden) return;
    const choice = button.dataset.choice;
    if(choice==='again') {
      show('start');
      $('.kid-choice').focus({preventScroll:true});
    } else if(choice==='f5') {
      show('won');
      again.focus({preventScroll:true});
    } else if(choice==='b6') show('miss');
    else show(root.classList.contains('kid-hint')?'start':'hint');
  });
  root.addEventListener('keydown',event=>{
    if (event.key!=='Escape') return;
    const resetFocused = document.activeElement===again;
    show('start');
    if (resetFocused) $('.kid-choice').focus({preventScroll:true});
  });
  show('start');
})();
