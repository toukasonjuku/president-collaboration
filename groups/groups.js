// 団体カードの開閉。ひらくのは一度に1団体だけにし、押したカードが画面から外れないようにする。
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll('.gc'));
  var smooth = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  function open(card, behavior) {
    cards.forEach(function (c) { c.open = c === card; });
    card.scrollIntoView({ block: 'start', behavior: behavior });
  }
  cards.forEach(function (card) {
    card.querySelector('summary').addEventListener('click', function (e) {
      if (card.open) return; // とじるときは標準の動きに任せる
      e.preventDefault();
      var before = card.getBoundingClientRect().top;
      cards.forEach(function (c) { c.open = c === card; });
      // 上にあったカードがとじた分だけ位置を戻してから、見出しへそろえる
      window.scrollBy({ top: card.getBoundingClientRect().top - before, behavior: 'instant' });
      card.scrollIntoView({ block: 'start', behavior: smooth });
    });
    card.querySelector('.gc-close').addEventListener('click', function () {
      card.open = false;
      card.scrollIntoView({ block: 'center', behavior: 'instant' });
      card.querySelector('summary').focus({ preventScroll: true });
    });
  });

  function fromHash(behavior) {
    var card = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (card && card.classList.contains('gc')) open(card, behavior);
  }
  // 画像が読み込まれると位置がずれるので load でもう一度合わせる。ただし、利用者が先に読み進めたり別の団体をひらいたりしていたら動かさない
  var touched = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (type) {
    window.addEventListener(type, function () { touched = true; }, { once: true, passive: true });
  });
  fromHash('instant');
  window.addEventListener('load', function () { if (!touched) fromHash('instant'); });
  window.addEventListener('hashchange', function () { fromHash(smooth); });
  // 同じ団体の目次をもう一度押したときは hashchange が起きないため、ここでひらき直す
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href*="#"]');
    if (link && link.hash === window.location.hash && link.pathname === window.location.pathname) fromHash(smooth);
  });
})();
