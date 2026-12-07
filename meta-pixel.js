/* Meta Pixel · Kûara. Advertising is opt-in; no form fields are sent. */
(function () {
  'use strict';
  const storageKey = 'kuara-advertising-consent-v1';
  const pixelId = '1428913865258680';
  let started = false;
  let choice = null;
  try { choice = localStorage.getItem(storageKey); } catch (_) {}

  function startPixel() {
    if (started) return;
    started = true;
    if (!window.fbq) {
      const n = window.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!window._fbq) window._fbq = n;
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);
    }
    window.fbq('consent', 'grant');
    // Keep this integration limited to the explicitly configured events.
    window.fbq('set', 'autoConfig', false, pixelId);
    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
    if (/^\/(?:blackfriday\/?|black-friday(?:\/|\/(?:index|vendas)(?:\.html)?\/?))$/.test(location.pathname)) {
      window.fbq('track', 'ViewContent', { content_name: 'Mentoria Forno de Latão - Black Friday' });
    }
  }

  const panel = document.createElement('section');
  panel.className = 'kuara-cookie-panel';
  panel.setAttribute('aria-label', 'Preferências de privacidade');
  panel.innerHTML = '<div><strong>Sua privacidade, sua escolha.</strong><p>Com sua autorização, usamos o Meta Pixel para medir visitas e melhorar nossos anúncios no Instagram e Facebook. Você pode recusar e continuar navegando. <a href="/privacidade/">Saiba mais</a>.</p></div><div class="kuara-cookie-actions"><button type="button" data-consent="rejected">Recusar publicidade</button><button type="button" data-consent="accepted">Aceitar publicidade</button></div>';
  panel.hidden = choice === 'accepted' || choice === 'rejected';
  document.body.appendChild(panel);
  const preferences = document.createElement('button');
  preferences.type = 'button';
  preferences.className = 'kuara-cookie-preferences';
  preferences.textContent = 'Preferências de privacidade';
  preferences.hidden = !panel.hidden;
  document.body.appendChild(preferences);

  preferences.addEventListener('click', function () {
    panel.hidden = false;
    preferences.hidden = true;
    panel.querySelector('button').focus();
  });
  panel.addEventListener('click', function (event) {
    const button = event.target.closest('[data-consent]');
    if (!button) return;
    choice = button.dataset.consent;
    try { localStorage.setItem(storageKey, choice); } catch (_) {}
    panel.hidden = true;
    preferences.hidden = false;
    if (choice === 'accepted') {
      if (started) window.fbq('consent', 'grant');
      else startPixel();
    } else if (window.fbq) {
      window.fbq('consent', 'revoke');
    }
  });
  if (choice === 'accepted') startPixel();
})();
