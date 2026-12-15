/* スマホ（599px以下）だけの動き。見た目は assets/mobile.css。
   ・.m-rail  横にめくるレールに点（ページ送り）を付ける。data-m-auto があれば写真を自動で送る。
             data-m-names があれば、点の代わりに各項目の data-m-label を名前のボタンにして、レールの上に置く
   ・.m-flow  中身を自動で横に流す。指で動かすと少し止まり、止める・再開するボタンも付ける
   ・.m-scroll 長い文章を高さを決めた枠に入れ、枠の中で上下にスクロールして読む。
             続きがあるうちは下端をぼかし、「スクロールして続きを読む」を添える
   PC・タブレット幅や、JavaScript が動かないときは、すべて普通に表示される。 */
(function () {
  var phoneQuery = window.matchMedia('(max-width: 599px)');
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  function isPhone() { return phoneQuery.matches; }
  function onPhoneChange(fn) {
    if (phoneQuery.addEventListener) phoneQuery.addEventListener('change', fn);
    else if (phoneQuery.addListener) phoneQuery.addListener(fn);
  }
  function watchVisible(el, threshold, fn) {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(function (entries) { fn(entries[0].isIntersecting); }, { threshold: threshold }).observe(el);
  }

  // ---- 横にめくるレール ----
  document.querySelectorAll('.m-rail').forEach(function (rail) {
    var items = Array.prototype.slice.call(rail.children);
    if (items.length < 2) return;
    var named = rail.hasAttribute('data-m-names');
    var dots = document.createElement('div');
    dots.className = 'm-dots' + (named ? ' m-dots-names' : '');
    var buttons = items.map(function (item, i) {
      var label = item.getAttribute('data-m-label');
      var button = document.createElement('button');
      button.type = 'button';
      if (named && label) button.textContent = label;
      else button.setAttribute('aria-label', (label || (i + 1) + '枚目') + 'を表示');
      button.addEventListener('click', function () { stopAuto(); show(i); });
      dots.appendChild(button);
      return button;
    });
    rail.parentNode.insertBefore(dots, named ? rail : rail.nextSibling);

    function current() {
      var middle = rail.scrollLeft + rail.clientWidth / 2, best = 0, gap = Infinity;
      items.forEach(function (item, i) {
        var d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - middle);
        if (d < gap) { gap = d; best = i; }
      });
      return best;
    }
    function show(i) {
      var item = items[i];
      rail.scrollTo({ left: item.offsetLeft - (rail.clientWidth - item.offsetWidth) / 2, behavior: reduceQuery.matches ? 'auto' : 'smooth' });
    }
    var pending = false;
    function mark() {
      pending = false;
      var now = current();
      buttons.forEach(function (button, i) { button.setAttribute('aria-current', i === now ? 'true' : 'false'); });
    }
    rail.addEventListener('scroll', function () {
      if (!pending) { pending = true; window.requestAnimationFrame(mark); }
    }, { passive: true });
    mark();

    // 自動送り：見えている間だけ、約4秒ごとに次の写真へ。触ったら止める
    var auto = rail.hasAttribute('data-m-auto') && !reduceQuery.matches;
    var timer = null, visible = false, stopped = !auto, toggle = null;
    function paint() {
      if (!toggle) return;
      toggle.setAttribute('data-state', stopped ? 'play' : 'pause');
      toggle.setAttribute('aria-label', stopped ? '写真の自動送りを再開' : '写真の自動送りを止める');
    }
    function stopAuto() {
      stopped = true;
      clearInterval(timer);
      timer = null;
      paint();
    }
    function startAuto() {
      stopped = false;
      paint();
      if (!timer) timer = setInterval(function () {
        if (!isPhone() || !visible || document.hidden) return;
        show((current() + 1) % items.length);
      }, 3800);
    }
    if (auto) {
      toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'm-play';
      toggle.addEventListener('click', function () { if (stopped) startAuto(); else stopAuto(); });
      dots.appendChild(toggle);
      ['pointerdown', 'wheel', 'keydown'].forEach(function (type) {
        rail.addEventListener(type, stopAuto, { passive: true });
      });
      watchVisible(rail, 0.6, function (v) { visible = v; });
      startAuto();
    }
  });

  // ---- 自動で流れる帯 ----
  document.querySelectorAll('.m-flow').forEach(function (flow) {
    if (reduceQuery.matches) return; // 動きを減らす設定では、指で動かす帯のまま
    var originals = Array.prototype.slice.call(flow.children);
    if (!originals.length) return;
    originals.forEach(function (el) {
      var copy = el.cloneNode(true);
      copy.classList.add('m-clone');
      copy.setAttribute('aria-hidden', 'true');
      flow.appendChild(copy);
    });
    var firstCopy = flow.children[originals.length];
    var speed = 0.03; // 1ミリ秒に進む距離（px）
    var pos = 0, last = 0, resumeAt = 0, visible = false, running = false, stopped = false;

    var control = document.createElement('button');
    control.type = 'button';
    control.className = 'm-flow-ctrl';
    function paint() {
      control.setAttribute('data-state', stopped ? 'play' : 'pause');
      control.setAttribute('aria-label', stopped ? '流れを再開' : '流れを止める');
    }
    control.addEventListener('click', function () { stopped = !stopped; paint(); loop(); });
    flow.parentNode.insertBefore(control, flow.nextSibling);
    paint();

    ['pointerdown', 'wheel', 'touchstart'].forEach(function (type) {
      flow.addEventListener(type, function () { resumeAt = performance.now() + 3000; }, { passive: true });
    });
    function frame(t) {
      var dt = last ? Math.min(t - last, 50) : 0;
      last = t;
      var loopWidth = firstCopy.offsetLeft - originals[0].offsetLeft;
      if (isPhone() && !document.hidden && !stopped && t > resumeAt && loopWidth > 0) {
        pos += speed * dt;
        if (pos >= loopWidth) pos -= loopWidth;
        flow.scrollLeft = pos;
      } else {
        pos = flow.scrollLeft;
      }
      if (visible && !stopped && isPhone()) window.requestAnimationFrame(frame);
      else { running = false; last = 0; }
    }
    function loop() {
      if (running || !visible || stopped || !isPhone()) return;
      running = true;
      window.requestAnimationFrame(frame);
    }
    watchVisible(flow, 0.3, function (v) { visible = v; loop(); });
    onPhoneChange(function () { if (!isPhone()) flow.scrollLeft = 0; loop(); });
  });

  // ---- 枠の中で上下にスクロールする長文 ----
  document.querySelectorAll('.m-scroll').forEach(function (box) {
    var hint = document.createElement('p');
    hint.className = 'm-scroll-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'スクロールして続きを読む';
    box.parentNode.insertBefore(hint, box.nextSibling);
    function update() {
      var more = isPhone() && box.scrollHeight - box.clientHeight - box.scrollTop > 4;
      box.classList.toggle('m-scroll-more', more);
      hint.classList.toggle('m-done', !more);
    }
    function setup() {
      // スマホでは、指が届かない人もキーボードで枠の中を読めるようにする
      if (isPhone()) {
        box.setAttribute('tabindex', '0');
        box.setAttribute('role', 'region');
        box.setAttribute('aria-label', box.getAttribute('data-m-label') || '本文');
      } else {
        box.removeAttribute('tabindex');
        box.removeAttribute('role');
        box.removeAttribute('aria-label');
      }
      update();
    }
    box.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    // タブで隠れていた枠が見えるようになったときにも測り直す
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(box);
    onPhoneChange(setup);
    setup();
  });
})();
