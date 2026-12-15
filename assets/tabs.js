// 人ごとのコメントを切り替えるタブ（トップの主催者コメント、発表団体紹介の桃下村塾）。
// JSが動かない環境ではタブを出さず、全員分をそのまま縦に並べる。
(function () {
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var panel = function (tab) { return document.getElementById(tab.getAttribute('aria-controls')); };
    function select(tab, focus) {
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', t === tab);
        t.tabIndex = t === tab ? 0 : -1;
        panel(t).classList.toggle('on', t === tab);
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, n) {
      panel(t).setAttribute('role', 'tabpanel');
      panel(t).setAttribute('aria-labelledby', t.id);
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var to = { ArrowRight: n + 1, ArrowLeft: n - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        select(tabs[(to + tabs.length) % tabs.length], true);
      });
    });
    list.hidden = false;
    panel(tabs[0]).parentNode.classList.add('tabbed');
  });
})();
