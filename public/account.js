function submitAuth(path) {
  var u = $('u').value;
  var p = $('p').value;
  if (!u || !p) { showMsg('Enter username and password.', false); return; }
  showMsg('Please wait...', true);
  api(path, { username: u, password: p }, function (status, d) {
    if (status === 200) {
      localStorage.setItem('token', d.token);
      localStorage.setItem('username', d.username);
      if (d.recoveryCode) alert('SAVE THIS RECOVERY CODE: ' + d.recoveryCode);
      showMsg('Welcome ' + d.username, true);
    } else {
      showMsg(d.error || 'Something went wrong.', false);
    }
  });
}

$('login').onclick = function () { submitAuth('/api/login'); };
$('signup').onclick = function () { submitAuth('/api/signup'); };
