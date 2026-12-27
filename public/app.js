function $(id) { return document.getElementById(id); }

function api(path, body, cb) {
  var x = new XMLHttpRequest();
  x.open('POST', path, true);
  x.setRequestHeader('Content-Type', 'application/json');
  var t = localStorage.getItem('token');
  if (t) x.setRequestHeader('Authorization', 'Bearer ' + t);
  x.onreadystatechange = function () {
    if (x.readyState !== 4) return;
    var d = {};
    try { d = JSON.parse(x.responseText); } catch (e) {}
    cb(x.status, d);
  };
  x.onerror = function () { cb(0, { error: 'No connection.' }); };
  x.send(JSON.stringify(body));
}

function showMsg(text, ok) {
  var m = $('msg');
  m.style.color = ok ? '#080' : '#b00';
  m.textContent = text;
}

function focusables() {
  var all = document.querySelectorAll('input, button, a, [tabindex]');
  var out = [];
  for (var i = 0; i < all.length; i++) out.push(all[i]);
  return out;
}

document.addEventListener('keydown', function (e) {
  var k = e.key;
  if (k !== 'ArrowDown' && k !== 'ArrowUp') return;
  var list = focusables();
  var i = list.indexOf(document.activeElement);
  if (k === 'ArrowDown') i = (i + 1) % list.length;
  else i = (i <= 0 ? list.length : i) - 1;
  list[i].focus();
  e.preventDefault();
});

window.onload = function () { var f = focusables(); if (f.length) f[0].focus(); };
