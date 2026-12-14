// ファーストビューに紙吹雪（お菓子色）を降らせる
(function () {
  var hero = document.querySelector('.page-hero');
  var box = hero && hero.querySelector('.confetti');
  if (!box || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var colors = ['#e8505b', '#f07aa8', '#f6c945', '#7bc96f', '#8a5cd0', '#f5893a', '#5aa9e6'];
  var count = window.innerWidth < 760 ? 22 : 46;
  for (var k = 0; k < count; k++) {
    var i = document.createElement('i');
    var w = 6 + Math.random() * 8;
    i.style.left = (Math.random() * 100) + '%';
    i.style.width = w + 'px';
    i.style.height = (Math.random() < .4 ? w : w * 1.8) + 'px';
    if (Math.random() < .3) i.style.borderRadius = '50%';
    i.style.background = colors[k % colors.length];
    i.style.opacity = .5 + Math.random() * .4;
    i.style.setProperty('--t', (6 + Math.random() * 7) + 's');
    i.style.setProperty('--d', (-Math.random() * 12) + 's');
    i.style.setProperty('--h', (hero.offsetHeight + 60) + 'px');
    i.style.setProperty('--spin', (Math.random() < .5 ? -1 : 1) * (360 + Math.random() * 540) + 'deg');
    box.appendChild(i);
  }
})();
