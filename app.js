/* RegistraME · Landing 5.6 */
(function () {
  'use strict';

  /* ---- Configuración del formulario ----
     La URL del Apps Script del demo se pega en demo/config.js (la usan la landing y el demo).
     Mientras no esté puesta, el formulario abre WhatsApp con los datos ya escritos. */
  var LEADS_URL = (window.RM_DEMO_API && /^https:\/\/script\.google\.com\//.test(window.RM_DEMO_API)) ? window.RM_DEMO_API : '';
  var WHATSAPP = '50671023115';
  var DIAS_DEMO = 4;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---- Barra superior ---- */
  var nav = $('#nav');
  window.addEventListener('scroll', function () { nav.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });
  var tg = $('#navToggle'), links = $('#navLinks');
  tg.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    tg.setAttribute('aria-expanded', String(open));
  });
  $$('a', links).forEach(function (a) {
    a.addEventListener('click', function () { links.classList.remove('open'); tg.setAttribute('aria-expanded', 'false'); });
  });

  /* ---- Aparición al hacer scroll ---- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('[data-rv]').forEach(function (el) { io.observe(el); });
  } else { $$('[data-rv]').forEach(function (el) { el.classList.add('vis'); }); }

  /* ---- Rotador "en la PC / celular / tablet" ---- */
  var rs = $$('#devRot span'), ri = 0;
  if (rs.length) {
    rs[0].classList.add('on');
    setInterval(function () {
      var cur = rs[ri]; cur.classList.remove('on'); cur.classList.add('out');
      ri = (ri + 1) % rs.length;
      var nx = rs[ri]; nx.classList.remove('out'); nx.classList.add('on');
      setTimeout(function () { cur.classList.remove('out'); }, 520);
    }, 2200);
  }

  /* ---- Red de nodos de fondo ---- */
  var cv = $('#heroNet');
  if (cv && !reduce) {
    var cx = cv.getContext('2d'), pts = [], W, H;
    var size = function () {
      var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      pts = []; var n = Math.round(W * H / 26000);
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 });
    };
    size(); window.addEventListener('resize', size);
    (function draw() {
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 150) { cx.strokeStyle = 'rgba(180,87,58,' + (0.18 * (1 - d / 150)) + ')'; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); }
        }
        cx.fillStyle = 'rgba(180,87,58,.35)'; cx.beginPath(); cx.arc(p.x, p.y, 2, 0, 7); cx.fill();
      }
      requestAnimationFrame(draw);
    })();
  }

  /* ---- Demo viva de la portada ---- */
  var live = $('.live');
  if (live) {
    var EST = ['Andrés Rojas', 'Camila Vargas', 'Diego Mora', 'Valeria Solís', 'Josué Brenes'];
    var list = $('#lvList'), grade = $('#lvGrade'), pres = $('#lvPres');
    var cursor = $('#lvCursor'), toast = $('#lvToast'), nota = $('#lvNota'), bars = $('#lvBars');
    list.innerHTML = EST.map(function (n) {
      return '<li><span>' + n + '</span><span class="lv-b"><span>P</span><span>AI</span><span>T</span><span>J</span></span></li>';
    }).join('');
    grade.innerHTML = EST.slice(0, 4).map(function (n) {
      return '<li><span>' + n + '</span><span class="lvl"><span>0</span><span>1</span><span>2</span><span>3</span></span><span class="pct">—</span></li>';
    }).join('');
    var scenes = $$('.scene', live), side = $$('.live-side b', live);
    var show = function (k) {
      scenes.forEach(function (s, i) { s.classList.toggle('on', i === k); });
      side.forEach(function (b) { b.classList.toggle('ls-on', b.getAttribute('data-ls') === String(k)); });
    };
    var moveTo = async function (el) {
      var a = live.getBoundingClientRect(), b = el.getBoundingClientRect();
      cursor.style.transform = 'translate(' + (b.left - a.left + b.width / 2 - 4) + 'px,' + (b.top - a.top + b.height / 2 - 2) + 'px)';
      await sleep(reduce ? 0 : 620);
      cursor.classList.remove('tap'); void cursor.offsetWidth; cursor.classList.add('tap');
    };
    var flash = async function (txt) { toast.textContent = txt; toast.classList.add('on'); await sleep(1300); toast.classList.remove('on'); };
    var visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(live);
    var wait = async function () { while (!visible || document.hidden) await sleep(400); };

    (async function loop() {
      for (;;) {
        // reiniciar
        $$('.lv-b span', list).forEach(function (s) { s.className = ''; });
        $$('.lvl span', grade).forEach(function (s) { s.className = ''; });
        $$('.pct', grade).forEach(function (s) { s.textContent = '—'; });
        bars.classList.remove('go'); nota.textContent = '0'; pres.textContent = 'Presentes 0/5';
        // 1 · asistencia
        show(0); await sleep(700);
        var rows = $$('li', list), p = 0, tardias = 0;
        for (var i = 0; i < rows.length; i++) {
          await wait();
          var tarde = i === 3, btn = $$('.lv-b span', rows[i])[tarde ? 2 : 0];
          await moveTo(btn); btn.className = tarde ? 't' : 'p';
          if (!tarde) p++; else tardias++; pres.textContent = 'Presentes ' + p + '/5' + (tardias ? ' · ' + tardias + ' tardía' : '');
          await sleep(160);
        }
        await flash('✓ Asistencia guardada'); await sleep(300);
        // 2 · calificar cotidiano
        await moveTo(side[1]); show(1); await sleep(700);
        var niv = [3, 2, 3, 3], gr = $$('li', grade);
        for (var k = 0; k < gr.length; k++) {
          await wait();
          var b2 = $$('.lvl span', gr[k])[niv[k]];
          await moveTo(b2); b2.className = 's';
          $('.pct', gr[k]).textContent = (niv[k] / 3 * 5).toFixed(1).replace('.', ',') + ' %';
          await sleep(160);
        }
        await flash('✓ Notas guardadas'); await sleep(300);
        // 3 · rendimiento
        await moveTo(side[2]); show(2); await sleep(500);
        bars.classList.add('go');
        for (var v = 0; v <= 875; v += 25) { nota.textContent = (v / 10).toFixed(1).replace('.', ','); await sleep(28); }
        await sleep(2600);
        await wait();
      }
    })();
  }

  /* ---- Pestañas de funciones (rotan solas hasta que el usuario toca una) ---- */
  var tabs = $$('.tab'), panels = $$('.panel'), auto = true, ti = 0;
  var pick = function (name) {
    tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === name; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
    panels.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === name); });
  };
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { auto = false; ti = i; pick(t.getAttribute('data-tab')); }); });
  var fsec = $('#funciones'), fvis = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { fvis = e[0].isIntersecting; }, { threshold: .4 }).observe(fsec);
  setInterval(function () {
    if (!auto || !fvis || reduce) return;
    ti = (ti + 1) % tabs.length; pick(tabs[ti].getAttribute('data-tab'));
  }, 6000);

  /* ---- Galería ---- */
  var lb = $('#lightbox');
  $$('.g').forEach(function (g) {
    g.addEventListener('click', function () { $('img', lb).src = g.getAttribute('data-full'); lb.hidden = false; });
  });
  lb.addEventListener('click', function () { lb.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.hidden = true; });

  /* ---- Preguntas: una abierta a la vez ---- */
  var det = $$('.faq details');
  det.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) det.forEach(function (o) { if (o !== d) o.open = false; }); }); });

  /* ---- Formulario de solicitud ---- */
  var form = $('#leadForm'), msg = $('#fMsg'), btnF = $('#fBtn'), tel = $('#fTel');
  tel.addEventListener('input', function () {
    var d = tel.value.replace(/\D/g, '').slice(0, 8);
    tel.value = d.length > 4 ? d.slice(0, 4) + ' ' + d.slice(4) : d;
  });
  var say = function (t, cls) { msg.textContent = t; msg.className = 'form-msg ' + (cls || ''); };
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = form.elements;
    var dat = {
      nombre: f.nombre.value.trim(), correo: f.correo.value.trim().toLowerCase(),
      telefono: f.telefono.value.replace(/\D/g, ''), interes: f.interes.value,
      institucion: f.institucion.value.trim(), consentimiento: f.consentimiento.checked,
      origen: (new URLSearchParams(location.search).get('utm_source')) || 'landing'
    };
    $$('.bad', form).forEach(function (x) { x.classList.remove('bad'); });
    var bad = [];
    if (dat.nombre.length < 3) bad.push(f.nombre);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(dat.correo)) bad.push(f.correo);
    if (!/^[245678]\d{7}$/.test(dat.telefono)) bad.push(f.telefono);
    if (bad.length) { bad.forEach(function (x) { x.classList.add('bad'); }); bad[0].focus(); say('Revise los campos marcados en rojo.', 'er'); return; }
    if (!dat.consentimiento) { $('.chk', form).classList.add('bad'); say('Para enviarle el demo necesitamos su autorización.', 'er'); return; }
    if (f.sitio.value) { say('¡Listo! Revise su correo.', 'ok'); return; } // trampa para robots

    if (!LEADS_URL) {
      var txt = 'Hola Ing. Nelson, quiero el demo gratis de ' + DIAS_DEMO + ' días de RegistraME.%0A' +
        'Nombre: ' + encodeURIComponent(dat.nombre) + '%0ACorreo: ' + encodeURIComponent(dat.correo) +
        '%0ATeléfono: ' + dat.telefono + '%0AInterés: ' + encodeURIComponent(dat.interes) +
        (dat.institucion ? '%0AInstitución: ' + encodeURIComponent(dat.institucion) : '');
      window.open('https://wa.me/' + WHATSAPP + '?text=' + txt, '_blank', 'noopener');
      say('Le abrimos WhatsApp con sus datos para terminar la solicitud.', 'ok');
      return;
    }
    btnF.disabled = true; btnF.textContent = 'Enviando…'; say('');
    try {
      var r = await fetch(LEADS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'solicitarDemo', data: dat }) });
      var j = await r.json();
      if (j && j.ok) {
        form.reset();
        say(j.mensaje || ('¡Listo! Le enviamos a ' + dat.correo + ' su enlace del demo de ' + DIAS_DEMO + ' días.'), 'ok');
      } else { say((j && j.error) || 'No se pudo enviar. Intente de nuevo o escríbanos por WhatsApp.', 'er'); }
    } catch (err) {
      say('No se pudo enviar. Intente de nuevo o escríbanos por WhatsApp al 7102 3115.', 'er');
    }
    btnF.disabled = false; btnF.textContent = 'Quiero mi demo gratis';
  });
})();
