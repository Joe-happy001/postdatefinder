(function () {
  var urlEl = document.getElementById('url');
  var errEl = document.getElementById('error');
  var resEl = document.getElementById('result');
  var SAMPLE = 'https://www.linkedin.com/posts/amanda-natividad-2b4a3a1a_activity-7372113456789012345-AbCd';

  function showError(msg) {
    errEl.textContent = msg;
    errEl.hidden = false;
    resEl.hidden = true;
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function fmt(date, utc) {
    var y = utc ? date.getUTCFullYear() : date.getFullYear();
    var M = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
    var d = utc ? date.getUTCDate() : date.getDate();
    var h = utc ? date.getUTCHours() : date.getHours();
    var m = utc ? date.getUTCMinutes() : date.getMinutes();
    var s = utc ? date.getUTCSeconds() : date.getSeconds();
    return y + '-' + pad(M) + '-' + pad(d) + ' ' + pad(h) + ':' + pad(m) + ':' + pad(s);
  }

  function ago(date) {
    var diff = Date.now() - date.getTime();
    if (diff < 0) return 'in the future';
    var min = Math.floor(diff / 60000);
    if (min < 1) return 'just now';
    if (min < 60) return min + ' minute' + (min > 1 ? 's' : '') + ' ago';
    var hr = Math.floor(min / 60);
    if (hr < 24) return hr + ' hour' + (hr > 1 ? 's' : '') + ' ago';
    var dy = Math.floor(hr / 24);
    if (dy < 30) return dy + ' day' + (dy > 1 ? 's' : '') + ' ago';
    var mo = Math.floor(dy / 30);
    if (mo < 12) return mo + ' month' + (mo > 1 ? 's' : '') + ' ago';
    return Math.floor(mo / 12) + ' year' + (mo >= 24 ? 's' : '') + ' ago';
  }

  function extract() {
    var raw = (urlEl.value || '').trim();
    if (!raw) { showError('Paste a LinkedIn post URL first.'); return; }

    var match = raw.match(/activity[-:]?(\d{15,20})/i);
    if (!match) {
      match = raw.match(/(\d{18,20})/);
    }
    if (!match) {
      showError('No activity ID found in that URL. Open the post menu and use "Copy link to post", then try again.');
      return;
    }

    var id = match[1];
    if (id.length > 19) { id = id.slice(-19); }

    var ms = Number(BigInt(id) >> 22n);
    var date = new Date(ms);

    if (isNaN(date.getTime()) || date.getFullYear() < 2003 || date.getFullYear() > 2100) {
      showError('That ID does not decode to a valid date. Check the URL and try again.');
      return;
    }

    errEl.hidden = true;
    resEl.hidden = false;
    document.getElementById('r-local').textContent = fmt(date, false);
    document.getElementById('r-utc').textContent = fmt(date, true) + ' UTC';
    document.getElementById('r-unix').textContent = String(Math.floor(ms / 1000));
    document.getElementById('r-id').textContent = id;
    document.getElementById('r-ago').textContent = 'Published ' + ago(date);
  }

  document.getElementById('go').addEventListener('click', extract);

  document.getElementById('sample').addEventListener('click', function () {
    urlEl.value = SAMPLE;
    extract();
  });

  document.getElementById('clear').addEventListener('click', function () {
    urlEl.value = '';
    errEl.hidden = true;
    resEl.hidden = true;
    urlEl.focus();
  });

  document.getElementById('copy').addEventListener('click', function () {
    var text = 'Local: ' + document.getElementById('r-local').textContent +
      '\nUTC: ' + document.getElementById('r-utc').textContent +
      '\nUnix: ' + document.getElementById('r-unix').textContent +
      '\nPost ID: ' + document.getElementById('r-id').textContent +
      '\n' + document.getElementById('r-ago').textContent;
    navigator.clipboard.writeText(text).then(function () {
      var b = document.getElementById('copy');
      b.textContent = 'Copied';
      setTimeout(function () { b.textContent = 'Copy result'; }, 1500);
    });
  });

  urlEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { extract(); }
  });
})();