/* Norsk Kjekt — capa estacional de invierno / Navidad y Año Nuevo.
   Activa del 1 de diciembre al 7 de enero. Se puede forzar con ?winter=1
   o desactivar con ?winter=0. El aviso se puede cerrar y no vuelve hasta
   el año siguiente. */

(function () {
  'use strict';

  var YEAR = String(new Date().getFullYear());
  var STORE = 'norsk-kjekt-season-dismissed';
  var params = new URLSearchParams(window.location.search || '');
  var forced = params.get('winter');

  function inSeason() {
    if (forced === '0') return false;
    if (forced === '1') return true;
    var now = new Date();
    var month = now.getMonth();
    var day = now.getDate();
    return month === 11 || (month === 0 && day <= 7);
  }

  if (!inSeason()) return;

  var root = document.documentElement;
  root.classList.add('season-winter');

  var TEXT = {
    es: {
      title: '¡Feliz Navidad y próspero Año Nuevo!',
      sub: 'Que tengas unas fiestas tranquilas y un buen comienzo de año.',
      close: 'Cerrar aviso'
    },
    en: {
      title: 'Merry Christmas and Happy New Year!',
      sub: 'Wishing you peaceful holidays and a good start to the year.',
      close: 'Close notice'
    },
    fa: {
      title: 'کریسمس مبارک و سال نو مبارک!',
      sub: 'تعطیلات آرامی و آغاز خوبی برای سال جدید داشته باشی.',
      close: 'بستن پیام'
    },
    th: {
      title: 'สุขสันต์วันคริสต์มาสและสวัสดีปีใหม่!',
      sub: 'ขอให้มีความสุขในช่วงเทศกาลและมีปีใหม่ที่ดี.',
      close: 'ปิดข้อความ'
    }
  };
  var lang = (root.lang || 'es').slice(0, 2);
  var copy = TEXT[lang] || TEXT.es;

  var banner = document.createElement('div');
  banner.className = 'season-banner';
  banner.id = 'season-banner';
  banner.innerHTML =
    '<div class="season-banner-inner">' +
    '  <span class="season-banner-icon" aria-hidden="true">❄️</span>' +
    '  <div class="season-banner-copy"><b>' + copy.title + '</b><small>' + copy.sub + '</small></div>' +
    '  <button type="button" class="season-close" aria-label="' + copy.close + '" title="' + copy.close + '">×</button>' +
    '</div>';

  var header = document.querySelector('.topbar');
  if (header && header.parentNode) header.parentNode.insertBefore(banner, header.nextSibling);
  else document.body.insertBefore(banner, document.body.firstChild);

  var dismissed = '';
  try { dismissed = localStorage.getItem(STORE) || ''; } catch (e) { /* modo privado */ }
  if (dismissed === YEAR && forced !== '1') banner.hidden = true;

  banner.querySelector('.season-close').addEventListener('click', function () {
    banner.hidden = true;
    try { localStorage.setItem(STORE, YEAR); } catch (e) { /* modo privado */ }
  });

  var snow = document.createElement('div');
  snow.className = 'season-snow';
  snow.setAttribute('aria-hidden', 'true');
  var count = window.innerWidth < 640 ? 18 : 28;
  for (var i = 0; i < count; i++) {
    var flake = document.createElement('i');
    flake.style.setProperty('--x', (Math.random() * 100) + '%');
    flake.style.setProperty('--d', (8 + Math.random() * 9) + 's');
    flake.style.setProperty('--delay', (-Math.random() * 14) + 's');
    flake.style.setProperty('--size', (3 + Math.random() * 5) + 'px');
    flake.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
    snow.appendChild(flake);
  }
  document.body.appendChild(snow);
})();
