/*
 * Çizim motoru: senaryo.json'daki bir sahnenin, verilen andaki görüntüsünü SVG olarak üretir.
 * Hem tarayıcıda (render.js -> sahne.html) hem Node'da (doğrulama için) çalışır.
 * Koordinatlar: 1920x1080. Karakterlerin ayakları zemin çizgisindedir.
 */
(function (kok) {
  'use strict';
  const W = 1920, H = 1080;
  const ZEMIN = 870; // ön plan zemin çizgisi (piksel)

  // ---------- yardımcılar ----------
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(s) {
    let h = 2166136261;
    for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const f1 = (n) => Math.round(n * 10) / 10;
  function hex2rgb(hex) {
    let c = String(hex).replace('#', '');
    if (c.length === 3) c = c.split('').map((x) => x + x).join('');
    return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
  }
  function rgb2hex(r, g, b) {
    return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  }
  // amt > 0 açar, amt < 0 koyulaştırır (-1..1)
  function ton(hex, amt) {
    const [r, g, b] = hex2rgb(hex);
    const hedef = amt < 0 ? 0 : 255, p = Math.abs(amt);
    return rgb2hex(lerp(r, hedef, p), lerp(g, hedef, p), lerp(b, hedef, p));
  }
  function karistir(a, b, t) {
    const x = hex2rgb(a), y = hex2rgb(b);
    return rgb2hex(lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t));
  }
  // ---------- degrade (hacim) toplayıcı ----------
  let DEFS = null;
  let KLASIK = false; // senaryo "stil": "klasik" -> klasik çizgi film: mürekkep kontur + iki tonlu cel boyama
  function G(renk, tip = 'kure') {
    if (!DEFS || typeof renk !== 'string' || renk[0] !== '#') return renk;
    const id = (KLASIK && tip !== 'iris' ? 'c' : 'g') + tip + renk.slice(1);
    if (!DEFS.has(id) && KLASIK && tip !== 'iris') {
      const ac = ton(renk, 0.13), go = ton(renk, -0.17);
      const [x1, y1, x2, y2] = tip === 'dikey' ? [0, 0.3, 1, 0.5] : [0.2, 0, 0.75, 1];
      DEFS.set(id, `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${ac}"/><stop offset="0.24" stop-color="${ac}"/><stop offset="0.24" stop-color="${renk}"/><stop offset="0.64" stop-color="${renk}"/><stop offset="0.64" stop-color="${go}"/><stop offset="1" stop-color="${go}"/></linearGradient>`);
    }
    if (!DEFS.has(id)) {
      if (tip === 'kure') DEFS.set(id, `<radialGradient id="${id}" cx="0.4" cy="0.32" r="0.75" fx="0.34" fy="0.24"><stop offset="0" stop-color="${ton(renk, 0.26)}"/><stop offset="0.45" stop-color="${renk}"/><stop offset="0.85" stop-color="${ton(renk, -0.2)}"/><stop offset="1" stop-color="${ton(renk, -0.32)}"/></radialGradient>`);
      else if (tip === 'dikey') DEFS.set(id, `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ton(renk, 0.14)}"/><stop offset="1" stop-color="${ton(renk, -0.22)}"/></linearGradient>`);
      else if (tip === 'iris') DEFS.set(id, `<radialGradient id="${id}" cx="0.5" cy="0.55" r="0.55"><stop offset="0" stop-color="${ton(renk, -0.5)}"/><stop offset="0.35" stop-color="${renk}"/><stop offset="0.8" stop-color="${ton(renk, 0.25)}"/><stop offset="1" stop-color="${ton(renk, -0.45)}"/></radialGradient>`);
    }
    return `url(#${id})`;
  }
  const SABIT_DEFS = `
    <radialGradient id="golgeG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#1a1a2e" stop-opacity="0.45"/><stop offset="0.6" stop-color="#1a1a2e" stop-opacity="0.22"/><stop offset="1" stop-color="#1a1a2e" stop-opacity="0"/></radialGradient>
    <radialGradient id="aoG" cx="0.5" cy="0.3" r="0.6"><stop offset="0" stop-color="#000" stop-opacity="0.28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <radialGradient id="sklera" cx="0.45" cy="0.6" r="0.6"><stop offset="0" stop-color="#ffffff"/><stop offset="0.75" stop-color="#f4f1ee"/><stop offset="1" stop-color="#cfc6c0"/></radialGradient>
    <linearGradient id="pus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="0.55" stop-color="#eaf4ff" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
    <linearGradient id="zeminKoyu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1b2a10" stop-opacity="0.35"/></linearGradient>
    <radialGradient id="isik_gunduz" cx="0.82" cy="0.14" r="0.9"><stop offset="0" stop-color="#fff6d8" stop-opacity="0.9"/><stop offset="0.5" stop-color="#fff0c0" stop-opacity="0.25"/><stop offset="1" stop-color="#3a4a6a" stop-opacity="0.35"/></radialGradient>
    <radialGradient id="isik_sabah" cx="0.17" cy="0.28" r="0.95"><stop offset="0" stop-color="#ffe2b0" stop-opacity="0.9"/><stop offset="0.5" stop-color="#ffd59a" stop-opacity="0.25"/><stop offset="1" stop-color="#3a4a6a" stop-opacity="0.3"/></radialGradient>
    <radialGradient id="isik_aksam" cx="0.75" cy="0.52" r="0.95"><stop offset="0" stop-color="#ffb070" stop-opacity="0.95"/><stop offset="0.5" stop-color="#ff9a6a" stop-opacity="0.3"/><stop offset="1" stop-color="#2a1a4a" stop-opacity="0.45"/></radialGradient>
    <radialGradient id="isik_gece" cx="0.81" cy="0.18" r="1"><stop offset="0" stop-color="#cfe0ff" stop-opacity="0.7"/><stop offset="0.5" stop-color="#7090c0" stop-opacity="0.2"/><stop offset="1" stop-color="#050a20" stop-opacity="0.5"/></radialGradient>
    <linearGradient id="isinG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0" stop-opacity="0.5"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></linearGradient>
    <radialGradient id="kalpG" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#ff8a9e"/><stop offset="1" stop-color="#d81b47"/></radialGradient>
    <radialGradient id="logoG" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#fff59d"/><stop offset="0.6" stop-color="#ffd54f"/><stop offset="1" stop-color="#ff9f00"/></radialGradient>
    <filter id="uzakBlur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="onBlur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="murekkep" x="-15%" y="-15%" width="130%" height="130%">
      <feComponentTransfer in="SourceAlpha" result="esik"><feFuncA type="discrete" tableValues="0 0 0 0 0 0 0 0 0 0 0 1"/></feComponentTransfer>
      <feMorphology in="esik" operator="dilate" radius="4.5" result="kalin"/><feFlood flood-color="#2a1a14"/><feComposite in2="kalin" operator="in" result="cizgi"/>
      <feMerge><feMergeNode in="cizgi"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="murekkepInce" x="-5%" y="-5%" width="110%" height="110%">
      <feComponentTransfer in="SourceAlpha" result="esik"><feFuncA type="discrete" tableValues="0 0 0 0 0 0 0 0 0 0 0 1"/></feComponentTransfer>
      <feMorphology in="esik" operator="dilate" radius="2.5" result="kalin"/><feFlood flood-color="#3b2a20" flood-opacity="0.85"/><feComposite in2="kalin" operator="in" result="cizgi"/>
      <feMerge><feMergeNode in="cizgi"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="kurk" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.6 0.35" numOctaves="1" seed="3" result="n2"/>
      <feColorMatrix in="n2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 0.62" result="na"/>
      <feComposite in="na" in2="SourceAlpha" operator="in" result="doku2"/>
      <feMerge><feMergeNode in="d"/><feMergeNode in="SourceGraphic"/><feMergeNode in="doku2"/></feMerge>
    </filter>`;

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // ---------- gökyüzü / zaman ----------
  const ZAMANLAR = {
    sabah: { ust: '#8fd3f4', alt: '#ffe8c2', isik: 0.0 },
    gunduz: { ust: '#6ec3f0', alt: '#d6f0ff', isik: 0.0 },
    aksam: { ust: '#6b5b95', alt: '#ffb38a', isik: -0.12 },
    gece: { ust: '#0b1a36', alt: '#2c4a7c', isik: -0.42 },
  };

  // ---------- arka planlar ----------
  // her arka plan: zemin rengi, uzak tepe renkleri, ve özel çizim
  const ARKAPLANLAR = {
    cayir: { zemin: '#8cc152', tepe: ['#b5dc8a', '#9fd067'] },
    orman: { zemin: '#79b04a', tepe: ['#8fbf6a', '#6fa84a'] },
    bahce: { zemin: '#8cc152', tepe: ['#b5dc8a', '#9fd067'] },
    koy: { zemin: '#93c45b', tepe: ['#bfe09a', '#a3d16f'] },
    dag: { zemin: '#86b85a', tepe: ['#9fb7c9', '#7f9db5'] },
    deniz: { zemin: '#f3d9a4', tepe: ['#a7dbe8', '#7cc7de'] },
    kar: { zemin: '#f2f7fb', tepe: ['#dfe9f2', '#cfdeeb'] },
    ev_ici: { zemin: '#c8955f', tepe: [] },
  };

  function gokyuzu(zaman, t, r, ic) {
    const z = ZAMANLAR[zaman] || ZAMANLAR.gunduz;
    let s = `<defs>
      <linearGradient id="gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${z.ust}"/><stop offset="1" stop-color="${z.alt}"/></linearGradient>
      <radialGradient id="gunesP" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff7d6" stop-opacity="0.9"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient>
      <radialGradient id="vinyet" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.28"/></radialGradient>
      <radialGradient id="atesbocegi" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fffbb0" stop-opacity="1"/><stop offset="1" stop-color="#fffbb0" stop-opacity="0"/></radialGradient>
      <radialGradient id="fenerP" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd36b" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
    </defs>`;
    s += `<rect width="${W}" height="${H}" fill="url(#gok)"/>`;
    if (ic) return s;
    if (zaman === 'gece') {
      // yıldızlar
      for (let i = 0; i < 90; i++) {
        const x = r() * W, y = r() * 560, rr = 1 + r() * 2.4, ph = r() * 6.28;
        const op = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * (1 + r() * 2) + ph));
        s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="#fffbe6" opacity="${f1(op * 10) / 10}"/>`;
      }
      // ay
      s += `<circle cx="1560" cy="190" r="150" fill="url(#gunesP)" opacity="0.5"/>
        <circle cx="1560" cy="190" r="72" fill="#fdf6d8"/>
        <circle cx="1592" cy="168" r="72" fill="${z.ust}" opacity="0.0"/>
        <circle cx="1535" cy="170" r="12" fill="#eee3b8"/><circle cx="1580" cy="215" r="17" fill="#eee3b8"/><circle cx="1548" cy="228" r="8" fill="#eee3b8"/>`;
    } else {
      const konum = { sabah: [330, 300, '#ffd27a'], gunduz: [1580, 170, '#ffe066'], aksam: [1450, 560, '#ff8c42'] }[zaman] || [1580, 170, '#ffe066'];
      const [gx, gy, gr] = konum;
      s += `<circle cx="${gx}" cy="${gy}" r="190" fill="url(#gunesP)"/>`;
      s += `<g transform="translate(${gx} ${gy}) rotate(${f1(t * 6)})">`;
      for (let i = 0; i < 12; i++) {
        s += `<rect x="-6" y="-150" width="12" height="38" rx="6" fill="${gr}" opacity="0.65" transform="rotate(${i * 30})"/>`;
      }
      s += `</g><circle cx="${gx}" cy="${gy}" r="80" fill="${gr}"/><circle cx="${gx - 24}" cy="${gy - 24}" r="26" fill="#fff" opacity="0.35"/>`;
    }
    // bulutlar
    const bulutOp = zaman === 'gece' ? 0.18 : 0.92;
    for (let i = 0; i < 5; i++) {
      const by = 90 + r() * 280, bs = 0.6 + r() * 0.8, hiz = 8 + r() * 14;
      const bx = ((r() * (W + 600) + t * hiz) % (W + 600)) - 300;
      s += bulut(bx, by, bs, bulutOp);
    }
    return s;
  }

  function bulut(x, y, s, op) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * 100) / 100})" opacity="${op}">
      <ellipse cx="0" cy="20" rx="120" ry="34" fill="#fff"/>
      <circle cx="-50" cy="5" r="42" fill="#fff"/><circle cx="10" cy="-15" r="58" fill="#fff"/><circle cx="65" cy="8" r="40" fill="#fff"/>
    </g>`;
  }

  function tepePath(r, taban, genlik, dalga) {
    let d = `M0 ${H} L0 ${taban}`;
    const a1 = r() * 6, a2 = r() * 6, k1 = 0.002 + r() * 0.002, k2 = 0.005 + r() * 0.003;
    for (let x = 0; x <= W; x += 40) {
      const y = taban - genlik * (0.6 * Math.sin(x * k1 + a1) + 0.4 * Math.sin(x * k2 + a2)) * dalga;
      d += ` L${x} ${f1(y)}`;
    }
    return d + ` L${W} ${H} Z`;
  }

  function uzakManzara(ap, zaman, t, r, isik) {
    const tanim = ARKAPLANLAR[ap] || ARKAPLANLAR.cayir;
    let s = '';
    if (ap === 'ev_ici') return s;
    if (ap === 'dag') {
      const renkler = ['#8fa9c0', '#6f8ca8'];
      for (let k = 0; k < 2; k++) {
        let x = -100 + k * 150;
        while (x < W + 200) {
          const w = 380 + r() * 260, h = 300 + r() * 220 - k * 60, tepeY = 640 - h + k * 40;
          const renk = ton(renkler[k], isik);
          s += `<path d="M${f1(x)} 700 L${f1(x + w / 2)} ${f1(tepeY)} L${f1(x + w)} 700 Z" fill="${renk}"/>`;
          s += `<path d="M${f1(x + w / 2 - w * 0.13)} ${f1(tepeY + h * 0.26)} L${f1(x + w / 2)} ${f1(tepeY)} L${f1(x + w / 2 + w * 0.13)} ${f1(tepeY + h * 0.26)} L${f1(x + w / 2 + w * 0.05)} ${f1(tepeY + h * 0.22)} L${f1(x + w / 2 - w * 0.03)} ${f1(tepeY + h * 0.28)} Z" fill="${ton('#ffffff', isik)}"/>`;
          x += w * 0.7;
        }
      }
      s += `<path d="${tepePath(r, 700, 40, 1)}" fill="${ton('#9fcf6f', isik)}"/>`;
      return s;
    }
    if (ap === 'deniz') {
      s += `<rect x="0" y="560" width="${W}" height="${H - 560}" fill="${ton('#4fb3d9', isik)}"/>`;
      s += `<rect x="0" y="560" width="${W}" height="14" fill="${ton('#8fd6ef', isik)}"/>`;
      for (let i = 0; i < 26; i++) {
        const y = 600 + (i % 6) * 32, x = ((i * 157 + t * (20 + (i % 3) * 8)) % (W + 200)) - 100;
        s += `<path d="M${f1(x)} ${y} q 22 -12 44 0 q 22 12 44 0" stroke="${ton('#c9eefa', isik)}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>`;
      }
      // kumsal
      let d = `M0 ${H} L0 760`;
      for (let x = 0; x <= W; x += 60) d += ` L${x} ${f1(760 + 14 * Math.sin(x * 0.004 + 1) + 8 * Math.sin(x * 0.011 + t * 0.6))}`;
      d += ` L${W} ${H} Z`;
      s += `<path d="${d}" fill="${ton('#f3d9a4', isik)}"/>`;
      s += `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="8" opacity="0.7"/>`;
      return s;
    }
    const [t1, t2] = tanim.tepe;
    s += `<path d="${tepePath(r, 600, 70, 1)}" fill="${ton(t1, isik)}"/>`;
    s += `<path d="${tepePath(r, 680, 50, 1)}" fill="${ton(t2, isik)}"/>`;
    if (ap === 'orman') {
      for (let i = 0; i < 16; i++) {
        const x = (i / 16) * W + r() * 90, sc = 0.55 + r() * 0.25;
        s += r() < 0.5 ? cam(x, 720, sc, t, isik - 0.12, 0.85) : agac(x, 720, sc, t, isik - 0.12, r, 0.85);
      }
    }
    if (ap === 'koy') {
      for (let i = 0; i < 4; i++) {
        const x = 200 + i * 450 + r() * 120;
        s += ev(x, 690, 0.45 + r() * 0.1, t, isik - 0.08, zaman, ['#e57373', '#64b5f6', '#ffb74d', '#ba68c8'][i]);
      }
    }
    if (ap === 'kar') {
      for (let i = 0; i < 8; i++) {
        const x = (i / 8) * W + r() * 160;
        s += cam(x, 700, 0.5 + r() * 0.2, t, isik - 0.05, 0.9, true);
      }
    }
    return s;
  }

  function zeminCiz(ap, zaman, t, r, isik) {
    const tanim = ARKAPLANLAR[ap] || ARKAPLANLAR.cayir;
    let s = '';
    if (ap === 'ev_ici') {
      const duvar = ton('#f6e3c4', isik * 0.6);
      s += `<rect x="0" y="0" width="${W}" height="${ZEMIN - 120}" fill="${duvar}"/>`;
      for (let x = 40; x < W; x += 90) s += `<rect x="${x}" y="0" width="34" height="${ZEMIN - 120}" fill="${ton('#f0d6ae', isik * 0.6)}" opacity="0.6"/>`;
      s += `<rect x="0" y="${ZEMIN - 140}" width="${W}" height="24" fill="${ton('#a8744a', isik * 0.6)}"/>`;
      // pencere
      const z = ZAMANLAR[zaman] || ZAMANLAR.gunduz;
      s += `<g transform="translate(1180 140)"><rect x="-14" y="-14" width="408" height="348" rx="14" fill="${ton('#8d5a3b', isik * 0.6)}"/>
        <rect width="380" height="320" fill="${z.ust}"/><rect y="200" width="380" height="120" fill="${z.alt}" opacity="0.7"/>
        ${zaman === 'gece' ? '<circle cx="280" cy="90" r="40" fill="#fdf6d8"/><circle cx="80" cy="60" r="3" fill="#fff"/><circle cx="150" cy="130" r="2.5" fill="#fff"/><circle cx="60" cy="170" r="2" fill="#fff"/>' : '<circle cx="290" cy="90" r="42" fill="#ffe066"/>' + bulut(110 + (t * 10) % 200, 120, 0.45, 0.95)}
        <rect x="183" width="14" height="320" fill="${ton('#8d5a3b', isik * 0.6)}"/><rect y="153" width="380" height="14" fill="${ton('#8d5a3b', isik * 0.6)}"/>
        <path d="M-40 -30 Q 60 150 20 360 L -60 360 Z" fill="${ton('#ef9a9a', isik * 0.6)}"/><path d="M420 -30 Q 320 150 360 360 L 440 360 Z" fill="${ton('#ef9a9a', isik * 0.6)}"/>
        <rect x="-60" y="-40" width="500" height="22" rx="10" fill="${ton('#795548', isik * 0.6)}"/></g>`;
      // tablo
      s += `<g transform="translate(360 180)"><rect width="230" height="170" rx="8" fill="${ton('#c08a52', isik * 0.6)}"/><rect x="16" y="16" width="198" height="138" fill="#bfe3f5"/>
        <path d="M16 154 L90 70 L140 120 L170 95 L214 154 Z" fill="#7cb85a"/><circle cx="170" cy="50" r="16" fill="#ffd54f"/></g>`;
      // zemin (parke)
      s += `<rect x="0" y="${ZEMIN - 116}" width="${W}" height="${H - ZEMIN + 116}" fill="${ton(tanim.zemin, isik * 0.6)}"/>`;
      for (let y = ZEMIN - 116; y < H; y += 46) s += `<rect x="0" y="${y}" width="${W}" height="3" fill="${ton(tanim.zemin, isik * 0.6 - 0.15)}"/>`;
      s += `<ellipse cx="${W / 2}" cy="${ZEMIN + 40}" rx="620" ry="90" fill="${ton('#e57373', isik * 0.6)}"/><ellipse cx="${W / 2}" cy="${ZEMIN + 40}" rx="560" ry="70" fill="none" stroke="${ton('#fff3e0', isik * 0.6)}" stroke-width="8" stroke-dasharray="20 14"/>`;
      return s;
    }
    if (ap === 'deniz') return s;
    let d = `M0 ${H} L0 ${ZEMIN - 110}`;
    for (let x = 0; x <= W; x += 60) d += ` L${x} ${f1(ZEMIN - 110 + 16 * Math.sin(x * 0.003 + 0.7))}`;
    d += ` L${W} ${H} Z`;
    s += `<path d="${d}" fill="${ton(tanim.zemin, isik)}"/>`;
    // patika
    if (ap !== 'kar') {
      s += `<path d="M-50 ${H} C 500 ${ZEMIN + 40}, 900 ${ZEMIN - 10}, ${W + 50} ${ZEMIN + 60} L ${W + 50} ${ZEMIN + 150} C 900 ${ZEMIN + 90}, 500 ${ZEMIN + 140}, 200 ${H} Z" fill="${ton('#e2c48d', isik)}" opacity="0.9"/>`;
      for (let i = 0; i < 70; i++) {
        const x = r() * W, y = ZEMIN - 90 + r() * (H - ZEMIN + 90), sw = Math.sin(t * 1.5 + x * 0.01) * 3;
        s += `<path d="M${f1(x)} ${f1(y)} l ${f1(-6 + sw)} -18 M${f1(x)} ${f1(y)} l ${f1(sw)} -24 M${f1(x)} ${f1(y)} l ${f1(6 + sw)} -18" stroke="${ton(tanim.zemin, isik - 0.18)}" stroke-width="4" stroke-linecap="round"/>`;
      }
    } else {
      for (let i = 0; i < 40; i++) {
        const x = r() * W, y = ZEMIN - 80 + r() * (H - ZEMIN + 80);
        s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(30 + r() * 50)}" ry="8" fill="${ton('#dbe7f1', isik)}" opacity="0.8"/>`;
      }
    }
    return s;
  }

  // ---------- nesneler (props) ----------
  function agac(x, y, s, t, isik, r, op = 1, elmali = false) {
    const sw = Math.sin(t * 1.2 + x * 0.01) * 2;
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * 100) / 100})" opacity="${op}">`;
    g += `<ellipse cx="0" cy="4" rx="90" ry="16" fill="#000" opacity="0.12"/>`;
    g += `<path d="M-22 0 L-14 -170 L14 -170 L22 0 Z" fill="${ton('#8d5a3b', isik)}"/><path d="M-4 -120 L-46 -190 M4 -110 L40 -180" stroke="${ton('#8d5a3b', isik)}" stroke-width="12" stroke-linecap="round"/>`;
    g += `<g transform="rotate(${f1(sw)} 0 -170)">`;
    const yesil = ton('#5fae47', isik);
    g += `<circle cx="-70" cy="-210" r="72" fill="${ton(yesil, -0.12)}"/><circle cx="70" cy="-215" r="74" fill="${ton(yesil, -0.12)}"/>`;
    g += `<circle cx="0" cy="-280" r="95" fill="${G(yesil)}"/><circle cx="-60" cy="-250" r="70" fill="${G(yesil)}"/><circle cx="62" cy="-255" r="70" fill="${G(yesil)}"/>`;
    g += `<circle cx="-30" cy="-310" r="38" fill="${ton(yesil, 0.18)}" opacity="0.7"/>`;
    if (elmali) {
      const pts = [[-70, -230], [40, -300], [80, -220], [-20, -250], [-40, -320], [20, -200], [100, -270]];
      for (const [ax, ay] of pts) g += `<circle cx="${ax}" cy="${ay}" r="13" fill="${ton('#e53935', isik)}"/><circle cx="${ax - 4}" cy="${ay - 4}" r="4" fill="#fff" opacity="0.6"/>`;
    }
    return g + '</g></g>';
  }
  function cam(x, y, s, t, isik, op = 1, karli = false) {
    const sw = Math.sin(t * 1.1 + x * 0.013) * 1.5;
    const yesil = ton('#2e7d4f', isik);
    let g = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * 100) / 100})" opacity="${op}">`;
    g += `<ellipse cx="0" cy="4" rx="80" ry="14" fill="#000" opacity="0.12"/><rect x="-16" y="-60" width="32" height="62" fill="${ton('#6d4c41', isik)}"/>`;
    g += `<g transform="rotate(${f1(sw)} 0 -60)">`;
    const kat = [[-60, 110, 120], [-150, 90, 110], [-230, 68, 95]];
    for (const [ky, gw, gh] of kat) {
      g += `<path d="M${-gw} ${ky} L0 ${ky - gh - 40} L${gw} ${ky} Z" fill="${yesil}"/>`;
      g += `<path d="M0 ${ky - gh - 40} L${gw} ${ky} L${gw * 0.3} ${ky} Z" fill="${ton(yesil, -0.15)}"/>`;
      if (karli) g += `<path d="M${-gw * 0.55} ${ky - gh * 0.55} L0 ${ky - gh - 40} L${gw * 0.55} ${ky - gh * 0.55} Q ${gw * 0.2} ${ky - gh * 0.4} 0 ${ky - gh * 0.55} Q ${-gw * 0.2} ${ky - gh * 0.4} ${-gw * 0.55} ${ky - gh * 0.55} Z" fill="#fff"/>`;
    }
    return g + '</g></g>';
  }
  function ev(x, y, s, t, isik, zaman, catiRenk = '#e57373') {
    const pencere = zaman === 'gece' || zaman === 'aksam' ? '#ffe082' : '#bfe3f5';
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * 100) / 100})">
      <ellipse cx="0" cy="4" rx="190" ry="20" fill="#000" opacity="0.12"/>
      <rect x="-150" y="-230" width="300" height="230" fill="${ton('#fff1d6', isik)}"/>
      <path d="M-185 -220 L0 -380 L185 -220 Z" fill="${ton(catiRenk, isik)}"/><path d="M0 -380 L185 -220 L120 -220 Z" fill="${ton(catiRenk, isik - 0.15)}"/>
      <rect x="70" y="-370" width="40" height="80" fill="${ton('#a1887f', isik)}"/>
      <rect x="-40" y="-130" width="80" height="130" rx="40" fill="${ton('#8d5a3b', isik)}"/><circle cx="22" cy="-62" r="6" fill="#ffd54f"/>
      <rect x="-125" y="-190" width="70" height="70" rx="8" fill="${pencere}" stroke="${ton('#8d5a3b', isik)}" stroke-width="8"/>
      <rect x="55" y="-190" width="70" height="70" rx="8" fill="${pencere}" stroke="${ton('#8d5a3b', isik)}" stroke-width="8"/>
      <path d="M-90 -190 V-120 M-125 -155 H-55 M90 -190 V-120 M55 -155 H125" stroke="${ton('#8d5a3b', isik)}" stroke-width="6"/>
    </g>`;
  }

  const CICEK_RENK = ['#f06292', '#ffb74d', '#ba68c8', '#64b5f6', '#fff176', '#e57373'];
  const NESNELER = {
    agac: (o, c) => agac(o.px, o.py, o.s, c.t, c.isik, c.r),
    elma_agaci: (o, c) => agac(o.px, o.py, o.s, c.t, c.isik, c.r, 1, true),
    cam: (o, c) => cam(o.px, o.py, o.s, c.t, c.isik, 1, c.ap === 'kar'),
    ev: (o, c) => ev(o.px, o.py, o.s, c.t, c.isik, c.zaman, o.renk || '#e57373'),
    cicek: (o, c) => {
      const renk = ton(o.renk || CICEK_RENK[Math.floor(c.r() * CICEK_RENK.length)], c.isik);
      const sw = Math.sin(c.t * 2 + o.px * 0.02) * 6;
      let g = `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><path d="M0 0 Q ${f1(sw / 2)} -40 ${f1(sw)} -80" stroke="${ton('#4caf50', c.isik)}" stroke-width="6" fill="none"/><ellipse cx="-14" cy="-30" rx="14" ry="6" fill="${ton('#66bb6a', c.isik)}" transform="rotate(-30 -14 -30)"/>`;
      g += `<g transform="translate(${f1(sw)} -80)">`;
      for (let i = 0; i < 5; i++) g += `<ellipse cx="0" cy="-16" rx="11" ry="17" fill="${renk}" transform="rotate(${i * 72})"/>`;
      return g + `<circle r="10" fill="${ton('#ffd54f', c.isik)}"/></g></g>`;
    },
    mantar: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><ellipse cx="0" cy="2" rx="50" ry="8" fill="#000" opacity="0.12"/><path d="M-16 0 Q -20 -40 -12 -55 L12 -55 Q 20 -40 16 0 Z" fill="${ton('#fff3e0', c.isik)}"/><path d="M-60 -50 Q -55 -120 0 -122 Q 55 -120 60 -50 Z" fill="${ton(o.renk || '#e53935', c.isik)}"/><circle cx="-25" cy="-85" r="10" fill="#fff"/><circle cx="18" cy="-100" r="8" fill="#fff"/><circle cx="32" cy="-68" r="7" fill="#fff"/><circle cx="-40" cy="-60" r="5" fill="#fff"/></g>`,
    kaya: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><path d="M-90 0 Q -100 -60 -40 -85 Q 20 -110 70 -70 Q 105 -40 95 0 Z" fill="${ton('#9e9e9e', c.isik)}"/><path d="M-40 -85 Q 20 -110 70 -70 Q 30 -80 -30 -60 Z" fill="${ton('#bdbdbd', c.isik)}"/></g>`,
    cali: (o, c) => {
      const y = ton(o.renk || '#4caf50', c.isik);
      return `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><ellipse cx="0" cy="2" rx="110" ry="14" fill="#000" opacity="0.12"/><circle cx="-60" cy="-40" r="50" fill="${ton(y, -0.1)}"/><circle cx="60" cy="-40" r="50" fill="${ton(y, -0.1)}"/><circle cx="0" cy="-65" r="65" fill="${y}"/><circle cx="-20" cy="-90" r="22" fill="${ton(y, 0.2)}" opacity="0.6"/></g>`;
    },
    cit: (o, c) => {
      const renk = ton('#d7a86e', c.isik);
      let g = `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><rect x="-200" y="-90" width="400" height="16" fill="${renk}"/><rect x="-200" y="-45" width="400" height="16" fill="${renk}"/>`;
      for (let i = -4; i <= 4; i++) g += `<path d="M${i * 48 - 14} 0 V-110 L${i * 48} -126 L${i * 48 + 14} -110 V0 Z" fill="${ton(renk, 0.08)}" stroke="${ton(renk, -0.2)}" stroke-width="3"/>`;
      return g + '</g>';
    },
    havuc: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><path d="M-6 -20 Q -20 -60 -30 -70 M0 -20 Q 0 -65 4 -80 M6 -20 Q 20 -60 32 -66" stroke="${ton('#43a047', c.isik)}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M-18 -22 Q 0 -30 18 -22 L 4 40 Q 0 48 -4 40 Z" fill="${ton('#fb8c00', c.isik)}"/><ellipse cx="0" cy="-4" rx="34" ry="8" fill="${ton('#795548', c.isik)}" opacity="0.6"/></g>`,
    elma: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><ellipse cx="0" cy="2" rx="26" ry="6" fill="#000" opacity="0.15"/><path d="M0 -46 C -30 -62 -48 -30 -36 -10 C -28 4 -10 4 0 -4 C 10 4 28 4 36 -10 C 48 -30 30 -62 0 -46 Z" fill="${ton(o.renk || '#e53935', c.isik)}"/><path d="M0 -46 L4 -62" stroke="#6d4c41" stroke-width="5" stroke-linecap="round"/><ellipse cx="14" cy="-62" rx="12" ry="6" fill="#66bb6a" transform="rotate(-20 14 -62)"/><ellipse cx="-16" cy="-32" rx="6" ry="10" fill="#fff" opacity="0.45"/></g>`,
    sepet: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><ellipse cx="0" cy="2" rx="70" ry="10" fill="#000" opacity="0.15"/>${o.dolu ? [[-36, -74], [0, -80], [36, -74], [-18, -96], [18, -96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="${ton(o.dolu === true ? '#e53935' : o.dolu, c.isik)}"/><ellipse cx="${x - 6}" cy="${y - 7}" rx="6" ry="4" fill="#fff" opacity="0.5"/>`).join('') : ''}<path d="M-50 -70 Q 0 -150 50 -70" stroke="${ton('#a1662f', c.isik)}" stroke-width="10" fill="none"/><path d="M-62 -70 L62 -70 L48 0 L-48 0 Z" fill="${ton('#c8893f', c.isik)}"/><path d="M-58 -50 H58 M-54 -28 H54 M-30 -70 L-26 0 M0 -70 V0 M30 -70 L26 0" stroke="${ton('#a1662f', c.isik)}" stroke-width="4"/></g>`,
    bal: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><ellipse cx="0" cy="2" rx="44" ry="8" fill="#000" opacity="0.15"/><path d="M-40 -90 Q -50 -40 -38 0 L38 0 Q 50 -40 40 -90 Z" fill="${ton('#ffb300', c.isik)}"/><rect x="-44" y="-108" width="88" height="22" rx="6" fill="${ton('#d84315', c.isik)}"/><path d="M-40 -86 Q -20 -70 0 -86 Q 20 -70 40 -86" fill="${ton('#ffca28', c.isik)}"/><g transform="translate(0 -42)"><ellipse cx="-12" cy="0" rx="10" ry="7" fill="#fff" opacity="0.85" transform="rotate(-25 -12 0)"/><ellipse cx="12" cy="0" rx="10" ry="7" fill="#fff" opacity="0.85" transform="rotate(25 12 0)"/><ellipse cx="0" cy="8" rx="11" ry="9" fill="#ffd54f" stroke="#3e2723" stroke-width="3"/><path d="M-6 3 V13 M2 2 V14" stroke="#3e2723" stroke-width="3"/></g></g>`,
    fener: (o, c) => {
      const yan = c.zaman === 'gece' || c.zaman === 'aksam';
      return `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})">${yan ? `<circle cx="0" cy="-200" r="${f1(150 + 6 * Math.sin(c.t * 3))}" fill="url(#fenerP)"/>` : ''}<rect x="-8" y="-180" width="16" height="180" fill="#455a64"/><rect x="-30" y="-240" width="60" height="70" rx="10" fill="${yan ? '#ffe082' : '#cfd8dc'}" stroke="#37474f" stroke-width="6"/><path d="M-38 -240 L0 -270 L38 -240 Z" fill="#37474f"/></g>`;
    },
    kardan_adam: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><ellipse cx="0" cy="4" rx="90" ry="14" fill="#000" opacity="0.12"/><circle cy="-70" r="78" fill="#fff"/><circle cy="-195" r="58" fill="#fff"/><circle cy="-290" r="44" fill="#fff"/><circle cx="-15" cy="-298" r="6"/><circle cx="15" cy="-298" r="6"/><path d="M0 -285 L40 -278 L0 -272 Z" fill="#fb8c00"/><rect x="-36" y="-370" width="72" height="50" fill="#37474f"/><rect x="-52" y="-326" width="104" height="10" fill="#37474f"/><path d="M-46 -250 Q 0 -232 46 -250 L46 -236 Q 0 -218 -46 -236 Z" fill="#e53935"/><circle cy="-210" r="7"/><circle cy="-180" r="7"/><path d="M-55 -200 L-120 -250 M55 -200 L120 -240" stroke="#6d4c41" stroke-width="7" stroke-linecap="round"/></g>`,
    gol: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><ellipse cx="0" cy="-10" rx="230" ry="50" fill="${ton('#5c9fbf', c.isik)}"/><ellipse cx="0" cy="-16" rx="210" ry="40" fill="${ton('#7cc7e8', c.isik)}"/><ellipse cx="${f1(-60 + 10 * Math.sin(c.t))}" cy="-24" rx="60" ry="8" fill="#fff" opacity="0.5"/><ellipse cx="90" cy="-8" rx="30" ry="5" fill="#fff" opacity="0.4"/></g>`,
    yatak: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><rect x="-220" y="-170" width="30" height="170" rx="8" fill="${ton('#8d5a3b', c.isik)}"/><rect x="190" y="-120" width="30" height="120" rx="8" fill="${ton('#8d5a3b', c.isik)}"/><rect x="-200" y="-100" width="400" height="60" rx="14" fill="${ton('#fff', c.isik)}"/><path d="M-120 -110 Q 50 -150 200 -110 L200 -50 L-120 -50 Z" fill="${ton(o.renk || '#64b5f6', c.isik)}"/><ellipse cx="-150" cy="-110" rx="50" ry="26" fill="${ton('#fffde7', c.isik)}"/><rect x="-200" y="-44" width="400" height="20" fill="${ton('#a1662f', c.isik)}"/></g>`,
    masa: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><rect x="-150" y="-150" width="300" height="24" rx="8" fill="${ton('#a1662f', c.isik)}"/><rect x="-130" y="-130" width="22" height="130" fill="${ton('#8d5a3b', c.isik)}"/><rect x="108" y="-130" width="22" height="130" fill="${ton('#8d5a3b', c.isik)}"/><rect x="-60" y="-180" width="40" height="30" rx="6" fill="#fff"/><circle cx="50" cy="-170" r="20" fill="#e53935"/></g>`,
    top: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><ellipse cx="0" cy="2" rx="36" ry="7" fill="#000" opacity="0.15"/><circle cy="-34" r="34" fill="${ton('#e53935', c.isik)}"/><path d="M-34 -34 A34 34 0 0 0 34 -34 Z" fill="${ton('#1e88e5', c.isik)}"/><rect x="-34" y="-40" width="68" height="12" fill="${ton('#fff', c.isik)}"/><ellipse cx="-12" cy="-50" rx="9" ry="6" fill="#fff" opacity="0.6"/></g>`,
    // kelebek: kendi yerinde salınır; "git" ile hedefe uçar; "kon": 0-1 o anda nesnenin konumuna (ör. çiçeğe) konar
    kelebek: (o, c) => {
      const f0 = o.px0 != null ? o.px0 : o.px;
      const k = o.kon != null ? ease(clamp(((c.p || 0) - o.kon) * (c.dur || 16) / 1.4, 0, 1)) : 0;
      const gen = 1 - 0.92 * k;
      const px = o.px + gen * 120 * Math.sin(c.t * 0.7 + f0), py = o.py - 220 * (1 - k) + gen * 50 * Math.sin(c.t * 1.3 + f0 * 0.1) - 14 * k;
      const kanat = k > 0.95 ? Math.abs(Math.sin(c.t * 3)) * 0.55 + 0.45 : Math.abs(Math.sin(c.t * 12)) * 0.7 + 0.3, renk = ton(o.renk || '#ff8a65', c.isik);
      return `<g transform="translate(${f1(px)} ${f1(py)}) scale(${f1(o.s * 100) / 100})"><g transform="scale(${f1(kanat * 100) / 100} 1)"><ellipse cx="-18" cy="-10" rx="18" ry="22" fill="${renk}"/><ellipse cx="18" cy="-10" rx="18" ry="22" fill="${renk}"/><ellipse cx="-14" cy="14" rx="12" ry="14" fill="${ton(renk, 0.2)}"/><ellipse cx="14" cy="14" rx="12" ry="14" fill="${ton(renk, 0.2)}"/></g><ellipse rx="4" ry="22" fill="#4e342e"/></g>`;
    },
    yildiz: (o, c) => {
      const sc = o.s * (1 + 0.1 * Math.sin(c.t * 4));
      return `<g transform="translate(${f1(o.px)} ${f1(o.py - 60)}) scale(${f1(sc * 100) / 100}) rotate(${f1(c.t * 20)})"><circle r="60" fill="url(#gunesP)"/><path d="M0 -40 L11 -13 L40 -12 L17 6 L25 34 L0 18 L-25 34 L-17 6 L-40 -12 L-11 -13 Z" fill="#ffd54f" stroke="#ffb300" stroke-width="4" stroke-linejoin="round"/></g>`;
    },
    // gökkuşağı: "solgun": true şeritler gri; "renkli": ["kirmizi", ...] baştan renkli şeritler; "renk_an": {"mavi": 0.42}
    // şerit o anda "pop" ile renklenir (renk tepeden iki yana yayılır + parlama + ölçek sıçraması); "parla": "sari" şerit ışıldar
    gokkusagi: (o, c) => gokkusagiCiz(o, c),
    // ---- eğitici şekiller (yüzlü, parlak): daire, kare, ucgen. "yuz": false ile yüzsüz
    daire: (o, c) => sekilCiz('daire', o, c),
    kare: (o, c) => sekilCiz('kare', o, c),
    ucgen: (o, c) => sekilCiz('ucgen', o, c),
    // sihirli şekil kapısı: üç yuva (daire, kare, ucgen). "dolu": ["daire"] baştan dolu yuvalar,
    // "dolu_an": {"kare": 0.6} sahnenin o anında yuvaya oturur, "parla": "ucgen" yuva ışıldar, "acik_an": 0.8 kapı açılır (ışık)
    sekil_kapisi: (o, c) => sekilKapisi(o, c),
    // boya damlası (renk karışımı): parlak, hafif jöle gibi titreyen damla; "gorun" anında "pop" ile belirir
    boya_damlasi: (o, c) => {
      const renk = o.renk || '#e53935', p = c.p != null ? c.p : 1, dur = c.dur || 16;
      const ts = o.gorun != null ? (p - o.gorun) * dur : 9;
      const pop = ts < 0 ? 0 : (ts < 0.45 ? 1.3 * Math.sin((ts / 0.45) * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) : 1);
      const j = Math.sin(c.t * 7 + o.px * 0.01) * 0.06;
      const yuz = o.yuzer !== false ? Math.sin(c.t * 2.4 + o.px * 0.01) * 8 : 0;
      let g = `<g transform="translate(${f1(o.px)} ${f1(o.py - 45 * o.s + yuz)}) scale(${f1(o.s * pop * (1 + j) * 100) / 100} ${f1(o.s * pop * (1 - j) * 100) / 100})">`;
      if (ts >= 0 && ts < 1.2) g += `<circle r="${f1(70 + 40 * ts)}" fill="url(#gunesP)" opacity="${f1(clamp(1 - ts / 1.2, 0, 1) * 100) / 100}"/>`;
      g += `<path d="M0 -58 C 10 -40 42 -12 42 14 C 42 38 22 52 0 52 C -22 52 -42 38 -42 14 C -42 -12 -10 -40 0 -58 Z" fill="${G(renk)}"/>`;
      g += `<path d="M14 40 C 30 32 36 18 35 6" stroke="${ton(renk, -0.3)}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.5"/>`;
      g += `<ellipse cx="-16" cy="-2" rx="9" ry="15" fill="#fff" opacity="0.75" transform="rotate(20 -16 -2)"/><circle cx="-8" cy="-24" r="4" fill="#fff" opacity="0.8"/>`;
      return g + '</g>';
    },
    kopru: (o, c) => `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})"><ellipse cx="0" cy="0" rx="260" ry="40" fill="${ton('#5c9fbf', c.isik)}"/><path d="M-220 -10 Q 0 -120 220 -10 L220 10 Q 0 -96 -220 10 Z" fill="${ton('#a1662f', c.isik)}"/><path d="M-200 -40 Q 0 -150 200 -40" stroke="${ton('#8d5a3b', c.isik)}" stroke-width="10" fill="none"/><path d="M-160 -12 V-62 M-80 -50 V-100 M0 -66 V-116 M80 -50 V-100 M160 -12 V-62" stroke="${ton('#8d5a3b', c.isik)}" stroke-width="8"/></g>`,
  };


  const GK_SERIT = ['kirmizi', 'turuncu', 'sari', 'yesil', 'mavi', 'mor'];
  const GK_RENK = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#7e57c2'];
  const GK_GRI = ['#cfcac6', '#bdb8b4', '#c9c5c1', '#b4b0ac', '#c2beba', '#aba7a3'];
  function gokkusagiCiz(o, c) {
    const yay = (rr) => `M${f1(-rr)} 0 A ${f1(rr)} ${f1(rr)} 0 0 1 ${f1(rr)} 0`;
    // eski davranış: alan yoksa tam renkli, tek parça
    if (!o.solgun && !o.renk_an && !o.parla) {
      let g = `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})" opacity="0.85">`;
      GK_RENK.forEach((rk, i) => { g += `<path d="${yay(420 - i * 26)}" stroke="${rk}" stroke-width="27" fill="none"/>`; });
      return g + '</g>';
    }
    const p = c.p != null ? c.p : 0, dur = c.dur || 16;
    const renkli = new Set([].concat(o.renkli || []));
    const an = o.renk_an || {};
    let g = `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})">`;
    let ust = '';
    GK_SERIT.forEach((ad, i) => {
      const rr = 420 - i * 26, renk = GK_RENK[i], gri = GK_GRI[i];
      const tam = !o.solgun || renkli.has(ad);
      // renklenme saniyesi (renk_an'dan beri); null: bu sahnede renklenmiyor
      const ts = an[ad] != null ? (p - an[ad]) * dur : null;
      const boyandi = tam || (ts != null && ts >= 0);
      const parla = o.parla === ad && !tam && !(ts != null && ts >= 0);
      if (parla) {
        // nabız: altın hale + şeride aranan rengin hafif tonu + akan pırıltılı kesik çizgi
        const nb = 0.5 + 0.5 * Math.sin(c.t * 5);
        g += `<path d="${yay(rr)}" stroke="#fff176" stroke-width="${f1(54 + 18 * nb)}" fill="none" opacity="${f1((0.5 + 0.4 * nb) * 100) / 100}" stroke-linecap="round"/>`;
        g += `<path d="${yay(rr)}" stroke="${karistir(gri, renk, 0.35 + 0.4 * nb)}" stroke-width="27" fill="none" stroke-linecap="round"/>`;
        g += `<path d="${yay(rr)}" stroke="#fffde7" stroke-width="6" fill="none" stroke-dasharray="18 26" stroke-dashoffset="${f1(-c.t * 60)}" stroke-linecap="round" opacity="0.9"/>`;
        return;
      }
      if (!boyandi || (ts != null && ts < 0.7)) g += `<path d="${yay(rr)}" stroke="${gri}" stroke-width="27" fill="none" opacity="0.88"/>`;
      if (!boyandi) return;
      if (tam || ts == null || ts > 1.6) { g += `<path d="${yay(rr)}" stroke="${G(renk, 'dikey')}" stroke-width="27" fill="none" opacity="0.92"/><path d="${yay(rr + 8)}" stroke="#fff" stroke-width="3" fill="none" opacity="0.28"/>`; return; }
      // pop: 0-0.7 sn tepeden iki yana boyanma, 0.55-1.2 ölçek sıçraması, 0.6-1.6 parlama sönümü, pırıltılar
      const uz = Math.PI * rr, sup = clamp(ts / 0.7, 0, 1), boy = 1 - Math.pow(1 - sup, 2);
      const sic = ts > 0.55 ? Math.sin(clamp((ts - 0.55) / 0.65, 0, 1) * Math.PI) * Math.exp(-(ts - 0.55) * 1.2) : 0;
      const rr2 = rr * (1 + 0.035 * sic), kal = 27 * (1 + 0.55 * sic);
      const parilt = ts < 0.6 ? ts / 0.6 : Math.max(0, 1 - (ts - 0.6) / 1.0);
      // renk tepeden iki yana yayılır: ortalanmış kesik çizgi
      const das = `0 ${f1(uz * (1 - boy) / 2 + 0.01)} ${f1(uz * boy)} ${f1(uz * 2)}`;
      ust += `<path d="${yay(rr2)}" stroke="#fffde0" stroke-width="${f1(kal + 40)}" fill="none" opacity="${f1(0.55 * parilt * 100) / 100}" stroke-linecap="round" stroke-dasharray="${das}"/>`;
      ust += `<path d="${yay(rr2)}" stroke="${G(renk, 'dikey')}" stroke-width="${f1(kal)}" fill="none" stroke-dasharray="${das}"/>`;
      ust += `<path d="${yay(rr2)}" stroke="#ffffff" stroke-width="${f1(kal * 0.5)}" fill="none" opacity="${f1(0.6 * parilt * 100) / 100}" stroke-dasharray="${das}"/>`;
      // boyama ucunda ve sonra şerit boyunca pırıltılar
      const yildiz = (a, sc, op) => { const x = -Math.cos(a) * rr2, y = -Math.sin(a) * rr2; return `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f1(sc * 100) / 100}) rotate(${f1(c.t * 90)})" d="M0 -30 L7 -7 L30 0 L7 7 L0 30 L-7 7 L-30 0 L-7 -7 Z" fill="#fffbd0" opacity="${f1(op * 100) / 100}"/>`; };
      if (sup < 1) { ust += yildiz(Math.PI / 2 * (1 - boy), 1.6, 1); ust += yildiz(Math.PI - Math.PI / 2 * (1 - boy), 1.6, 1); }
      if (ts > 0.5 && ts < 1.6) for (let k = 0; k < 7; k++) { const q = clamp((ts - 0.5 - k * 0.07) / 0.6, 0, 1); if (q > 0 && q < 1) ust += yildiz(Math.PI * (0.08 + k * 0.14), 1.2 * Math.sin(q * Math.PI), 0.95); }
    });
    if (o.solgun !== undefined) g += `<path d="${yay(420 + 13.5)}" stroke="#4a3a30" stroke-width="3.5" fill="none" opacity="0.55"/><path d="${yay(420 - 5 * 26 - 13.5)}" stroke="#4a3a30" stroke-width="3.5" fill="none" opacity="0.55"/>`;
    return g + ust + '</g>';
  }

  const SEKIL_RENK = { daire: '#ef4444', kare: '#3b82f6', ucgen: '#facc15' };
  function sekilYol(tur, r) {
    if (tur === 'daire') return `<circle cx="0" cy="0" r="${r}"/>`;
    if (tur === 'kare') return `<rect x="${-r * 0.9}" y="${-r * 0.9}" width="${r * 1.8}" height="${r * 1.8}" rx="${r * 0.22}"/>`;
    return `<path d="M0 ${f1(-r * 1.08)} L${f1(r * 1.05)} ${f1(r * 0.78)} L${f1(-r * 1.05)} ${f1(r * 0.78)} Z" stroke-linejoin="round" stroke-width="${f1(r * 0.24)}"/>`;
  }
  function sekilCiz(tur, o, c) {
    const renk = ton(o.renk || SEKIL_RENK[tur], c.isik * 0.5), r = 46;
    const zip = o.yuzer ? Math.sin(c.t * 2.2 + o.px * 0.01) * 10 : 0;
    const yuz = o.yuz !== false;
    let g = `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})">`;
    if (!o.yuzer && !o.yuvada && !o.tasiniyor) g += `<ellipse cx="0" cy="2" rx="${r}" ry="9" fill="#000" opacity="0.15"/>`;
    g += `<g transform="translate(0 ${f1(-r - 4 + zip + (o.yuvada ? r + 4 : 0))})">`;
    if (o.parla) g += `<circle r="${r * 1.9}" fill="url(#gunesP)" opacity="${f1(0.6 + 0.3 * Math.sin(c.t * 5))}"/>`;
    g += `<g fill="${G(renk)}" stroke="${G(renk)}">${sekilYol(tur, r)}</g>`;
    g += `<g fill="#fff" stroke="#fff" opacity="0.35" transform="translate(${-r * 0.3} ${-r * 0.32}) scale(0.28)">${sekilYol('daire', r)}</g>`;
    if (yuz) {
      const ey = tur === 'ucgen' ? 10 : -6, kirp = ((c.t + o.px * 0.003) % 3) < 0.12;
      g += kirp ? `<path d="M-20 ${ey} h12 M8 ${ey} h12" stroke="#2b1d16" stroke-width="4" stroke-linecap="round"/>`
        : `<circle cx="-14" cy="${ey}" r="7" fill="#2b1d16"/><circle cx="14" cy="${ey}" r="7" fill="#2b1d16"/><circle cx="-12" cy="${ey - 3}" r="2.5" fill="#fff"/><circle cx="16" cy="${ey - 3}" r="2.5" fill="#fff"/>`;
      g += `<path d="M-10 ${ey + 14} Q 0 ${ey + 24} 10 ${ey + 14}" stroke="#2b1d16" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="-26" cy="${ey + 12}" rx="7" ry="4" fill="#ff8a80" opacity="0.6"/><ellipse cx="26" cy="${ey + 12}" rx="7" ry="4" fill="#ff8a80" opacity="0.6"/>`;
    }
    return g + '</g></g>';
  }
  function sekilKapisi(o, c) {
    const p = c.p != null ? c.p : 0;
    const dolu = new Set([].concat(o.dolu || []));
    const an = o.dolu_an || {};
    const acik = o.acik_an != null ? clamp((p - o.acik_an) / 0.12, 0, 1) : (dolu.size >= 3 && o.acik ? 1 : 0);
    const odun = ton('#a86b3c', c.isik), odunK = ton('#7a4a26', c.isik);
    let g = `<g transform="translate(${f1(o.px)} ${f1(o.py)}) scale(${f1(o.s * 100) / 100})">`;
    g += `<ellipse cx="0" cy="4" rx="330" ry="30" fill="#000" opacity="0.15"/>`;
    if (acik > 0) g += `<circle cx="0" cy="-260" r="${f1(300 + 40 * Math.sin(c.t * 3))}" fill="url(#gunesP)" opacity="${f1(acik)}"/>`;
    // direkler ve kemer
    g += `<rect x="-300" y="-430" width="56" height="430" rx="18" fill="${G(odun)}"/><rect x="244" y="-430" width="56" height="430" rx="18" fill="${G(odun)}"/>`;
    g += `<path d="M-310 -420 Q 0 -560 310 -420 L310 -380 Q 0 -515 -310 -380 Z" fill="${G(odunK)}"/>`;
    for (const [x, y, rk] of [[-250, -470, '#ef4444'], [0, -500, '#facc15'], [250, -470, '#3b82f6'], [-130, -495, '#22c55e'], [130, -495, '#a855f7']]) g += `<circle cx="${x}" cy="${y}" r="13" fill="${rk}"/><circle cx="${x - 4}" cy="${y - 4}" r="4" fill="#fff" opacity="0.6"/>`;
    // pano
    g += `<rect x="-250" y="-360" width="500" height="250" rx="34" fill="${G(ton('#c98a52', c.isik))}" stroke="${odunK}" stroke-width="10"/>`;
    g += `<path d="M-240 -300 H240 M-240 -230 H240 M-240 -160 H240" stroke="${odunK}" stroke-width="3" opacity="0.35"/>`;
    // yaprak süsleri
    for (const [x, y, a] of [[-280, -400, -30], [-250, -385, 20], [280, -400, 30], [250, -385, -20]]) g += `<ellipse cx="${x}" cy="${y}" rx="28" ry="12" fill="${ton('#4caf50', c.isik)}" transform="rotate(${a} ${x} ${y})"/>`;
    const yuvalar = [['daire', -160], ['kare', 0], ['ucgen', 160]];
    for (const [tur, x] of yuvalar) {
      const y = -235;
      let oran = dolu.has(tur) ? 1 : 0;
      if (an[tur] != null) oran = clamp((p - an[tur]) / 0.06, 0, 1);
      const parla = o.parla === tur && oran < 1;
      if (parla) g += `<g transform="translate(${x} ${y})"><circle r="${f1(78 + 8 * Math.sin(c.t * 6))}" fill="url(#gunesP)"/></g>`;
      g += `<g transform="translate(${x} ${y})" fill="${ton('#5b3a1e', c.isik)}" stroke="${ton('#5b3a1e', c.isik)}">${sekilYol(tur, 50)}</g>`;
      g += `<g transform="translate(${x} ${y})" fill="none" stroke="${parla ? '#fff59d' : ton('#e8c08f', c.isik)}" stroke-width="${parla ? 8 : 5}" stroke-dasharray="${parla ? '14 10' : '0'}" opacity="0.9">${sekilYol(tur, 56).replace(/stroke-width="[^"]*"/, '')}</g>`;
      if (oran > 0) {
        const pop = oran < 1 ? 1.25 * Math.sin(oran * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) : 1;
        g += `<g transform="translate(${x} ${y}) scale(${f1(pop * 100) / 100})">${sekilCiz(tur, { px: 0, py: 0, s: 0.96, yuvada: true, parla: acik > 0 }, c)}</g>`;
      }
    }
    return g + '</g>';
  }

  // ---------- karakterler ----------
  const TURLER = {
    tavsan: { renk: '#f2efea', gobek: '#ffffff', ic: '#ffc9d6', kulak: 'uzun', kuyruk: 'pamuk', burun: '#ff8fab', olcek: 1.0, biyik: true, goz: '#6b3e2e' },
    ayi: { renk: '#8d5a3b', gobek: '#d2a679', ic: '#d2a679', kulak: 'yuvarlak', kuyruk: 'kisa', burun: '#3e2723', olcek: 1.2, agiz_cevresi: '#d2a679' },
    tilki: { renk: '#e8792b', gobek: '#fff3e6', ic: '#fff3e6', kulak: 'sivri', kuyruk: 'puskul', burun: '#3e2723', olcek: 1.0, agiz_cevresi: '#fff3e6', goz: '#a0661c' },
    kedi: { renk: '#9e9e9e', gobek: '#eeeeee', ic: '#ffc9d6', kulak: 'sivri_kucuk', kuyruk: 'uzun', burun: '#ff8fab', olcek: 0.9, biyik: true, goz: '#5d9b3a' },
    kopek: { renk: '#d9a066', gobek: '#fbe9d0', ic: '#a86f3a', kulak: 'sarkik', kuyruk: 'kisa_sallanan', burun: '#3e2723', olcek: 1.0, agiz_cevresi: '#fbe9d0' },
    kirpi: { renk: '#e6cdb4', gobek: '#f5e6d6', ic: '#c9a585', kulak: 'kucuk', kuyruk: 'yok', burun: '#3e2723', olcek: 0.8, diken: '#6d4c41' },
    sincap: { renk: '#c8743a', gobek: '#f5deb3', ic: '#f5deb3', kulak: 'sivri_kucuk', kuyruk: 'kivrik', burun: '#3e2723', olcek: 0.8 },
    kaplumbaga: { renk: '#9ccc65', gobek: '#e6ee9c', ic: '#9ccc65', kulak: 'yok', kuyruk: 'yok', burun: '#558b2f', olcek: 0.85, kabuk: '#7a5c2e' },
    kurbaga: { renk: '#66bb6a', gobek: '#c5e1a5', ic: '#66bb6a', kulak: 'yok', kuyruk: 'yok', burun: '#388e3c', olcek: 0.8, kurbaga_goz: true, goz: '#8a6d1d' },
    kus: { renk: '#4fc3f7', gobek: '#e1f5fe', ic: '#4fc3f7', kulak: 'yok', kuyruk: 'kus', burun: '#ffa726', olcek: 0.55, gaga: true, kanat: true },
    civciv: { renk: '#ffe14d', gobek: '#fff59d', ic: '#ffe14d', kulak: 'yok', kuyruk: 'yok', burun: '#ff9800', olcek: 0.5, gaga: true, kanat: true },
    baykus: { renk: '#8d6e63', gobek: '#d7ccc8', ic: '#5d4037', kulak: 'tuy', kuyruk: 'kus', burun: '#ffb300', olcek: 0.85, gaga: true, kanat: true, buyuk_goz: true, goz: '#e0a800' },
    fil: { renk: '#90a4ae', gobek: '#b0bec5', ic: '#f8bbd0', kulak: 'fil', kuyruk: 'kisa', burun: '#78909c', olcek: 1.35, hortum: true },
    zurafa: { renk: '#f7c234', gobek: '#fde6a4', ic: '#f6a7a0', kulak: 'yok', kuyruk: 'yok', burun: '#6d3f1f', olcek: 1.0, ozel: 'zurafa', benek: '#b8692a', toynak: '#6b3c1c', yele: '#8a4a22', goz: '#6b3e1e', bas_ust: 590 },
    flamingo: { renk: '#f77fae', gobek: '#ffc1d8', ic: '#f77fae', kulak: 'yok', kuyruk: 'yok', burun: '#2b2523', olcek: 0.9, ozel: 'flamingo', bacak: '#f06a9c', goz: '#5a3424', bas_ust: 610 },
    cocuk: { renk: '#f1c27d', gobek: '#f1c27d', ic: '#e0a96d', kulak: 'insan', kuyruk: 'yok', burun: '#e0a96d', olcek: 1.15, insan: true, kiyafet: '#ef5350', pantolon: '#3f51b5', sac: '#4e342e', sac_tipi: 'kisa', goz: '#5a3a1e' },
  };

  function goz(x, y, durum, bak, buyuk, kirp, irisRenk) {
    const rx = buyuk ? 20 : 13, ry = buyuk ? 22 : 16;
    if (kirp || durum === 'uyuyor') {
      return `<path d="M${x - rx} ${y} Q ${x} ${y + 10} ${x + rx} ${y}" stroke="#2b1d16" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    }
    if (durum === 'mutlu') {
      return `<path d="M${x - rx} ${y + 4} Q ${x} ${y - 16} ${x + rx} ${y + 4}" stroke="#2b1d16" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    }
    const sk = durum === 'saskin' || durum === 'korkmus' ? 1.2 : 1;
    let s = `<ellipse cx="${x}" cy="${y}" rx="${f1(rx * sk + 1.5)}" ry="${f1(ry * sk + 1.5)}" fill="#2b1d16" opacity="0.35"/><ellipse cx="${x}" cy="${y}" rx="${f1(rx * sk)}" ry="${f1(ry * sk)}" fill="url(#sklera)"/>`;
    const ir = (buyuk ? 15 : 11) * (durum === 'korkmus' ? 0.8 : 1);
    const ix = f1(x + bak * 3.5), iy = y + 1.5;
    s += `<circle cx="${ix}" cy="${iy}" r="${f1(ir)}" fill="${G(irisRenk || '#7b4a26', 'iris')}"/>`;
    s += `<circle cx="${ix}" cy="${iy}" r="${f1(ir * 0.5)}" fill="#120b08"/>`;
    s += `<ellipse cx="${f1(x + bak * 3.5 + ir * 0.35)}" cy="${f1(iy - ir * 0.42)}" rx="${f1(ir * 0.36)}" ry="${f1(ir * 0.3)}" fill="#fff"/><circle cx="${f1(x + bak * 3.5 - ir * 0.4)}" cy="${f1(iy + ir * 0.45)}" r="${f1(ir * 0.14)}" fill="#fff" opacity="0.85"/>`;
    s += `<path d="M${f1(x - rx * sk)} ${f1(y - 2)} Q ${x} ${f1(y - ry * sk * 1.25)} ${f1(x + rx * sk)} ${f1(y - 2)}" stroke="#000" stroke-opacity="0.12" stroke-width="5" fill="none"/>`;
    return s;
  }

  function agiz(x, y, durum, acik, tur) {
    if (durum === 'uyuyor') return `<ellipse cx="${x}" cy="${y + 2}" rx="5" ry="4" fill="#5d2a1e"/>`;
    if (acik > 0.15) {
      const h = 6 + acik * 14;
      return `<path d="M${x - 13} ${y - 2} Q ${x} ${y - 5} ${x + 13} ${y - 2} Q ${x + 10} ${f1(y + h)} ${x} ${f1(y + h)} Q ${x - 10} ${f1(y + h)} ${x - 13} ${y - 2} Z" fill="#7a2e22"/><ellipse cx="${x}" cy="${f1(y + h - 4)}" rx="6" ry="${f1(Math.min(4, h / 4))}" fill="#ef7a85"/>`;
    }
    switch (durum) {
      case 'mutlu': return `<path d="M${x - 16} ${y - 2} Q ${x} ${y + 20} ${x + 16} ${y - 2} Z" fill="#7a2e22"/><ellipse cx="${x}" cy="${y + 8}" rx="7" ry="4" fill="#ef7a85"/>`;
      case 'uzgun': return `<path d="M${x - 12} ${y + 8} Q ${x} ${y - 4} ${x + 12} ${y + 8}" stroke="#5d2a1e" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      case 'saskin': return `<ellipse cx="${x}" cy="${y + 4}" rx="8" ry="11" fill="#7a2e22"/>`;
      case 'korkmus': return `<path d="M${x - 14} ${y + 4} q 7 -6 14 0 q 7 6 14 0" stroke="#5d2a1e" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      case 'kizgin': return `<path d="M${x - 12} ${y + 4} L${x + 12} ${y + 4}" stroke="#5d2a1e" stroke-width="5" stroke-linecap="round"/>`;
      default: return `<path d="M${x - 12} ${y} Q ${x} ${y + 12} ${x + 12} ${y}" stroke="#5d2a1e" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    }
  }

  function kulaklar(tp, d, renk, ic, bak, t) {
    const k = tp.kulak;
    const ks = d.kulak_sallan || 0;
    if (k === 'uzun') {
      return `<g transform="rotate(${f1(-12 - ks)} -26 -245)"><ellipse cx="-26" cy="-310" rx="22" ry="70" fill="${G(renk)}"/><ellipse cx="-26" cy="-305" rx="11" ry="52" fill="${ic}"/></g>
        <g transform="rotate(${f1(12 + ks)} 26 -245)"><ellipse cx="26" cy="-310" rx="22" ry="70" fill="${G(renk)}"/><ellipse cx="26" cy="-305" rx="11" ry="52" fill="${ic}"/></g>`;
    }
    if (k === 'yuvarlak' || k === 'kucuk') {
      const r = k === 'kucuk' ? 16 : 26, x = k === 'kucuk' ? 50 : 54, y = k === 'kucuk' ? -250 : -255;
      return `<circle cx="${-x}" cy="${y}" r="${r}" fill="${G(renk)}"/><circle cx="${-x}" cy="${y}" r="${r * 0.55}" fill="${ic}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${G(renk)}"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="${ic}"/>`;
    }
    if (k === 'sivri' || k === 'sivri_kucuk') {
      const h = k === 'sivri' ? 80 : 58, w = k === 'sivri' ? 30 : 24;
      const uc = tp.kuyruk === 'puskul' ? `<path d="M${-48 - w * 0.4} ${-232 - h * 0.62} L${-48} ${-232 - h} L${-48 + w * 0.4} ${-232 - h * 0.62} Z" fill="#3e2723"/><path d="M${48 - w * 0.4} ${-232 - h * 0.62} L${48} ${-232 - h} L${48 + w * 0.4} ${-232 - h * 0.62} Z" fill="#3e2723"/>` : '';
      return `<path d="M${-48 - w} -222 L-48 ${-232 - h} L${-48 + w} -232 Z" fill="${G(renk)}"/><path d="M${-48 - w * 0.5} -230 L-48 ${-232 - h * 0.7} L${-48 + w * 0.45} -236 Z" fill="${ic}"/>
        <path d="M${48 + w} -222 L48 ${-232 - h} L${48 - w} -232 Z" fill="${G(renk)}"/><path d="M${48 + w * 0.5} -230 L48 ${-232 - h * 0.7} L${48 - w * 0.45} -236 Z" fill="${ic}"/>${uc}`;
    }
    if (k === 'tuy') {
      return `<path d="M-62 -240 L-58 -300 L-30 -262 Z" fill="${ton(renk, -0.15)}"/><path d="M62 -240 L58 -300 L30 -262 Z" fill="${ton(renk, -0.15)}"/>`;
    }
    if (k === 'fil') {
      const sal = Math.sin(t * 2.2) * 4;
      return `<g transform="rotate(${f1(-sal)} -60 -210)"><ellipse cx="-95" cy="-200" rx="58" ry="74" fill="${G(renk)}"/><ellipse cx="-95" cy="-200" rx="40" ry="54" fill="${ic}"/></g><g transform="rotate(${f1(sal)} 60 -210)"><ellipse cx="95" cy="-200" rx="58" ry="74" fill="${G(renk)}"/><ellipse cx="95" cy="-200" rx="40" ry="54" fill="${ic}"/></g>`;
    }
    if (k === 'insan') {
      return `<ellipse cx="-68" cy="-198" rx="12" ry="17" fill="${G(renk)}"/><ellipse cx="68" cy="-198" rx="12" ry="17" fill="${G(renk)}"/>`;
    }
    return '';
  }

  function sarkikKulak(tp, renk, ic, t) {
    if (tp.kulak !== 'sarkik') return '';
    const s = Math.sin(t * 3) * 4;
    return `<g transform="rotate(${f1(12 + s)} -58 -240)"><ellipse cx="-70" cy="-190" rx="24" ry="56" fill="${ic}"/></g><g transform="rotate(${f1(-12 - s)} 58 -240)"><ellipse cx="70" cy="-190" rx="24" ry="56" fill="${ic}"/></g>`;
  }

  function kuyrukCiz(tp, renk, t, bak) {
    const x = -bak * 50; // yüzün ters tarafı
    const sal = Math.sin(t * 4) * 10;
    switch (tp.kuyruk) {
      case 'pamuk': return `<circle cx="${x}" cy="-70" r="22" fill="#fff"/>`;
      case 'kisa': return `<circle cx="${x}" cy="-70" r="14" fill="${G(renk)}"/>`;
      case 'kisa_sallanan': return `<g transform="rotate(${f1(sal * 2)} ${x} -70)"><ellipse cx="${x - bak * 22}" cy="-92" rx="12" ry="30" fill="${G(renk)}" transform="rotate(${-bak * 40} ${x - bak * 22} -92)"/></g>`;
      case 'puskul': return `<g transform="rotate(${f1(sal)} ${x} -60)"><path d="M${x} -60 Q ${x - bak * 120} -40 ${x - bak * 130} -150 Q ${x - bak * 80} -120 ${x} -90 Z" fill="${G(renk)}"/><path d="M${x - bak * 130} -150 Q ${x - bak * 122} -110 ${x - bak * 100} -100 Q ${x - bak * 112} -130 ${x - bak * 130} -150 Z" fill="#fff"/></g>`;
      case 'uzun': return `<path d="M${x} -60 Q ${x - bak * 90} -60 ${f1(x - bak * 80 + sal)} -170" stroke="${renk}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
      case 'kivrik': return `<g transform="rotate(${f1(sal * 0.5)} ${x} -50)"><path d="M${x} -50 C ${x - bak * 150} -40, ${x - bak * 170} -230, ${x - bak * 80} -260 C ${x - bak * 10} -280, ${x - bak * 10} -200, ${x - bak * 60} -200" stroke="${renk}" stroke-width="56" fill="none" stroke-linecap="round"/><path d="M${x - bak * 80} -260 C ${x - bak * 10} -280, ${x - bak * 10} -200, ${x - bak * 60} -200" stroke="${ton(renk, 0.25)}" stroke-width="18" fill="none" stroke-linecap="round"/></g>`;
      case 'kus': return `<path d="M${x} -60 L${x - bak * 60} -90 L${x - bak * 66} -50 Z" fill="${ton(renk, -0.15)}"/>`;
      default: return '';
    }
  }

  function aksesuar(tp, d, t, bak) {
    let s = '';
    const a = d.aksesuar || [];
    const liste = Array.isArray(a) ? a : [a];
    for (const ak of liste) {
      if (ak === 'fiyonk') s += `<g transform="translate(${-40 + bak * 0} -262)"><path d="M0 0 L-30 -18 L-30 18 Z M0 0 L30 -18 L30 18 Z" fill="${d.aksesuar_renk || '#ec407a'}"/><circle r="9" fill="${ton(d.aksesuar_renk || '#ec407a', -0.2)}"/></g>`;
      if (ak === 'sapka') s += `<g transform="translate(0 -262)"><ellipse cx="0" cy="0" rx="78" ry="16" fill="${d.aksesuar_renk || '#5c6bc0'}"/><path d="M-44 0 Q -46 -70 0 -72 Q 46 -70 44 0 Z" fill="${d.aksesuar_renk || '#5c6bc0'}"/><rect x="-44" y="-20" width="88" height="14" fill="#ffd54f"/></g>`;
      if (ak === 'atki') s += `<path d="M-50 -142 Q 0 -120 50 -142 L52 -124 Q 0 -100 -52 -124 Z" fill="${d.aksesuar_renk || '#e53935'}"/><path d="M${bak * 30} -126 L${bak * 40 + Math.sin(t * 3) * 4} -76 L${bak * 58} -80 L${bak * 46} -128 Z" fill="${d.aksesuar_renk || '#e53935'}"/>`;
      if (ak === 'gozluk') s += `<g fill="none" stroke="#37474f" stroke-width="5"><circle cx="${-26 + bak * 8}" cy="-205" r="20"/><circle cx="${26 + bak * 8}" cy="-205" r="20"/><path d="M${-6 + bak * 8} -207 H${6 + bak * 8}"/></g>`;
      if (ak === 'canta') s += `<path d="M-40 -150 L40 -60" stroke="#6d4c41" stroke-width="8"/><rect x="${-bak * 70 - 30}" y="-100" width="60" height="50" rx="10" fill="#ffb74d" stroke="#8d6e63" stroke-width="4"/>`;
    }
    return s;
  }

  // Bir karakteri yerel koordinatta çizer (ayaklar 0,0; yüz +x yönüne bakar)
  function karakterGovde(d, st) {
    const tp = Object.assign({}, TURLER[d.tur] || TURLER.tavsan);
    const renk = d.renk || tp.renk, gobek = d.gobek || (d.renk && !d.gobek && tp.gobek !== tp.renk ? tp.gobek : tp.gobek), ic = tp.ic;
    const bak = st.yon; // 1 sağ, -1 sol
    const t = st.t;
    const fx = bak * 8; // yüz kayması
    const nefes = Math.sin(t * 2.2 + st.faz) * 0.015;
    const yur = st.yuruyor ? st.adim : 0;
    const bob = (st.yuruyor ? -Math.abs(Math.sin(yur)) * 10 : 0) + (st.gul ? -Math.abs(Math.sin(t * 12)) * 6 : 0);
    const titre = st.titre ? Math.sin(t * 40) * 3 : (st.agla ? Math.sin(t * 22) * 1.5 : 0);
    const dans = st.dans ? Math.sin(t * 6) * 8 : 0;
    const kirp = ((t + st.faz * 3) % 3.4) < 0.13;
    const durum = st.ifade || 'normal';
    let s = '';

    if (tp.ozel === 'zurafa') return zurafaGovde(d, tp, st);
    if (tp.ozel === 'flamingo') return flamingoGovde(d, tp, st);
    if (tp.gaga) return kusGovde(d, tp, st, renk, bak, t, bob, nefes, kirp, durum, titre);

    // gölge
    s += `<ellipse cx="0" cy="2" rx="${f1(80 * st.golge)}" ry="${f1(17 * st.golge)}" fill="url(#golgeG)"/>`;
    s += `<g transform="translate(${f1(titre)} 0) rotate(${f1(dans * 0.6)} 0 -40)">`;
    // kuyruk (gövdenin arkasında)
    s += kuyrukCiz(tp, renk, t, bak);
    if (tp.diken) {
      let dk = `<g transform="translate(0 ${f1(bob)})">`;
      for (let i = 0; i < 22; i++) {
        const a = -Math.PI * 0.95 + (i / 21) * Math.PI * 0.9 - Math.PI * 0.05;
        const cx = Math.cos(a) * 92, cy = -170 + Math.sin(a) * 120;
        const ux = Math.cos(a) * 150, uy = -170 + Math.sin(a) * 175;
        dk += `<path d="M${f1(cx - Math.sin(a) * 20)} ${f1(cy + Math.cos(a) * 20)} L${f1(ux)} ${f1(uy)} L${f1(cx + Math.sin(a) * 20)} ${f1(cy - Math.cos(a) * 20)} Z" fill="${i % 2 ? tp.diken : ton(tp.diken, 0.15)}"/>`;
      }
      s += dk + `<ellipse cx="0" cy="-130" rx="100" ry="115" fill="${G(tp.diken)}"/></g>`;
    }
    if (tp.kabuk) {
      s += `<g transform="translate(0 ${f1(bob)})"><ellipse cx="0" cy="-100" rx="82" ry="88" fill="${G(tp.kabuk)}"/><ellipse cx="0" cy="-100" rx="72" ry="78" fill="${ton(tp.kabuk, 0.15)}"/></g>`;
    }
    // bacaklar
    const insan = tp.insan;
    const bacakRenk = insan ? d.pantolon || tp.pantolon : ton(renk, -0.06);
    const ayakRenk = insan ? '#5d4037' : ton(renk, -0.1);
    const sol = st.yuruyor ? Math.max(0, Math.sin(yur)) * 16 : 0;
    const sag = st.yuruyor ? Math.max(0, Math.sin(yur + Math.PI)) * 16 : 0;
    s += `<rect x="-38" y="${f1(-56 - sol)}" width="28" height="52" rx="12" fill="${G(bacakRenk)}"/><ellipse cx="${f1(-24 + bak * 6)}" cy="${f1(-6 - sol)}" rx="24" ry="12" fill="${G(ayakRenk)}"/>`;
    s += `<rect x="10" y="${f1(-56 - sag)}" width="28" height="52" rx="12" fill="${G(bacakRenk)}"/><ellipse cx="${f1(24 + bak * 6)}" cy="${f1(-6 - sag)}" rx="24" ry="12" fill="${G(ayakRenk)}"/>`;
    // üst gövde
    s += `<g transform="translate(0 ${f1(bob)}) scale(1 ${f1((1 + nefes) * 1000) / 1000})" transform-origin="0 -50">`;
    const govdeRenk = insan ? d.kiyafet || tp.kiyafet : renk;
    s += `<ellipse cx="0" cy="-100" rx="54" ry="60" fill="${G(govdeRenk)}"/>`;
    if (!insan) s += `<ellipse cx="${f1(bak * 4)}" cy="-90" rx="34" ry="42" fill="${G(d.gobek || gobek)}"/>`;
    else s += `<path d="M-30 -150 Q 0 -128 30 -150" stroke="${ton(govdeRenk, 0.35)}" stroke-width="8" fill="none"/>`;
    // kollar
    const kolRenk = insan ? govdeRenk : renk;
    const elRenk = insan ? d.renk || tp.renk : ton(renk, -0.05);
    const salSol = st.yuruyor ? Math.sin(yur) * 25 : Math.sin(t * 2 + st.faz) * 3;
    const salSag = st.yuruyor ? -Math.sin(yur) * 25 : -Math.sin(t * 2 + st.faz) * 3;
    let sagKol = 20 + salSag, solKol = -20 + salSol;
    if (st.el_salla) sagKol = -150 + Math.sin(t * 12) * 22;
    if (st.kollar_yukari) { sagKol = -160; solKol = 160; }
    if (st.dans) { sagKol = -120 + Math.sin(t * 6) * 40; solKol = 120 + Math.sin(t * 6 + 1) * 40; }
    if (st.isaret) sagKol = -92 + Math.sin(t * 3) * 3;
    if (st.saril) { sagKol = -72; solKol = -64; }
    if (st.tasi) { sagKol = -38; solKol = -30; }
    if (st.agla) { sagKol = -150; solKol = 150; }
    const kol = (x, aci, taraf) => `<g transform="rotate(${f1(aci)} ${x} -138)"><rect x="${x - 13}" y="-140" width="26" height="70" rx="13" fill="${G(kolRenk)}"/><circle cx="${x}" cy="-72" r="16" fill="${G(elRenk)}"/></g>`;
    // bakış yönündeki kol önde
    const kolSag = kol(bak > 0 ? 50 : -50, bak > 0 ? sagKol : -sagKol);
    const kolSol = kol(bak > 0 ? -50 : 50, bak > 0 ? solKol : -solKol);
    s += kolSol;
    const tasinan = st.tasi && NESNELER[st.tasi.nesne] ? NESNELER[st.tasi.nesne]({ px: bak * 40, py: -62, s: st.tasi.olcek, renk: st.tasi.renk, dolu: st.tasi.dolu }, st.ctx || { t, isik: 0, r: rng(1), zaman: 'gunduz', ap: 'cayir' }) : '';
    s += aksesuar(tp, { aksesuar: (Array.isArray(d.aksesuar) ? d.aksesuar : [d.aksesuar]).filter((a) => a === 'atki' || a === 'canta'), aksesuar_renk: d.aksesuar_renk }, t, bak);
    s += `<ellipse cx="0" cy="-150" rx="56" ry="22" fill="url(#aoG)"/>`;
    // baş
    const basEgim = (st.konus_acik > 0.15 ? 2 : 0) + (durum === 'uzgun' ? 6 * bak : 0) + Math.sin(t * 1.3 + st.faz) * 1.5 + (st.hayir ? Math.sin(t * 10) * 11 : 0);
    const basY = st.evet ? Math.max(0, Math.sin(t * 9)) * 9 : 0;
    s += `<g transform="translate(0 ${f1(basY)}) rotate(${f1(basEgim)} 0 -150)">`;
    s += sarkikKulak(tp, renk, ic, t);
    s += kulaklar(tp, d, renk, ic, bak, t);
    if (insan && (d.sac_tipi || tp.sac_tipi) === 'uzun') s += `<path d="M-74 -220 Q -90 -120 -60 -110 L60 -110 Q 90 -120 74 -220 Z" fill="${d.sac || tp.sac}"/>`;
    s += `<circle cx="0" cy="-205" r="74" fill="${G(renk)}"/>`;
    if (tp.kurbaga_goz) s += `<circle cx="-34" cy="-268" r="30" fill="${G(renk)}"/><circle cx="34" cy="-268" r="30" fill="${G(renk)}"/>`;
    if (tp.diken) s += `<path d="M-74 -205 Q -60 -290 0 -284 Q 60 -290 74 -205 Q 40 -250 0 -248 Q -40 -250 -74 -205 Z" fill="${tp.diken}"/>`;
    if (insan) {
      const sac = d.sac || tp.sac;
      s += `<path d="M-76 -200 Q -80 -290 0 -286 Q 80 -290 76 -200 Q 60 -250 20 -248 Q 30 -232 0 -236 Q -40 -250 -76 -200 Z" fill="${G(sac)}"/>`;
      if ((d.sac_tipi || tp.sac_tipi) === 'atkuyrugu') s += `<path d="M${-bak * 60} -250 Q ${-bak * 140} -230 ${-bak * 110} -150 Q ${-bak * 100} -210 ${-bak * 50} -230 Z" fill="${G(sac)}"/><circle cx="${-bak * 66}" cy="-246" r="10" fill="#ec407a"/>`;
    }
    // yüz
    const gy = tp.kurbaga_goz ? -268 : -212;
    const gx = tp.kurbaga_goz ? 34 : 26;
    s += goz(-gx + fx, gy, durum, bak, tp.buyuk_goz, kirp, d.goz_renk || tp.goz);
    s += goz(gx + fx, gy, durum, bak, tp.buyuk_goz, kirp, d.goz_renk || tp.goz);
    // kaşlar
    if (durum === 'uzgun') s += `<path d="M${-40 + fx} -238 L${-14 + fx} -244 M${14 + fx} -244 L${40 + fx} -238" stroke="#2b1d16" stroke-width="5" stroke-linecap="round"/>`;
    if (durum === 'kizgin') s += `<path d="M${-40 + fx} -246 L${-14 + fx} -236 M${14 + fx} -236 L${40 + fx} -246" stroke="#2b1d16" stroke-width="6" stroke-linecap="round"/>`;
    if (durum === 'saskin' || durum === 'korkmus') s += `<path d="M${-40 + fx} -250 Q ${-27 + fx} -258 ${-14 + fx} -250 M${14 + fx} -250 Q ${27 + fx} -258 ${40 + fx} -250" stroke="#2b1d16" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    // yanaklar
    s += `<ellipse cx="${-46 + fx}" cy="-180" rx="13" ry="8" fill="#ff8a80" opacity="${durum === 'mutlu' ? 0.7 : 0.4}"/><ellipse cx="${46 + fx}" cy="-180" rx="13" ry="8" fill="#ff8a80" opacity="${durum === 'mutlu' ? 0.7 : 0.4}"/>`;
    const ay = tp.kurbaga_goz ? -188 : -172;
    if (tp.agiz_cevresi) s += `<ellipse cx="${fx * 1.2}" cy="-180" rx="32" ry="24" fill="${G(tp.agiz_cevresi)}"/>`;
    if (tp.hortum) {
      const hs = Math.sin(t * 1.8) * 12;
      s += `<path d="M${fx - 14} -190 Q ${fx - 10} -130 ${fx + bak * (20 + hs)} -110" stroke="${renk}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M${fx - 14} -190 Q ${fx - 10} -130 ${fx + bak * (20 + hs)} -110" stroke="${ton(renk, -0.08)}" stroke-width="30" stroke-dasharray="3 14" fill="none"/>`;
    }
    if (!tp.insan && !tp.hortum && !tp.kurbaga_goz) s += `<ellipse cx="${fx * 1.2}" cy="-190" rx="${tp.burun === '#3e2723' ? 11 : 8}" ry="${tp.burun === '#3e2723' ? 8 : 6}" fill="${G(tp.burun)}"/>`;
    if (tp.insan) s += `<path d="M${fx * 1.2 - 4} -192 Q ${fx * 1.2} -184 ${fx * 1.2 + 4} -192" stroke="${tp.burun}" stroke-width="4" fill="none"/>`;
    if (tp.biyik) s += `<path d="M${fx - 18} -186 L${fx - 56} -194 M${fx - 18} -180 L${fx - 56} -178 M${fx + 18} -186 L${fx + 56} -194 M${fx + 18} -180 L${fx + 56} -178" stroke="#8d8d8d" stroke-width="2.5" stroke-linecap="round"/>`;
    if (!tp.hortum) s += agiz(fx * 1.2 + (tp.hortum ? bak * 30 : 0), ay, durum, st.konus_acik, d.tur);
    s += aksesuar(tp, { aksesuar: (Array.isArray(d.aksesuar) ? d.aksesuar : [d.aksesuar]).filter((a) => a === 'fiyonk' || a === 'sapka' || a === 'gozluk'), aksesuar_renk: d.aksesuar_renk }, t, bak);
    if (durum === 'uyuyor' && st.uzan < 0.3) s += uykuZ(t);
    if (durum === 'uzgun' && st.gozyasi) s += `<path d="M${-26 + fx} -195 q -6 14 0 20 q 6 -6 0 -20" fill="#64b5f6"/>`;
    s += `</g>`; // baş
    s += tasinan;
    s += kolSag;
    s += `</g></g>`;
    return s;
  }

  function uykuZ(t) {
    let s = '';
    for (let i = 0; i < 3; i++) {
      const p = ((t * 0.5 + i / 3) % 1);
      s += `<text x="${f1(60 + p * 60)}" y="${f1(-280 - p * 90)}" font-family="'Baloo 2', sans-serif" font-weight="800" font-size="${f1(26 + p * 26)}" fill="#5c6bc0" opacity="${f1((1 - p) * 10) / 10}">Z</text>`;
    }
    return s;
  }

  function kusGovde(d, tp, st, renk, bak, t, bob, nefes, kirp, durum, titre) {
    let s = '';
    const ucus = st.ucuyor;
    const yuk = ucus ? 0 : 0;
    s += `<ellipse cx="0" cy="2" rx="${f1(66 * st.golge)}" ry="${f1(14 * st.golge)}" fill="url(#golgeG)" opacity="${ucus ? 0.5 : 1}"/>`;
    s += `<g transform="translate(${f1(titre)} ${f1(bob + yuk)})">`;
    if (!ucus) s += `<path d="M-18 0 V-50 M18 0 V-50 M-18 0 l-12 0 M-18 0 l10 0 M18 0 l-10 0 M18 0 l12 0" stroke="${tp.burun}" stroke-width="7" stroke-linecap="round"/>`;
    s += kuyrukCiz(tp, renk, t, bak).replace(/-60/g, '-110').replace(/-90/g, '-150').replace(/-50/g, '-100');
    const kanatA = ucus ? Math.sin(t * 16) * 50 : (st.el_salla ? -60 + Math.sin(t * 12) * 25 : Math.sin(t * 2) * 4);
    const kanat = (x, sgn) => `<g transform="rotate(${f1(sgn * -kanatA)} ${x} -150)"><ellipse cx="${x + sgn * 30}" cy="-120" rx="34" ry="62" fill="${G(ton(renk, -0.12))}" transform="rotate(${sgn * -20} ${x + sgn * 30} -120)"/></g>`;
    s += kanat(-70, -1);
    const bodyScale = 1 + nefes;
    s += `<ellipse cx="0" cy="-140" rx="${f1(95 * bodyScale)}" ry="${f1(100 * bodyScale)}" fill="${G(renk)}"/>`;
    s += `<ellipse cx="${bak * 8}" cy="-110" rx="62" ry="62" fill="${G(d.gobek || tp.gobek)}"/>`;
    if (tp.kulak === 'tuy') s += `<path d="M-70 -200 L-68 -268 L-30 -226 Z" fill="${ton(renk, -0.15)}"/><path d="M70 -200 L68 -268 L30 -226 Z" fill="${ton(renk, -0.15)}"/>`;
    s += kanat(70, 1);
    const fx = bak * 12;
    if (tp.buyuk_goz) s += `<circle cx="${-32 + fx}" cy="-178" r="32" fill="#fff3c4"/><circle cx="${32 + fx}" cy="-178" r="32" fill="#fff3c4"/>`;
    s += goz(-30 + fx, -178, durum, bak, tp.buyuk_goz, kirp, d.goz_renk || tp.goz);
    s += goz(30 + fx, -178, durum, bak, tp.buyuk_goz, kirp, d.goz_renk || tp.goz);
    s += `<ellipse cx="${-58 + fx}" cy="-140" rx="12" ry="7" fill="#ff8a80" opacity="0.5"/><ellipse cx="${58 + fx}" cy="-140" rx="12" ry="7" fill="#ff8a80" opacity="0.5"/>`;
    const ac = st.konus_acik > 0.15 ? 8 + st.konus_acik * 10 : (durum === 'saskin' ? 10 : 2);
    s += `<path d="M${fx - 16} -150 L${fx + bak * 26} ${f1(-144)} L${fx + 16} -150 Z" fill="${G(tp.burun)}"/>`;
    s += `<path d="M${fx - 14} ${f1(-148 + ac * 0.2)} L${fx + bak * 18} ${f1(-140 + ac)} L${fx + 14} ${f1(-148 + ac * 0.2)} Z" fill="${ton(tp.burun, -0.15)}"/>`;
    s += aksesuar(tp, { aksesuar: (Array.isArray(d.aksesuar) ? d.aksesuar : [d.aksesuar]).filter((a) => a === 'fiyonk' || a === 'sapka' || a === 'gozluk'), aksesuar_renk: d.aksesuar_renk }, t, bak).replace(/-262/g, '-232').replace(/-205/g, '-178');
    if (durum === 'uyuyor' && !(st.uzan > 0.3)) s += uykuZ(t);
    return s + '</g>';
  }

  // ---------- La & Lu dizisi: zürafa ve flamingo (özel gövdeler) ----------
  // Her ikisi de sağa bakacak biçimde çizilir; yön için tüm gövde scale(bak,1) ile aynalanır.
  function kirpikler(x, y, rx, yan) {
    // yan: -1 sol göz (kirpikler sola), 1 sağ göz
    const ux = x + yan * rx * 0.78, uy = y - rx * 0.62;
    return `<path d="M${f1(ux)} ${f1(uy)} l ${yan * 9} -7 M${f1(ux - yan * rx * 0.3)} ${f1(uy - rx * 0.32)} l ${yan * 6} -10" stroke="#2b1d16" stroke-width="4" stroke-linecap="round"/>`;
  }
  function gozCifti(x1, x2, y, durum, kirp, irisRenk, buyuk, gul) {
    // bu dizide "mutlu" gözler açık ve parlak kalır (büyük, canlı gözler); kahkahada (gul) kapanır
    const gd = durum === 'mutlu' && !gul ? 'normal' : durum;
    let s = goz(x1, y, gd, 1, buyuk, kirp, irisRenk) + goz(x2, y, gd, 1, buyuk, kirp, irisRenk);
    if (!kirp && gd !== 'uyuyor' && gd !== 'mutlu') s += kirpikler(x1, y, buyuk ? 22 : 16, -1) + kirpikler(x2, y, buyuk ? 22 : 16, 1);
    if (gd === 'normal' && durum === 'mutlu') s += `<path d="M${x1 - 20} ${y + 20} Q ${x1} ${y + 12} ${x1 + 20} ${y + 20} M${x2 - 20} ${y + 20} Q ${x2} ${y + 12} ${x2 + 20} ${y + 20}" stroke="#000" stroke-opacity="0.18" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (durum === 'uzgun') s += `<path d="M${x1 - 18} ${y - 30} L${x1 + 10} ${y - 36} M${x2 - 10} ${y - 36} L${x2 + 18} ${y - 30}" stroke="#2b1d16" stroke-width="5" stroke-linecap="round"/>`;
    if (durum === 'kizgin') s += `<path d="M${x1 - 18} ${y - 38} L${x1 + 10} ${y - 28} M${x2 - 10} ${y - 28} L${x2 + 18} ${y - 38}" stroke="#2b1d16" stroke-width="6" stroke-linecap="round"/>`;
    if (durum === 'saskin' || durum === 'korkmus') s += `<path d="M${x1 - 18} ${y - 40} Q ${x1} ${y - 50} ${x1 + 14} ${y - 40} M${x2 - 14} ${y - 40} Q ${x2} ${y - 50} ${x2 + 18} ${y - 40}" stroke="#2b1d16" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return s;
  }
  // kol/kanat açıları (karakterGovde ile aynı mantık: negatif = öne/yukarı)
  function kolAcilari(st, t, yur) {
    let on = st.yuruyor ? -Math.sin(yur) * 22 : -Math.sin(t * 2 + st.faz) * 3 - 6;
    let arka = st.yuruyor ? Math.sin(yur) * 22 : Math.sin(t * 2 + st.faz) * 3 - 4;
    if (st.el_salla) on = -150 + Math.sin(t * 12) * 22;
    if (st.kollar_yukari) { on = -165; arka = -150; }
    if (st.dans) { on = -120 + Math.sin(t * 6) * 40; arka = -110 + Math.sin(t * 6 + 1) * 40; }
    if (st.isaret) on = -88 + Math.sin(t * 3) * 3;
    if (st.saril) { on = -75; arka = -68; }
    if (st.tasi) { on = -42; arka = -36; }
    if (st.agla) { on = -150; arka = -140; }
    return { on, arka };
  }

  function zurafaGovde(d, tp, st) {
    const t = st.t, bak = st.yon;
    const renk = d.renk || tp.renk, acik = d.gobek || tp.gobek, benek = tp.benek, toynak = tp.toynak;
    const yur = st.yuruyor ? st.adim : 0;
    const bob = (st.yuruyor ? -Math.abs(Math.sin(yur)) * 10 : 0) + (st.gul ? -Math.abs(Math.sin(t * 12)) * 6 : 0);
    const titre = st.titre ? Math.sin(t * 40) * 3 : (st.agla ? Math.sin(t * 22) * 1.5 : 0);
    const dans = st.dans ? Math.sin(t * 6) * 7 : 0;
    const nefes = Math.sin(t * 2.2 + st.faz) * 0.012;
    const kirp = ((t + st.faz * 3) % 3.6) < 0.13;
    const durum = st.ifade || 'normal';
    const ak = [].concat(d.aksesuar || []);
    let { on, arka } = kolAcilari(st, t, yur);
    // taşırken kollar_yukari: nesneyi öne-yukarı kaldırır (gökkuşağına gösterme)
    const kaldir = !!(st.tasi && st.kollar_yukari);
    if (kaldir) on = -140 + Math.sin(t * 5) * 4;
    const solA = st.yuruyor ? Math.max(0, Math.sin(yur)) * 18 : 0, sagA = st.yuruyor ? Math.max(0, Math.sin(yur + Math.PI)) * 18 : 0;
    const B = (cx, cy, rx, ry, a = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${benek}" transform="rotate(${a} ${cx} ${cy})"/>`;
    const bacak = (x, kalk, koyu) => `<g transform="translate(0 ${f1(-kalk)})"><path d="M${x - 15} -128 Q ${x - 17} -60 ${x - 14} -14 L${x + 14} -14 Q ${x + 17} -60 ${x + 15} -128 Z" fill="${G(ton(renk, koyu))}"/>${B(x - 2, -80, 7, 9, 10)}<path d="M${x - 17} -18 Q ${x - 19} 0 ${x - 6} 0 L${x + 20} 0 Q ${x + 24} -4 ${x + 17} -18 Z" fill="${G(toynak)}"/></g>`;
    const kol = (x, y, aci, koyu) => `<g transform="rotate(${f1(aci)} ${x} ${y})"><rect x="${x - 12}" y="${y - 6}" width="24" height="84" rx="12" fill="${G(ton(renk, koyu))}"/>${B(x + 1, y + 34, 6, 7)}<path d="M${x - 13} ${y + 68} Q ${x - 14} ${y + 88} ${x} ${y + 90} Q ${x + 14} ${y + 88} ${x + 13} ${y + 68} Z" fill="${G(toynak)}"/></g>`;
    let s = `<ellipse cx="0" cy="2" rx="${f1(84 * st.golge)}" ry="${f1(18 * st.golge)}" fill="url(#golgeG)"/>`;
    s += `<g transform="scale(${bak} 1)"><g transform="translate(${f1(titre)} 0) rotate(${f1(dans * 0.6)} 0 -60)">`;
    // kuyruk
    const tk = st.takip || 0, tky = st.takipY || 0;
    const ks = Math.sin(t * 3.5) * 12 + clamp(tk * 0.06, -40, 40);
    s += `<g transform="rotate(${f1(ks)} -50 -150)"><path d="M-50 -150 Q -86 -130 -92 -84" stroke="${ton(renk, -0.1)}" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="-93" cy="-74" rx="13" ry="20" fill="${G(toynak)}"/></g>`;
    // arka bacak ve sırt çantası
    s += bacak(-26, solA, -0.12);
    s += `<g transform="translate(0 ${f1(bob)})">`;
    if (ak.includes('canta')) {
      const cr = d.canta_renk || '#2f78c4';
      s += `<g transform="rotate(-8 -64 -200)"><rect x="-104" y="-262" width="66" height="92" rx="20" fill="${G(cr)}"/><rect x="-98" y="-214" width="54" height="40" rx="12" fill="${ton(cr, 0.12)}"/><path d="M-100 -238 h58" stroke="${ton(cr, -0.3)}" stroke-width="4"/><path d="M-71 -206 l5 10 11 1 -8 7 3 11 -11 -6 -10 6 3 -11 -8 -7 11 -1 Z" fill="#ffd54f" stroke="#f9a825" stroke-width="2" stroke-linejoin="round"/></g>`;
    }
    s += kol(-22, -236, arka, -0.1);
    // gövde
    s += `<g transform="scale(1 ${f1((1 + nefes) * 1000) / 1000})" transform-origin="0 -90">`;
    s += `<ellipse cx="0" cy="-165" rx="64" ry="84" fill="${G(renk)}"/>`;
    s += `<ellipse cx="18" cy="-150" rx="36" ry="58" fill="${G(acik)}"/>`;
    s += B(-36, -196, 15, 12, -10) + B(-44, -140, 11, 13, 20) + B(-18, -110, 15, 11, 5) + B(-20, -236, 11, 9) + B(-50, -100, 7, 8);
    s += '</g>';
    s += bacak(24, sagA, 0);
    // boyun (hafif öne eğik) + yele
    s += `<path d="M-36 -222 C -30 -300 -18 -360 -8 -412 L46 -404 C 40 -352 38 -292 40 -222 Z" fill="${G(renk, 'dikey')}"/>`;
    s += `<path d="M-36 -222 C -30 -300 -18 -360 -8 -412 L4 -410 C -6 -360 -16 -300 -20 -222 Z" fill="${ton(renk, -0.14)}" opacity="0.5"/>`;
    s += B(6, -262, 14, 11, -8) + B(24, -306, 11, 10) + B(-6, -318, 9, 11) + B(16, -350, 10, 9) + B(30, -384, 7, 7) + B(-2, -380, 7, 8);
    s += `<path d="M-37 -236 C -31 -300 -20 -360 -10 -414" stroke="${tp.yele}" stroke-width="13" fill="none" stroke-linecap="round" stroke-dasharray="1 15"/><path d="M-35 -236 C -29 -300 -18 -360 -8 -414" stroke="${ton(tp.yele, 0.1)}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    // atkı
    if (ak.includes('atki')) {
      const ar = d.aksesuar_renk || '#e53935', sal = Math.sin(t * 3) * 5 - clamp(tk * 0.05, -30, 30);
      s += `<path d="M30 -232 Q 46 -190 ${f1(52 + sal)} -138 L${f1(30 + sal)} -136 Q 26 -186 14 -228 Z" fill="${G(ton(ar, -0.06))}"/><path d="M${f1(30 + sal)} -136 l -2 14 M${f1(38 + sal)} -136 l 0 14 M${f1(46 + sal)} -137 l 2 14" stroke="${ton(ar, -0.1)}" stroke-width="4" stroke-linecap="round"/>`;
      s += `<path d="M-44 -246 Q 6 -220 50 -240 L52 -214 Q 4 -192 -46 -220 Z" fill="${G(ar)}"/><path d="M-44 -233 Q 6 -208 51 -227" stroke="${ton(ar, -0.25)}" stroke-width="3" fill="none" opacity="0.6"/>`;
    }
    // baş
    const basEgim = (durum === 'uzgun' ? 7 : 0) + Math.sin(t * 1.3 + st.faz) * 2 + (st.hayir ? Math.sin(t * 10) * 10 : 0) - clamp(tk * 0.022, -12, 12) + clamp(tky * 0.01, -6, 6);
    const basY = st.evet ? Math.max(0, Math.sin(t * 9)) * 10 : 0;
    s += `<g transform="translate(0 ${f1(basY)}) rotate(${f1(basEgim)} 18 -410) translate(18 -410) scale(1.14) translate(-18 410)">`;
    const ks2 = Math.sin(t * 2.4 + st.faz) * 6 + clamp(tk * 0.035 - tky * 0.03, -28, 28);
    // boynuzcuklar (ossikon)
    s += `<path d="M-4 -488 L-12 -530 M42 -490 L50 -532" stroke="${G(renk)}" stroke-width="16" stroke-linecap="round"/><circle cx="-13" cy="-536" r="15" fill="${G(tp.yele)}"/><circle cx="51" cy="-538" r="15" fill="${G(tp.yele)}"/>`;
    // kulaklar
    s += `<g transform="rotate(${f1(-22 - ks2)} -24 -470)"><ellipse cx="-56" cy="-470" rx="36" ry="15" fill="${G(renk)}"/><ellipse cx="-58" cy="-470" rx="22" ry="7" fill="${tp.ic}"/></g>`;
    s += `<g transform="rotate(${f1(22 + ks2)} 66 -472)"><ellipse cx="98" cy="-472" rx="36" ry="15" fill="${G(renk)}"/><ellipse cx="100" cy="-472" rx="22" ry="7" fill="${tp.ic}"/></g>`;
    s += `<ellipse cx="22" cy="-448" rx="64" ry="58" fill="${G(renk)}"/>`;
    s += B(-22, -470, 10, 8, -20) + B(64, -478, 7, 6) + B(-30, -432, 6, 7);
    s += `<ellipse cx="30" cy="-408" rx="50" ry="34" fill="${G(acik)}"/>`;
    s += `<ellipse cx="14" cy="-420" rx="5" ry="3.5" fill="${ton(toynak, 0.1)}"/><ellipse cx="46" cy="-420" rx="5" ry="3.5" fill="${ton(toynak, 0.1)}"/>`;
    s += gozCifti(0, 50, -458, durum, kirp, d.goz_renk || tp.goz, true, st.gul);
    s += `<ellipse cx="-22" cy="-424" rx="12" ry="7" fill="#ff8a80" opacity="${durum === 'mutlu' ? 0.65 : 0.38}"/><ellipse cx="74" cy="-424" rx="12" ry="7" fill="#ff8a80" opacity="${durum === 'mutlu' ? 0.65 : 0.38}"/>`;
    s += agiz(30, -398, durum, st.konus_acik, 'zurafa');
    if (st.gozyasi && (durum === 'uzgun')) s += `<path d="M0 -440 q -6 14 0 20 q 6 -6 0 -20" fill="#64b5f6"/><path d="M52 -440 q -6 14 0 20 q 6 -6 0 -20" fill="#64b5f6"/>`;
    if (durum === 'uyuyor') s += `<g transform="translate(20 -260)">${uykuZ(t)}</g>`;
    s += '</g>'; // baş
    s += kol(34, -232, on, 0);
    // taşınan nesne öne uzanan kolun ucunda, her şeyin önünde
    if (st.tasi && NESNELER[st.tasi.nesne]) s += NESNELER[st.tasi.nesne]({ px: kaldir ? f1(34 - Math.sin(on * Math.PI / 180) * 90) : 80, py: kaldir ? f1(-232 + Math.cos(on * Math.PI / 180) * 90 + 14) : -160, tasiniyor: true, s: st.tasi.olcek, renk: st.tasi.renk, dolu: st.tasi.dolu }, st.ctx || { t, isik: 0, r: rng(1), zaman: 'gunduz', ap: 'cayir' });
    if (ak.includes('canta')) s += `<path d="M-30 -250 Q -2 -210 6 -150" stroke="${ton(d.canta_renk || '#2f78c4', -0.25)}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    s += '</g></g></g>';
    return s;
  }

  function flamingoGovde(d, tp, st) {
    const t = st.t, bak = st.yon;
    const renk = d.renk || tp.renk, koyu = ton(renk, -0.18), bacakR = tp.bacak;
    const yur = st.yuruyor ? st.adim : 0;
    const bob = (st.yuruyor ? -Math.abs(Math.sin(yur)) * 8 : 0) + (st.gul ? -Math.abs(Math.sin(t * 12)) * 6 : 0);
    const titre = st.titre ? Math.sin(t * 40) * 3 : (st.agla ? Math.sin(t * 22) * 1.5 : 0);
    const dans = st.dans ? Math.sin(t * 6) * 9 : 0;
    const nefes = Math.sin(t * 2.4 + st.faz) * 0.015;
    const kirp = ((t + st.faz * 3) % 3.2) < 0.13;
    const durum = st.ifade || 'normal';
    const ak = [].concat(d.aksesuar || []);
    const { on, arka } = kolAcilari(st, t, yur);
    const kaldir = !!(st.tasi && st.kollar_yukari);
    const tk = st.takip || 0, tky = st.takipY || 0;
    let s = `<ellipse cx="0" cy="2" rx="${f1(60 * st.golge)}" ry="${f1(13 * st.golge)}" fill="url(#golgeG)"/>`;
    s += `<g transform="scale(${bak} 1)"><g transform="translate(${f1(titre)} 0) rotate(${f1(dans * 0.6)} 0 -120)">`;
    // bacaklar: dururken tek ayak (diğeri kıvrık), yürürken ikisi sırayla
    const ayak = (x) => `<path d="M${x - 4} -6 L${x + 26} -4 L${x + 30} 4 L${x - 8} 4 Z" fill="${G(ton(bacakR, -0.08))}" stroke="${ton(bacakR, -0.2)}" stroke-width="3" stroke-linejoin="round"/>`;
    const duzBacak = (xk, x, kalk) => `<g transform="translate(0 ${f1(-kalk)})"><path d="M${xk} -214 L${f1((xk + x) / 2)} -112 L${x} -6" stroke="${bacakR}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${f1((xk + x) / 2)}" cy="-112" r="9" fill="${ton(bacakR, -0.06)}"/>${ayak(x)}</g>`;
    const tekAyak = !st.yuruyor && !st.dans && !(st.yZip > 1) && d.tek_ayak !== false && !st.isaret;
    if (st.yuruyor) {
      const a1 = Math.sin(yur) * 22, a2 = -a1;
      s += duzBacak(-14, -14 + a1, Math.max(0, Math.sin(yur)) * 16);
      s += `<g>${duzBacak(8, 8 + a2, Math.max(0, Math.sin(yur + Math.PI)) * 16)}</g>`;
    } else if (tekAyak) {
      s += `<path d="M-8 -214 L26 -142 L-14 -160" stroke="${ton(bacakR, -0.08)}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="26" cy="-142" r="9" fill="${ton(bacakR, -0.12)}"/><path d="M-14 -160 l -18 -6 l 4 12 Z" fill="${ton(bacakR, -0.12)}"/>`;
      s += duzBacak(4, 4, 0);
    } else {
      s += duzBacak(-16, -20, 0) + duzBacak(10, 14, 0);
    }
    s += `<g transform="translate(0 ${f1(bob)})">`;
    // kuyruk tüyleri
    s += `<g transform="rotate(${f1(Math.sin(t * 3) * 5 + clamp(tk * 0.05, -35, 35))} -70 -262)"><ellipse cx="-104" cy="-272" rx="34" ry="11" fill="${G(koyu)}" transform="rotate(-18 -104 -272)"/><ellipse cx="-100" cy="-256" rx="30" ry="10" fill="${G(ton(renk, -0.1))}" transform="rotate(-4 -100 -256)"/><ellipse cx="-96" cy="-242" rx="24" ry="9" fill="${G(koyu)}" transform="rotate(10 -96 -242)"/></g>`;
    // arka kanat
    const kanat = (aci, koyuluk, opak) => {
      let g = `<g transform="rotate(${f1(aci)} -4 -284)" opacity="${opak}"><path d="M20 -292 C -20 -312 -86 -300 -112 -262 C -84 -240 -20 -236 18 -256 Z" fill="${G(ton(renk, koyuluk))}"/>`;
      for (let i = 0; i < 4; i++) g += `<ellipse cx="${-92 + i * 18}" cy="${-252 + i * 2}" rx="20" ry="8" fill="${ton(renk, koyuluk - 0.1)}" transform="rotate(${-10 + i * 6} ${-92 + i * 18} ${-252 + i * 2})"/>`;
      return g + `<path d="M10 -284 C -24 -296 -64 -290 -88 -272" stroke="${ton(renk, 0.25)}" stroke-width="5" fill="none" opacity="0.6" stroke-linecap="round"/></g>`;
    };
    s += kanat(kaldir ? 100 + Math.sin(t * 5 + 1) * 6 : -arka * 0.68, -0.12, 0.95);
    // gövde
    s += `<g transform="rotate(-8 -6 -256) scale(${f1((1 + nefes) * 1000) / 1000})" transform-origin="-6 -256"><ellipse cx="-6" cy="-256" rx="80" ry="58" fill="${G(renk)}"/><ellipse cx="14" cy="-238" rx="44" ry="30" fill="${ton(renk, 0.18)}" opacity="0.7"/></g>`;
    // boyun (S)
    const bs = Math.sin(t * 1.6 + st.faz) * 4 + (st.evet ? Math.max(0, Math.sin(t * 9)) * 10 : 0);
    const hx = 32 + (st.hayir ? Math.sin(t * 10) * 8 : 0) - clamp(tk * 0.045, -26, 26) + (kaldir ? 10 : 0), hy = -458 + bs - (kaldir ? 34 : 0) + (durum === 'uzgun' ? 14 : 0) + clamp(tky * 0.02, -16, 16);
    const boyun = `M52 -282 C 104 -322 6 -366 ${f1(hx - 6)} ${f1(hy + 34)}`;
     s += `<path d="${boyun}" stroke="${ton(renk, -0.08)}" stroke-width="34" fill="none" stroke-linecap="round"/><path d="${boyun}" stroke="${ton(renk, 0.1)}" stroke-width="16" fill="none" stroke-linecap="round" transform="translate(4 -2)"/>`;
    // baş
    const egim = (durum === 'uzgun' ? 10 : 0) + Math.sin(t * 1.2 + st.faz) * 2 - clamp(tk * 0.03, -14, 14);
    s += `<g transform="rotate(${f1(egim)} ${f1(hx)} ${f1(hy)})">`;
    s += `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="54" fill="${G(renk)}"/>`;
    // gaga (açık uç siyah, kıvrık)
    const ac = st.konus_acik > 0.15 ? st.konus_acik * 10 : (durum === 'saskin' ? 8 : 0);
    s += `<g transform="translate(${f1(hx)} ${f1(hy)})">`;
    s += `<path d="M22 ${f1(16 + ac * 0.3)} Q 56 ${f1(22 + ac)} 66 ${f1(52 + ac)} Q 52 ${f1(36 + ac)} 18 ${f1(30 + ac * 0.3)} Z" fill="${G('#f6dccb')}"/><path d="M60 ${f1(40 + ac)} Q 68 ${f1(46 + ac)} 66 ${f1(56 + ac)} Q 58 ${f1(46 + ac)} 54 ${f1(42 + ac)} Z" fill="#2b2523"/>`;
    s += `<path d="M18 -8 Q 70 -10 80 28 Q 82 46 72 60 Q 66 34 44 22 Q 30 16 16 20 Z" fill="${G('#fbe6d8')}"/><path d="M68 10 Q 82 26 80 44 Q 78 56 72 60 Q 70 40 60 28 Z" fill="#2b2523"/><path d="M22 0 Q 50 -2 62 12" stroke="#fff" stroke-width="4" fill="none" opacity="0.6" stroke-linecap="round"/>`;
    if (durum === 'mutlu' || st.gul) s += `<path d="M14 22 Q 20 30 28 26" stroke="#7a2e22" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += '</g>';
    s += gozCifti(f1(hx - 22), f1(hx + 18), f1(hy - 10), durum, kirp, d.goz_renk || tp.goz, true, st.gul);
    s += `<ellipse cx="${f1(hx - 34)}" cy="${f1(hy + 20)}" rx="10" ry="6" fill="#ff4f7b" opacity="${durum === 'mutlu' ? 0.55 : 0.3}"/>`;
    if (st.gozyasi && durum === 'uzgun') s += `<path d="M${f1(hx - 20)} ${f1(hy + 10)} q -6 14 0 20 q 6 -6 0 -20" fill="#64b5f6"/>`;
    // hasır şapka + çiçek
    if (ak.includes('sapka')) {
      const bant = d.aksesuar_renk || '#7e57c2';
      s += `<g transform="rotate(-12 ${f1(hx)} ${f1(hy - 40)})"><ellipse cx="${f1(hx)}" cy="${f1(hy - 38)}" rx="76" ry="17" fill="${G('#e9c477')}"/><path d="M${f1(hx - 40)} ${f1(hy - 40)} Q ${f1(hx - 40)} ${f1(hy - 92)} ${f1(hx)} ${f1(hy - 94)} Q ${f1(hx + 40)} ${f1(hy - 92)} ${f1(hx + 40)} ${f1(hy - 40)} Z" fill="${G('#efcd86')}"/><path d="M${f1(hx - 41)} ${f1(hy - 56)} Q ${f1(hx)} ${f1(hy - 48)} ${f1(hx + 41)} ${f1(hy - 56)} L${f1(hx + 40)} ${f1(hy - 42)} Q ${f1(hx)} ${f1(hy - 34)} ${f1(hx - 40)} ${f1(hy - 42)} Z" fill="${bant}"/>`;
      for (let i = 0; i < 7; i++) s += `<path d="M${f1(hx - 66 + i * 22)} ${f1(hy - 34)} l 8 -5" stroke="#c9a157" stroke-width="3" stroke-linecap="round"/>`;
      const cx = hx + 28, cy = hy - 56;
      for (let i = 0; i < 5; i++) s += `<ellipse cx="${f1(cx)}" cy="${f1(cy - 11)}" rx="8" ry="12" fill="${ton(bant, 0.25)}" transform="rotate(${i * 72} ${f1(cx)} ${f1(cy)})"/>`;
      s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="7" fill="#ffd54f"/><ellipse cx="${f1(cx + 18)}" cy="${f1(cy + 12)}" rx="12" ry="5" fill="#66bb6a" transform="rotate(30 ${f1(cx + 18)} ${f1(cy + 12)})"/></g>`;
    }
    if (durum === 'uyuyor') s += `<g transform="translate(${f1(hx)} ${f1(hy + 220)})">${uykuZ(t)}</g>`;
    s += '</g>'; // baş
    // taşırken kollar_yukari: nesneyi gagasıyla havaya kaldırır, kanatlarını açar
    if (st.tasi && NESNELER[st.tasi.nesne]) s += NESNELER[st.tasi.nesne]({ px: kaldir ? f1(hx + 74) : 80, py: kaldir ? f1(hy + 96) : -250, tasiniyor: true, s: st.tasi.olcek, renk: st.tasi.renk, dolu: st.tasi.dolu }, st.ctx || { t, isik: 0, r: rng(1), zaman: 'gunduz', ap: 'cayir' });
    // ön kanat (el sallama, işaret, kollar yukarı burada)
    const kanatA = st.ucuyor ? 70 + Math.sin(t * 14) * 50 : (kaldir ? 112 + Math.sin(t * 5) * 6 : -on * 0.68);
    s += kanat(kanatA, 0, 1);
    s += '</g></g></g>';
    return s;
  }

  // ---------- hareket çözümleme ----------
  const HAREKETLER = ['dus', 'uzan', 'kalk', 'yuru', 'kos', 'zipla', 'el_salla', 'ifade', 'konus', 'don', 'dans', 'titre', 'uc', 'kollar_yukari', 'gozyasi', 'kaybol', 'gorun', 'balon', 'tasi', 'isaret_et', 'saril', 'evet', 'hayir', 'gul', 'agla'];

  function oyuncuDurumu(o, karakterler, p, t, dur, sahneNo) {
    const kar = karakterler[o.karakter] || { tur: 'tavsan' };
    const tp = TURLER[kar.tur] || TURLER.tavsan;
    let x = o.x != null ? o.x : 0.5;
    let yon = o.yon === 'sol' ? -1 : 1;
    let ifade = o.ifade || 'normal';
    let konus = !!o.konusuyor;
    let yuruyor = false, adimHiz = 0, yZip = 0, el = false, dans = false, titre = false, ucuyor = !!o.ucuyor, kollar = false, gozyasi = false, gorunurluk = 1;
    let yukseklik = o.yukseklik || 0;
    let balon = null, tasi = o.tasiyor ? { nesne: o.tasiyor.nesne || o.tasiyor, olcek: o.tasiyor.olcek || 0.7, renk: o.tasiyor.renk, dolu: o.tasiyor.dolu } : null;
    let uzan = o.uzanmis ? 1 : 0;
    let isaret = false, saril = false, evet = false, hayir = false, gul = false, agla = false, zipFaz = null;
    // klasik animasyon ilkeleri: ez (+ büzülme / - esneme), egim (öne eğilme, derece), dusYildiz (sersemleme yıldızları)
    let ez = 0, egim = 0, dusYildiz = false;
    const hs = (o.hareketler || []).slice().sort((a, b) => (a.bas || 0) - (b.bas || 0));
    for (const h of hs) {
      const bas = h.bas != null ? h.bas : 0, bit = h.bit != null ? h.bit : 1;
      const aktif = p >= bas && p <= bit;
      const ilerleme = clamp((p - bas) / Math.max(1e-6, bit - bas), 0, 1);
      switch (h.tip) {
        case 'yuru': case 'kos': case 'uc': {
          if (p < bas) break;
          const x0 = x, x1 = h.x != null ? h.x : x;
          x = lerp(x0, x1, ease(ilerleme));
          if (h.y != null) yukseklik = lerp(yukseklik, h.y, ease(ilerleme));
          if (KLASIK && h.tip !== 'uc' && Math.abs(x1 - x0) > 0.001) {
            const tS = (p - bas) * dur, tBit = (p - bit) * dur, kos = h.tip === 'kos';
            if (aktif) egim += tS < 0.3 ? -8 * Math.sin((tS / 0.3) * Math.PI) : (kos ? 10 : 3) * clamp((tS - 0.3) / 0.3, 0, 1) * clamp((bit - p) * dur / 0.25, 0, 1);
            else if (tBit < 0.9) { egim += (kos ? 12 : 6) * Math.exp(-5 * tBit) * Math.sin(13 * tBit); ez = Math.max(ez, (kos ? 0.1 : 0.05) * Math.exp(-7 * tBit) * Math.sin(Math.PI * clamp(tBit / 0.25, 0, 1))); }
          }
          if (aktif && Math.abs(x1 - x0) > 0.001) {
            yon = x1 > x0 ? 1 : -1; yuruyor = h.tip !== 'uc'; adimHiz = h.tip === 'kos' ? 16 : 9;
            if (h.tip === 'uc') ucuyor = true;
          } else if (p > bit && Math.abs(x1 - x0) > 0.001) yon = x1 > x0 ? 1 : -1;
          if (h.tip === 'uc' && aktif) ucuyor = true;
          break;
        }
        case 'zipla': if (aktif) {
          const n = h.kez || 1; const q = (ilerleme * n) % 1, H = h.yukseklik || 110;
          if (!KLASIK) { yZip = Math.sin(q * Math.PI) * H; zipFaz = q; break; }
          // hazırlık (çömelme) -> yay çizen uçuş (esneme) -> iniş (büzülme)
          if (q < 0.2) ez = Math.max(ez, 0.2 * Math.sin((q / 0.2) * Math.PI / 2));
          else if (q < 0.86) { const a = (q - 0.2) / 0.66; yZip = Math.sin(a * Math.PI) * H; ez = -0.16 * Math.pow(Math.abs(Math.cos(a * Math.PI)), 1.5); }
          else ez = Math.max(ez, 0.2 * Math.sin(((q - 0.86) / 0.14) * Math.PI));
        } break;
        case 'el_salla': if (aktif) el = true; break;
        case 'dans': if (aktif) dans = true; break;
        case 'titre': if (aktif) titre = true; break;
        case 'kollar_yukari': if (aktif) kollar = true; break;
        case 'gozyasi': if (aktif) gozyasi = true; break;
        case 'ifade': if (p >= bas) {
          ifade = h.ifade || 'normal';
          // şaşırma "take"i: küçük çömelme, sonra yukarı fırlayan esneme ve titreşerek oturma
          const tS = (p - bas) * dur;
          if (KLASIK && (ifade === 'saskin' || ifade === 'korkmus') && tS < 0.9) {
            if (tS < 0.1) ez = Math.max(ez, 0.12 * tS / 0.1);
            else { const u = tS - 0.1; ez = -0.22 * Math.exp(-6 * u) * Math.cos(15 * u); yZip += 34 * Math.exp(-9 * u) * Math.sin(Math.PI * clamp(u / 0.2, 0, 1)); }
          }
        } break;
        case 'dus': if (p >= bas && p <= bit + 0.5 / Math.max(1, dur)) {
          // şakşak düşme (pratfall): sendeleme -> sırtüstü düşüş + büzülme -> sersemleme yıldızları -> kalkış
          const D = (bit - bas) * dur, tS = (p - bas) * dur;
          if (tS < 0.3) { egim += 14 * Math.sin(tS * 30) * (tS / 0.3); ez = -0.08; ifade = 'saskin'; }
          else if (tS < 0.6) { uzan = Math.max(uzan, ease((tS - 0.3) / 0.3)); ifade = 'saskin'; }
          else if (tS < D - 0.6) { uzan = 1; ez = Math.max(ez, 0.25 * Math.exp(-8 * (tS - 0.6)) * Math.abs(Math.cos(18 * (tS - 0.6)))); dusYildiz = true; ifade = 'saskin'; }
          else if (tS < D) { uzan = Math.max(uzan, 1 - ease((tS - (D - 0.6)) / 0.6)); ez = -0.1 * Math.sin(Math.PI * (tS - (D - 0.6)) / 0.6); ifade = 'mutlu'; }
        } break;
        case 'konus': if (aktif) konus = true; else if (p > bit && h.bit != null) konus = false; break;
        case 'don': if (p >= bas) yon = h.yon === 'sol' ? -1 : 1; break;
        case 'kaybol': if (p >= bas) gorunurluk = Math.min(gorunurluk, 1 - ilerleme); break;
        case 'gorun': gorunurluk = p < bas ? 0 : Math.min(gorunurluk, ilerleme); break;
        case 'balon': if (aktif) balon = { icerik: h.icerik || 'kalp', tur: h.tur || 'dusunce', ilerleme, sure: (bit - bas) * dur, renk: h.renk }; break;
        case 'tasi': if (p >= bas && p <= (h.bit != null ? h.bit : 1)) tasi = { nesne: h.nesne || 'elma', olcek: h.olcek || 0.7, renk: h.renk, dolu: h.dolu }; else if (p > bit && h.bit != null && tasi && tasi.nesne === h.nesne) tasi = null; break;
        case 'isaret_et': if (aktif) isaret = true; break;
        case 'saril': if (aktif) saril = true; break;
        case 'evet': if (aktif) evet = true; break;
        case 'hayir': if (aktif) hayir = true; break;
        case 'gul': if (aktif) { gul = true; ifade = 'mutlu'; } break;
        case 'agla': if (aktif) { agla = true; ifade = 'uzgun'; gozyasi = true; } break;
        case 'uzan': if (p >= bas) uzan = Math.max(uzan, h.bit != null ? ease(ilerleme) : clamp((p - bas) * dur / 0.8, 0, 1)); break;
        case 'kalk': if (p >= bas) uzan = Math.min(uzan, 1 - (h.bit != null ? ease(ilerleme) : clamp((p - bas) * dur / 0.8, 0, 1))); break;
      }
    }
    if (ucuyor && !yukseklik) yukseklik = 0.25;
    const faz = (hash(o.karakter) % 1000) / 160;
    let konus_acik = 0;
    if (gul) konus = true;
    if (konus && ifade !== 'uyuyor') {
      const v = Math.sin(t * 13 + faz) * 0.5 + Math.sin(t * 7.3 + faz * 2) * 0.5;
      konus_acik = clamp(v * 0.8 + 0.25, 0, 1);
    }
    return { kar, tp, x, yon, ifade, konus_acik, yuruyor, adim: t * adimHiz + faz, yZip, el_salla: el, dans, titre, ucuyor, kollar_yukari: kollar, gozyasi, gorunurluk, yukseklik, faz, t, uzan, balon, tasi, isaret, saril, evet, hayir, gul, agla, zipFaz, ez, egim, dusYildiz };
  }

  function karakterCiz(o, karakterler, p, t, dur, isik, ctx) {
    const st = oyuncuDurumu(o, karakterler, p, t, dur);
    if (st.gorunurluk <= 0.001) return '';
    st.takip = 0; st.takipY = 0;
    if (KLASIK && dur > 0) {
      // devam eden hareket (follow through): geçmiş hızlardan sönümlü yay tepkisi (kuyruk, kulak, boyun, atkı, şapka)
      const dt = 0.06, N = 12, xs = [], ys = [];
      for (let i = 0; i <= N; i++) {
        const tt2 = t - i * dt, pp = clamp(tt2 / dur, 0, 1);
        const sd = i === 0 ? st : oyuncuDurumu(o, karakterler, pp, tt2, dur);
        xs.push(sd.x * W); ys.push(sd.yZip + sd.yukseklik * 600);
      }
      const v = [], vy = [];
      for (let i = 0; i < N; i++) { v.push((xs[i] - xs[i + 1]) / dt); vy.push((ys[i] - ys[i + 1]) / dt); }
      let tk = v[0], tky = vy[0];
      for (let i = 0; i < N - 1; i++) { const w = Math.exp(-(i * dt) / 0.3) * Math.cos(11 * i * dt); tk -= (v[i] - v[i + 1]) * w; tky -= (vy[i] - vy[i + 1]) * w; }
      st.takip = clamp(tk * st.yon, -900, 900); st.takipY = clamp(tky, -900, 900);
    }
    st.uzan = st.uzan || 0;
    const derinlik = clamp(o.derinlik || 0, 0, 1);
    const tabanY = ZEMIN - derinlik * 130;
    const olcek = (st.kar.olcek || 1) * st.tp.olcek * (1 - derinlik * 0.35) * (o.olcek || 1) * 1.15;
    const px = st.x * W;
    const yukari = st.yZip + st.yukseklik * 600 + (st.ucuyor ? Math.sin(t * 3) * 12 : 0);
    st.golge = clamp(1 - yukari / 400, 0.3, 1) * (1 - st.uzan * 0.98);
    // gölge yerde kalsın, gövde yukarı çıksın
    st.ctx = ctx;
    const govde = karakterGovde(st.kar, st);
    const filtre = isik < -0.2 ? ` filter="url(#gecef)"` : '';
    const kurk = KLASIK ? ` filter="url(#murekkep)"` : (st.tp.insan || st.kar.kurk === false ? '' : ` filter="url(#kurk)"`);
    // klasik çizgi film: zıplamada esneme-büzülme (squash & stretch), hacim korunur
    let ss = '';
    if (KLASIK) {
      const sy = clamp(1 - st.ez, 0.72, 1.3);
      if (Math.abs(st.egim) > 0.05) ss += ` rotate(${f1(st.yon * st.egim)})`;
      if (Math.abs(sy - 1) > 0.002) ss += ` scale(${f1(1000 / Math.sqrt(sy)) / 1000} ${f1(sy * 1000) / 1000})`;
    }
    let out = `<g opacity="${f1(st.gorunurluk * 100) / 100}" transform="translate(${f1(px)} ${f1(tabanY)}) scale(${f1(olcek * 1000) / 1000})"${filtre}>
      <g transform="translate(0 ${f1(-yukari / olcek)})${ss}"><g transform="translate(${f1(-st.yon * st.uzan * 40)} ${f1(st.uzan * -46)}) rotate(${f1(-st.yon * st.uzan * 82)} 0 -60)"><g${kurk}>${govde}</g></g></g></g>`;
    if (st.dusYildiz) {
      // sersemleme: başın üstünde dönen yıldızlar
      const hx = px - st.yon * (st.tp.bas_ust || 300) * 0.72 * olcek, hy = tabanY - 90 * olcek;
      for (let i = 0; i < 4; i++) {
        const a = t * 5 + i * Math.PI / 2;
        out += `<g transform="translate(${f1(hx + Math.cos(a) * 70 * olcek)} ${f1(hy + Math.sin(a) * 22 * olcek)}) scale(${f1(0.45 * olcek * (0.8 + 0.2 * Math.sin(a)) * 100) / 100})">${SEMBOLLER.yildiz()}</g>`;
      }
    }
    if (st.uzan > 0.01) {
      // yatarken yere düşen gölge ve dik duran uyku Z'leri
      out = `<ellipse cx="${f1(px - st.yon * 120 * olcek * st.uzan)}" cy="${f1(tabanY + 2)}" rx="${f1(170 * olcek * st.uzan)}" ry="${f1(20 * olcek)}" fill="url(#golgeG)" opacity="${f1(st.uzan * 100) / 100}"/>` + out;
      if (st.ifade === 'uyuyor' && st.uzan >= 0.3) out += `<g transform="translate(${f1(px - st.yon * 240 * olcek - 40 * olcek)} ${f1(tabanY + 70 * olcek)}) scale(${f1(olcek * 100) / 100})">${uykuZ(t)}</g>`;
    }
    if (st.balon && st.gorunurluk > 0.5) {
      const basUst = st.tp.bas_ust || (st.tp.gaga ? 250 : (st.tp.kulak === 'uzun' ? 390 : 310));
      const bx = lerp(px + st.yon * 60 * olcek, px - st.yon * 200 * olcek, st.uzan), by = lerp(tabanY - basUst * olcek - yukari - 40, tabanY - 230 * olcek, st.uzan);
      out += balonCiz(st.balon, bx, by, st.yon, t, ctx);
    }
    return out;
  }

  // ---------- düşünce / duygu balonları (yazısız anlatım) ----------
  const SEMBOLLER = {
    kalp: () => `<path d="M0 26 C -40 0 -34 -30 -14 -30 C -4 -30 0 -22 0 -16 C 0 -22 4 -30 14 -30 C 34 -30 40 0 0 26 Z" fill="url(#kalpG)"/><ellipse cx="-14" cy="-16" rx="7" ry="5" fill="#fff" opacity="0.6"/>`,
    unlem: () => `<rect x="-8" y="-34" width="16" height="44" rx="8" fill="#e53935"/><circle cy="26" r="9" fill="#e53935"/>`,
    soru: () => `<path d="M-18 -18 Q -18 -38 0 -38 Q 20 -38 20 -20 Q 20 -6 4 2 L4 12" stroke="#1e88e5" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="4" cy="30" r="8" fill="#1e88e5"/>`,
    ampul: (t) => `<circle cy="-8" r="${f1(40 + Math.sin(t * 6) * 3)}" fill="#fff59d" opacity="0.5"/><path d="M-22 -6 A 24 24 0 1 1 22 -6 Q 14 6 12 16 L -12 16 Q -14 6 -22 -6 Z" fill="url(#logoG)"/><rect x="-11" y="18" width="22" height="14" rx="4" fill="#90a4ae"/><path d="M-6 -2 Q 0 -14 6 -2" stroke="#fff" stroke-width="3" fill="none"/>`,
    nota: () => `<path d="M-6 -34 L18 -40 L18 10" stroke="#5e35b1" stroke-width="7" fill="none"/><ellipse cx="8" cy="12" rx="12" ry="9" fill="#5e35b1"/><path d="M-6 -34 L-6 18" stroke="#5e35b1" stroke-width="7"/><ellipse cx="-16" cy="20" rx="12" ry="9" fill="#5e35b1"/>`,
    yildiz: () => `<path d="M0 -36 L10 -12 L36 -11 L16 5 L23 31 L0 16 L-23 31 L-16 5 L-36 -11 L-10 -12 Z" fill="url(#logoG)" stroke="#ff9f00" stroke-width="3" stroke-linejoin="round"/>`,
    uzgun: () => `<g><ellipse cx="0" cy="-10" rx="32" ry="18" fill="#90a4ae"/><circle cx="-16" cy="-18" r="14" fill="#90a4ae"/><circle cx="12" cy="-22" r="16" fill="#90a4ae"/><path d="M-14 14 l-4 12 M0 14 l-4 12 M14 14 l-4 12" stroke="#42a5f5" stroke-width="5" stroke-linecap="round"/></g>`,
    gunes: () => `<circle r="20" fill="url(#logoG)"/><g stroke="#ffb300" stroke-width="5" stroke-linecap="round"><path d="M0 -30 V-40 M0 30 V40 M-30 0 H-40 M30 0 H40 M21 21 L28 28 M-21 21 L-28 28 M21 -21 L28 -28 M-21 -21 L-28 -28"/></g>`,
    uyku: () => `<path d="M-20 -24 H8 L-20 4 H8" stroke="#5c6bc0" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M8 4 H26 L8 24 H26" stroke="#5c6bc0" stroke-width="5" fill="none" stroke-linejoin="round"/>`,
  };
  // büyük nesneler balona sığacak kadar küçülür; eğitici şekiller balonda iri ve net görünür
  const BALON_NESNE = { ev: { s: 0.25, py: 42 }, gol: { s: 0.28, py: 10 }, gokkusagi: { s: 0.15, py: 28 }, daire: { s: 0.95, py: 42 }, kare: { s: 0.95, py: 42 }, ucgen: { s: 0.9, py: 40 } };
  function balonCiz(b, x, y, yon, t, ctx) {
    const q = b.sure > 0 ? clamp((b.ilerleme * b.sure) / 0.25, 0, 1) : 1;
    const qq = clamp((1 - b.ilerleme) * b.sure / 0.2, 0, 1);
    const pop = q < 1 ? 1.15 * Math.sin(q * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) : 1;
    const sc = Math.min(pop, qq < 1 ? qq : 1);
    if (sc <= 0.01) return '';
    const sal = Math.sin(t * 2.5) * 4;
    let s = `<g transform="translate(${f1(x)} ${f1(y + sal)}) scale(${f1(sc * 100) / 100})">`;
    if (b.tur === 'dusunce') {
      s += `<circle cx="${-yon * 46}" cy="64" r="9" fill="#fff" opacity="0.95"/><circle cx="${-yon * 30}" cy="44" r="14" fill="#fff" opacity="0.95"/>`;
      s += `<g fill="#fff" stroke="#cfd8dc" stroke-width="3"><circle cx="-44" cy="-4" r="38"/><circle cx="44" cy="-4" r="38"/><circle cx="0" cy="-34" r="44"/><circle cx="0" cy="20" r="40"/></g><ellipse cx="0" cy="-6" rx="70" ry="48" fill="#fff"/>`;
    } else {
      s += `<path d="M${-yon * 20} 52 L${-yon * 50} 90 L${-yon * 52} 48 Z" fill="#fff" stroke="#cfd8dc" stroke-width="3"/><rect x="-78" y="-62" width="156" height="116" rx="50" fill="#fff" stroke="#cfd8dc" stroke-width="3"/>`;
    }
    const ic = b.icerik;
    if (SEMBOLLER[ic]) s += `<g transform="scale(1.25)">${SEMBOLLER[ic](t)}</g>`;
    else if (NESNELER[ic]) { const bo = BALON_NESNE[ic] || { s: 0.55, py: 30 }; s += NESNELER[ic]({ px: 0, py: bo.py, s: bo.s }, Object.assign({}, ctx, { isik: 0 })); }
    // "renk": balonun köşesinde o renkte küçük boya damlası (aranan rengin ipucu)
    if (b.renk) s += `<g transform="translate(58 30) rotate(${f1(Math.sin(t * 3) * 8)})">${NESNELER.boya_damlasi({ px: 0, py: 20, s: 0.42, renk: b.renk, yuzer: false }, Object.assign({}, ctx, { isik: 0, p: 1 }))}</g>`;
    return s + '</g>';
  }

  // ---------- hava durumu ----------
  function hava(tip, t, r) {
    let s = '';
    if (tip === 'yagmur') {
      s += `<rect width="${W}" height="${H}" fill="#546e7a" opacity="0.18"/>`;
      for (let i = 0; i < 140; i++) {
        const x = (r() * W + t * 120) % W, y = (r() * H + t * (900 + r() * 300)) % (H + 60) - 60;
        s += `<path d="M${f1(x)} ${f1(y)} l -8 36" stroke="#cfe8ff" stroke-width="3" opacity="0.6" stroke-linecap="round"/>`;
      }
    } else if (tip === 'kar') {
      for (let i = 0; i < 120; i++) {
        const sp = 40 + r() * 70, x = (r() * W + Math.sin(t + i) * 30) % W, y = (r() * H + t * sp) % (H + 20) - 20;
        s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(3 + r() * 5)}" fill="#fff" opacity="0.9"/>`;
      }
    } else if (tip === 'yaprak') {
      for (let i = 0; i < 26; i++) {
        const x = (r() * W + t * 60) % W, y = (r() * H + t * (50 + r() * 40)) % (H + 20) - 20, a = t * 90 + i * 40;
        s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="12" ry="6" fill="${['#ff9800', '#e65100', '#ffc107'][i % 3]}" transform="rotate(${f1(a % 360)} ${f1(x)} ${f1(y)})"/>`;
      }
    }
    return s;
  }

  function atesBocekleri(t, r) {
    let s = '';
    for (let i = 0; i < 24; i++) {
      const bx = r() * W, by = 450 + r() * 450, ph = r() * 6;
      const x = bx + Math.sin(t * 0.5 + ph) * 40, y = by + Math.cos(t * 0.7 + ph) * 25;
      const op = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.5 + ph));
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="18" fill="url(#atesbocegi)" opacity="${f1(op * 10) / 10}"/>`;
    }
    return s;
  }

  // ---------- sahne ----------
  function nesneHazirla(n, ap) {
    const derinlik = clamp(n.derinlik != null ? n.derinlik : 0.4, 0, 1);
    return {
      tur: n.tur, renk: n.renk, dolu: n.dolu, dolu_an: n.dolu_an, parla: n.parla, solgun: n.solgun, renkli: n.renkli, renk_an: n.renk_an, acik_an: n.acik_an, acik: n.acik, yuzer: n.yuzer, yuz: n.yuz,
      px: (n.x != null ? n.x : 0.5) * W,
      py: (ap === 'ev_ici' ? ZEMIN - 20 : ZEMIN) - derinlik * 140 + (n.y || 0) * -600,
      s: (n.olcek || 1) * (1 - derinlik * 0.4),
      on: n.katman === 'on',
      derinlik,
      gorun: typeof n.gorun === 'number' ? n.gorun : null,
      kaybol: typeof n.kaybol === 'number' ? n.kaybol : null,
      bulanik: !!n.bulanik,
      kon: typeof n.kon === 'number' ? n.kon : null,
      git: Array.isArray(n.git) && n.git.length ? n.git : null,
      ytaban: (ap === 'ev_ici' ? ZEMIN - 20 : ZEMIN) - derinlik * 140,
      y0: n.y || 0,
    };
  }

  function sahneCiz(senaryo, sahne, sahneNo, t, dur, opts = {}) {
    const p = opts.p != null ? opts.p : (dur > 0 ? clamp(t / dur, 0, 1) : 0);
    const ap = sahne.arkaplan || 'cayir';
    const zaman = sahne.zaman || 'gunduz';
    const isik = (ZAMANLAR[zaman] || ZAMANLAR.gunduz).isik;
    const tohum = hash((senaryo.baslik || '') + '|' + (sahne.tohum != null ? sahne.tohum : sahneNo) + '|' + ap);
    const r = rng(tohum);
    DEFS = new Map();
    KLASIK = senaryo.stil === 'klasik';
    const gorsel = !!(sahne.arkaplan_gorsel && !opts.gorsel_yok);
    let s = '';
    if (!gorsel) s += gokyuzu(zaman, t, rng(tohum + 1), ap === 'ev_ici');
    else s += gokyuzu(zaman, t, rng(tohum + 1), true).replace(/<rect width="1920" height="1080" fill="url\(#gok\)"\/>/, '');
    // kamera
    const k = sahne.kamera || {};
    const z0 = k.zoom_bas || 1, z1 = k.zoom_bit != null ? k.zoom_bit : z0;
    const zoom = lerp(z0, z1, ease(p));
    const odakX = (k.odak_x != null ? k.odak_x : 0.5) * W, odakY = (k.odak_y != null ? k.odak_y : 0.62) * H;
    s += `<defs><filter id="gecef"><feColorMatrix type="matrix" values="0.65 0 0 0 0.02  0 0.68 0 0 0.03  0 0 0.85 0 0.08  0 0 0 1 0"/></filter></defs>`;
    s += `<g transform="translate(${f1(odakX)} ${f1(odakY)}) scale(${f1(zoom * 1000) / 1000}) translate(${f1(-odakX)} ${f1(-odakY)})">`;
    if (!gorsel) {
      s += `<g opacity="0.93"${KLASIK ? ' filter="url(#murekkepInce)"' : ''}>${uzakManzara(ap, zaman, t, rng(tohum + 2), isik)}</g>`;
      if (ap !== 'ev_ici') s += `<rect x="0" y="430" width="${W}" height="380" fill="url(#pus)" opacity="${zaman === 'gece' ? 0.15 : 0.6}"/>`;
      s += KLASIK ? `<g filter="url(#murekkepInce)">${zeminCiz(ap, zaman, t, rng(tohum + 3), isik)}</g>` : zeminCiz(ap, zaman, t, rng(tohum + 3), isik);
      s += `<rect x="0" y="${ZEMIN - 130}" width="${W}" height="${H - ZEMIN + 130}" fill="url(#zeminKoyu)"/>`;
    }
    const ctx = { t, isik, r: rng(tohum + 4), zaman, ap, p, dur };
    const nesneler = (sahne.nesneler || []).map((n) => nesneHazirla(n, ap));
    const oyuncular = (sahne.oyuncular || []).slice();
    // derinliğe göre sırala: arka nesneler, oyuncular, ön nesneler
    const katman = [];
    // isteğe bağlı "gorun" / "kaybol": nesne sahnenin bu anında (0-1) belirir / kaybolur; yoksa hep görünür
    // isteğe bağlı "git": [{ "x", "y", "bas", "bit" }]: nesne bu aralıklarda yumuşakça yeni konuma süzülür (uçuş, damla birleşmesi)
    const konum = (n) => {
      if (!n.git) return n;
      let x = n.px / W, y = n.y0;
      for (const g of n.git) {
        const b0 = g.bas != null ? g.bas : 0, b1 = g.bit != null ? g.bit : 1;
        const q = ease(clamp((p - b0) / Math.max(0.001, b1 - b0), 0, 1));
        if (g.x != null) x = lerp(x, g.x, q);
        if (g.y != null) y = lerp(y, g.y, q);
      }
      return Object.assign({}, n, { px: x * W, py: n.ytaban - y * 600, px0: n.px });
    };
    const nesneCiz = (n0) => {
      const n = konum(n0);
      let svg = NESNELER[n.tur] ? NESNELER[n.tur](n, ctx) : '';
      if (KLASIK && svg && n.tur !== 'gokkusagi' && n.tur !== 'gol') svg = `<g filter="url(#murekkep)">${svg}</g>`;
      if ((n.gorun == null && n.kaybol == null) || !svg) return svg;
      let op = n.gorun == null ? 1 : clamp((p - n.gorun) / 0.04, 0, 1);
      if (n.kaybol != null) op = Math.min(op, 1 - clamp((p - n.kaybol) / 0.04, 0, 1));
      if (op <= 0.001) return '';
      return op >= 0.999 ? svg : `<g opacity="${f1(op * 100) / 100}">${svg}</g>`;
    };
    for (const n of nesneler) if (!n.on) katman.push({ d: n.derinlik + 0.001, ciz: () => nesneCiz(n) });
    for (const o of oyuncular) katman.push({ d: clamp(o.derinlik || 0, 0, 1), ciz: () => karakterCiz(o, senaryo.karakterler || {}, p, t, dur, isik, ctx) });
    katman.sort((a, b) => b.d - a.d);
    for (const kk of katman) s += kk.ciz();
    for (const n of nesneler) if (n.on) s += n.bulanik ? `<g filter="url(#onBlur)">${nesneCiz(n)}</g>` : nesneCiz(n);
    if (zaman === 'gece' && (ap === 'orman' || ap === 'cayir' || ap === 'bahce')) s += atesBocekleri(t, rng(tohum + 5));
    s += `</g>`;
    s += hava(sahne.hava || (ap === 'kar' ? 'kar' : ''), t, rng(tohum + 6));
    // ışık: güneş ışınları ve yumuşak ışık harmanı
    if ((zaman === 'gunduz' || zaman === 'sabah') && ap !== 'ev_ici' && !gorsel && sahne.isinlar !== false) {
      const [gx, gy] = zaman === 'sabah' ? [330, 300] : [1580, 170];
      let isin = `<g style="mix-blend-mode:screen" opacity="0.5">`;
      for (let i = 0; i < 7; i++) {
        const a = 100 + i * 14 + Math.sin(t * 0.3 + i) * 3 + (zaman === 'sabah' ? -60 : 0);
        isin += `<path d="M${gx} ${gy} L${f1(gx + Math.cos(a * Math.PI / 180) * 1800 - 70)} ${f1(gy + Math.sin(a * Math.PI / 180) * 1800)} L${f1(gx + Math.cos(a * Math.PI / 180) * 1800 + 70)} ${f1(gy + Math.sin(a * Math.PI / 180) * 1800)} Z" fill="url(#isinG)" opacity="${f1((0.25 + 0.2 * Math.sin(t * 0.7 + i * 2)) * 100) / 100}"/>`;
      }
      s += isin + '</g>';
    }
    s += `<rect width="${W}" height="${H}" fill="url(#isik_${ZAMANLAR[zaman] ? zaman : 'gunduz'})" style="mix-blend-mode:soft-light"/>`;
    if (zaman === 'gece') s += `<rect width="${W}" height="${H}" fill="#0b1a36" opacity="0.12"/>`;
    s += `<rect width="${W}" height="${H}" fill="url(#vinyet)"/>`;
    if (opts.ust) s += opts.ust;
    // geçiş: siyaha kararma
    const gecis = opts.gecis != null ? opts.gecis : 0.35;
    if (!opts.gecis_yok) {
      const a = Math.max(t < gecis ? 1 - t / gecis : 0, t > dur - gecis ? (t - (dur - gecis)) / gecis : 0);
      if (a > 0.001) s += `<rect width="${W}" height="${H}" fill="#000" opacity="${f1(clamp(a, 0, 1) * 100) / 100}"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${SABIT_DEFS}${[...DEFS.values()].join('')}</defs>` + s + '</svg>';
  }

  // ---------- boyalı arka plan (klasik çizgi film dekoru): bir kez 4K çizilip resim olarak kullanılır ----------
  const BOYA_DEFS = `
    <filter id="suluboya" filterUnits="userSpaceOnUse" x="-60" y="-60" width="2040" height="1200" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="4" result="n1"/>
      <feDisplacementMap in="SourceGraphic" in2="n1" scale="12" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.022 0.05" numOctaves="5" seed="11" result="n2"/>
      <feColorMatrix in="n2" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 1.6 -0.55" result="pig"/>
      <feComposite in="pig" in2="d" operator="in" result="pig2"/>
      <feBlend in="pig2" in2="d" mode="soft-light" result="b1"/>
      <feMorphology in="SourceAlpha" operator="erode" radius="7" result="ic"/><feGaussianBlur in="ic" stdDeviation="9" result="icb"/>
      <feComposite in="d" in2="icb" operator="out" result="kenar"/>
      <feColorMatrix in="kenar" type="matrix" values="0.55 0 0 0 0  0 0.55 0 0 0  0 0 0.6 0 0  0 0 0 0.45 0" result="kenarK"/>
      <feMerge><feMergeNode in="b1"/><feMergeNode in="kenarK"/></feMerge></filter>
    <filter id="kagit" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.3  0 0 0 0.22 0"/></filter>
    <filter id="yumusakBulut" filterUnits="userSpaceOnUse" x="-60" y="-60" width="2040" height="1200"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="6" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.2"/></filter>`;
  // orman açıklığı çerçevesi (boyalı dekor): kenarlarda kalın gövdeli ön ağaçlar, üst köşelerde yaprak örtüsü,
  // gövde diplerinde eğrelti otları, çimende güneş benekleri. Orta alan (karakterler) boş kalır.
  function ormanCerceve(isik, r) {
    let s = '';
    // güneş benekleri (çimende yumuşak ışık lekeleri)
    for (let i = 0; i < 9; i++) s += `<ellipse cx="${f1(250 + r() * 1420)}" cy="${f1(ZEMIN - 60 + r() * 170)}" rx="${f1(60 + r() * 70)}" ry="${f1(12 + r() * 10)}" fill="#fff6c0" opacity="0.28"/>`;
    const govde = ton('#7a5030', isik), govdeA = ton('#9a6a40', isik);
    for (const [x, gen, egim] of [[60, 120, 1], [1860, 130, -1], [250, 60, 1], [1690, 64, -1]]) {
      const yer = ZEMIN + (gen > 100 ? 90 : 10);
      s += `<path d="M${x - gen / 2} ${yer} C ${x - gen * 0.4} ${yer - 300}, ${x - gen * 0.3 + egim * 20} 200, ${x - gen * 0.25 + egim * 30} -20 L ${x + gen * 0.25 + egim * 30} -20 C ${x + gen * 0.3 + egim * 20} 200, ${x + gen * 0.4} ${yer - 300}, ${x + gen / 2} ${yer} Z" fill="${govde}"/>`;
      s += `<path d="M${x - gen * 0.1} ${yer - 20} C ${x - gen * 0.05} ${yer - 300}, ${x + egim * 10} 200, ${x + egim * 24} -20" stroke="${govdeA}" stroke-width="${f1(gen * 0.18)}" fill="none" opacity="0.7"/>`;
      s += `<ellipse cx="${x}" cy="${yer + 4}" rx="${f1(gen * 0.9)}" ry="14" fill="#1b2a10" opacity="0.25"/>`;
      // eğrelti otu demeti
      for (let k = 0; k < 7; k++) {
        const fx = x + (k - 3) * gen * 0.32 + egim * 40, a = (k - 3) * 22, boy = 70 + r() * 60;
        s += `<g transform="translate(${f1(fx)} ${yer}) rotate(${f1(a)})"><path d="M0 0 Q ${f1(boy * 0.2)} ${f1(-boy * 0.6)} 0 ${f1(-boy)}" stroke="${ton('#3f8a3a', isik)}" stroke-width="5" fill="none"/>`;
        for (let j = 1; j < 7; j++) s += `<ellipse cx="0" cy="${f1(-boy * j / 7)}" rx="${f1(22 * (1 - j / 8))}" ry="6" fill="${ton(j % 2 ? '#4f9e45' : '#5fb052', isik)}"/>`;
        s += '</g>';
      }
    }
    // üst köşelerde yaprak örtüsü
    for (const [cx, yon] of [[0, 1], [W, -1]]) {
      for (let i = 0; i < 14; i++) {
        const x = cx + yon * r() * 420, y = -40 + r() * 230 - (Math.abs(x - cx) / 420) * 120, rr = 60 + r() * 60;
        s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${ton('#4c8f3f', isik - 0.08 + r() * 0.1)}"/><circle cx="${f1(x - 18)}" cy="${f1(y - 20)}" r="${f1(rr * 0.5)}" fill="${ton('#78b860', isik)}" opacity="0.6"/>`;
      }
    }
    return s;
  }

  function boyaliArkaplan(senaryo, sahne, sahneNo) {
    const ap = sahne.arkaplan || 'cayir', zaman = sahne.zaman || 'gunduz';
    const isik = (ZAMANLAR[zaman] || ZAMANLAR.gunduz).isik;
    const tohum = hash((senaryo.baslik || '') + '|' + (sahne.tohum != null ? sahne.tohum : sahneNo) + '|' + ap);
    DEFS = new Map(); KLASIK = false;
    const z = ZAMANLAR[zaman] || ZAMANLAR.gunduz;
    let s = gokyuzu(zaman, 0, rng(tohum + 1), true);
    // gökyüzü: sıcak, üç tonlu fırça geçişi
    s += `<defs><linearGradient id="gokB" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="${ton(z.ust, -0.08)}"/><stop offset="0.55" stop-color="${z.ust}"/><stop offset="1" stop-color="${karistir(z.alt, '#ffe9c4', 0.35)}"/></linearGradient></defs>`;
    s += `<rect width="${W}" height="${H}" fill="url(#gokB)"/>`;
    if (ap !== 'ev_ici') {
      const r = rng(tohum + 7);
      if (zaman !== 'gece') {
        const [gx, gy] = { sabah: [330, 300], aksam: [1450, 560] }[zaman] || [1580, 170];
        s += `<circle cx="${gx}" cy="${gy}" r="260" fill="url(#gunesP)"/><circle cx="${gx}" cy="${gy}" r="78" fill="${zaman === 'aksam' ? '#ffab5e' : '#fff3b0'}" filter="url(#suluboya)"/>`;
      } else s += `<circle cx="1560" cy="190" r="72" fill="#fdf6d8" filter="url(#suluboya)"/>`;
      // boyalı bulutlar: yumuşak gölgeli, ışık alan üst kenar
      let b = '';
      for (let i = 0; i < 6; i++) {
        const bx = r() * W, by = 80 + r() * 300, sc = 0.7 + r() * 0.9;
        const g = (dx, dy, rr, c) => `<circle cx="${f1(bx + dx * sc)}" cy="${f1(by + dy * sc)}" r="${f1(rr * sc)}" fill="${c}"/>`;
        const golge = zaman === 'aksam' ? '#e6a3a0' : (zaman === 'gece' ? '#4a5a80' : '#cfdcef'), ust = zaman === 'aksam' ? '#ffe0c8' : '#ffffff';
        b += `<g opacity="${zaman === 'gece' ? 0.35 : 0.95}">` + g(0, 26, 120, golge) + g(-70, 14, 60, golge) + g(70, 18, 62, golge) + g(-46, -4, 56, ust) + g(14, -26, 72, ust) + g(74, 2, 48, ust) + g(-90, 18, 40, ust) + '</g>';
      }
      s += `<g filter="url(#yumusakBulut)">${b}</g>`;
    }
    let uzak = uzakManzara(ap, zaman, 0, rng(tohum + 2), isik);
    if (ap === 'cayir' || ap === 'bahce' || ap === 'koy') {
      // ufukta boyalı ağaç sırası (derinlik)
      const r = rng(tohum + 9);
      for (let i = 0; i < 14; i++) { const x = (i / 14) * W + r() * 120; uzak += r() < 0.35 ? cam(x, 690 + r() * 20, 0.28 + r() * 0.12, 0, isik - 0.16, 0.8) : agac(x, 690 + r() * 20, 0.3 + r() * 0.14, 0, isik - 0.14, r, 0.8); }
    }
    if (ap === 'orman') {
      // orman açıklığı: arkada sık, koyu ağaç duvarı (açıklığın çevresi)
      const r = rng(tohum + 10);
      let duvar = '';
      for (let i = 0; i < 26; i++) {
        const x = (i / 25) * W + (r() - 0.5) * 60, y = 600 + r() * 40, rr = 70 + r() * 50;
        duvar += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${ton('#4f8a44', isik - 0.1 + r() * 0.08)}"/><circle cx="${f1(x - rr * 0.3)}" cy="${f1(y - rr * 0.35)}" r="${f1(rr * 0.45)}" fill="${ton('#6aa257', isik - 0.05)}" opacity="0.7"/>`;
      }
      for (let i = 0; i < 9; i++) { const x = r() * W; duvar += cam(x, 700, 0.75 + r() * 0.3, 0, isik - 0.22, 0.9); }
      duvar += `<rect x="0" y="640" width="${W}" height="80" fill="${ton('#4f8a44', isik - 0.12)}"/>`;
      uzak = duvar + uzak;
    }
    s += `<g filter="url(#suluboya)">${uzak}</g>`;
    if (ap !== 'ev_ici') s += `<rect x="0" y="430" width="${W}" height="380" fill="url(#pus)" opacity="${zaman === 'gece' ? 0.15 : 0.55}"/>`;
    s += `<g filter="url(#suluboya)">${zeminCiz(ap, zaman, 0, rng(tohum + 3), isik)}</g>`;
    if (ap !== 'ev_ici' && ap !== 'deniz') {
      // fırça darbeli çimen ve uzak çiçek benekleri
      const r = rng(tohum + 8), zr = (ARKAPLANLAR[ap] || ARKAPLANLAR.cayir).zemin;
      let c = '';
      // geniş, yumuşak fırça lekeleri (ışık ve gölge benekleri) + seyrek çimen darbeleri
      for (let i = 0; i < 60; i++) {
        const x = r() * W, y = ZEMIN - 90 + r() * (H - ZEMIN + 90), k = 0.6 + (y - ZEMIN + 90) / 260;
        c += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1((60 + r() * 120) * k)}" ry="${f1((10 + r() * 14) * k)}" fill="${ton(zr, (r() < 0.6 ? 0.1 : -0.08) + isik)}" opacity="0.22"/>`;
      }
      for (let i = 0; i < 160; i++) {
        const x = r() * W, y = ZEMIN - 95 + Math.pow(r(), 0.7) * (H - ZEMIN + 95), k = 0.6 + (y - ZEMIN + 95) / 260;
        const rk = ton(karistir(zr, r() < 0.3 ? '#c9d86a' : '#2f6b2a', r() * 0.4), isik);
        c += `<path d="M${f1(x - 6 * k)} ${f1(y)} q ${f1(2 * k)} ${f1(-14 * k)} ${f1(-4 * k)} ${f1(-20 * k)} M${f1(x)} ${f1(y)} q ${f1(-1 * k)} ${f1(-16 * k)} ${f1(5 * k)} ${f1(-26 * k)} M${f1(x + 6 * k)} ${f1(y)} q ${f1(2 * k)} ${f1(-12 * k)} ${f1(9 * k)} ${f1(-17 * k)}" stroke="${rk}" stroke-width="${f1(3 * k)}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
      }
      for (let i = 0; i < 70; i++) {
        const x = r() * W, y = ZEMIN - 105 + r() * 60;
        c += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2 + r() * 3)}" fill="${ton(CICEK_RENK[i % CICEK_RENK.length], isik)}" opacity="0.8"/>`;
      }
      s += `<g filter="url(#suluboya)">${c}</g>`;
    }
    if (ap === 'orman') s += `<g filter="url(#suluboya)">${ormanCerceve(isik, rng(tohum + 11))}</g>`;
    s += `<rect width="${W}" height="${H}" filter="url(#kagit)"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${SABIT_DEFS}${BOYA_DEFS}${[...DEFS.values()].join('')}</defs>` + s + '</svg>';
  }

  // Fotoğraf/yapay zekâ arka planı: tarayıcıda SVG'nin altındaki katman için kamera bilgisi
  function arkaplanBilgisi(senaryo, seg, t) {
    const sahneler = senaryo.sahneler || [];
    let sh = null, p = 0;
    if (seg.tip === 'sahne') { sh = sahneler[seg.i]; p = seg.sure > 0 ? clamp(t / seg.sure, 0, 1) : 0; }
    else if (seg.tip === 'baslik') { sh = Object.assign({}, sahneler[0], { kamera: { zoom_bas: 1.12, zoom_bit: 1.0 } }); p = t / seg.sure; }
    else if (seg.tip === 'son') { sh = Object.assign({}, sahneler[sahneler.length - 1], { kamera: { zoom_bas: 1.0, zoom_bit: 1.06 } }); p = t / seg.sure; }
    else if (seg.tip === 'kapak') { sh = sahneler[seg.i]; p = 0.5; }
    if (!sh || !sh.arkaplan_gorsel) return null;
    const k = sh.kamera || {};
    const z0 = k.zoom_bas || 1, z1 = k.zoom_bit != null ? k.zoom_bit : z0;
    let zoom = lerp(z0, z1, ease(clamp(p, 0, 1)));
    if (seg.tip === 'kapak') zoom = 1.15;
    // arka plan biraz daha az yakınlaşır (derinlik hissi) ama kenar görünmesin diye en az 1.04
    const zArka = Math.max(1.04, 1 + (zoom - 1) * 0.75 + 0.04);
    return { src: (senaryo._kok || '') + sh.arkaplan_gorsel, zoom: zArka, odakX: (k.odak_x != null ? k.odak_x : 0.5) * W, odakY: (k.odak_y != null ? k.odak_y : 0.62) * H };
  }

  function logoCiz(x, y, olcek, t) {
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(olcek * 100) / 100}) rotate(${f1(Math.sin(t * 1.5) * 4)})">`;
    s += `<circle r="210" fill="#fff8d0" opacity="0.35"/><circle r="150" fill="#fff8d0" opacity="0.35"/>`;
    for (let i = 0; i < 16; i++) s += `<rect x="-7" y="-200" width="14" height="44" rx="7" fill="#ffd54f" opacity="0.8" transform="rotate(${f1(i * 22.5 + t * 20)})"/>`;
    s += `<path d="M0 -130 L36 -44 L128 -40 L56 18 L80 108 L0 58 L-80 108 L-56 18 L-128 -40 L-36 -44 Z" fill="url(#logoG)" stroke="#ff9f00" stroke-width="8" stroke-linejoin="round"/>`;
    s += `<circle cx="-26" cy="-10" r="10" fill="#4e342e"/><circle cx="26" cy="-10" r="10" fill="#4e342e"/><circle cx="-23" cy="-14" r="3.5" fill="#fff"/><circle cx="29" cy="-14" r="3.5" fill="#fff"/>`;
    s += `<path d="M-22 18 Q 0 40 22 18" stroke="#4e342e" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="-46" cy="14" rx="12" ry="7" fill="#ff8a80" opacity="0.7"/><ellipse cx="46" cy="14" rx="12" ry="7" fill="#ff8a80" opacity="0.7"/>`;
    return s + '</g>';
  }
  function kalpler(t, r) {
    let s = '';
    for (let i = 0; i < 14; i++) {
      const bx = 150 + r() * (W - 300), hiz = 80 + r() * 90, ph = r() * 10;
      const y = H + 60 - ((t * hiz + ph * 60) % (H + 200));
      const x = bx + Math.sin(t * 1.5 + ph) * 30, sc = 0.6 + r() * 0.7;
      s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(sc * 100) / 100})" opacity="0.9">${SEMBOLLER.kalp()}</g>`;
    }
    return s;
  }

  function yaziBanner(metin, y, boyut, t, renk = '#ff7043') {
    if (!metin || !String(metin).trim()) return '';
    const zipla = Math.sin(t * 2.4) * 6;
    const satirlar = satirBol(metin, boyut > 90 ? 18 : 28);
    let s = `<g transform="translate(${W / 2} ${f1(y + zipla)})">`;
    const h = satirlar.length * boyut * 1.05 + 70;
    const w = Math.min(W - 160, Math.max(...satirlar.map((l) => l.length)) * boyut * 0.56 + 140);
    s += `<rect x="${f1(-w / 2)}" y="${f1(-h / 2 + 8)}" width="${f1(w)}" height="${f1(h)}" rx="60" fill="#000" opacity="0.18"/>`;
    s += `<rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="60" fill="#fffdf5" stroke="${renk}" stroke-width="12"/>`;
    satirlar.forEach((l, i) => {
      const ty = -((satirlar.length - 1) * boyut * 1.05) / 2 + i * boyut * 1.05 + boyut * 0.34;
      s += `<text x="0" y="${f1(ty)}" font-family="'Baloo 2', sans-serif" font-weight="800" font-size="${boyut}" text-anchor="middle" fill="${ton(renk, -0.25)}">${esc(l)}</text>`;
    });
    return s + '</g>';
  }
  function satirBol(m, maks) {
    const kelimeler = String(m).split(/\s+/); const out = []; let cur = '';
    for (const k of kelimeler) { if ((cur + ' ' + k).trim().length > maks && cur) { out.push(cur); cur = k; } else cur = (cur + ' ' + k).trim(); }
    if (cur) out.push(cur);
    return out;
  }
  function parilti(t, r) {
    let s = '';
    for (let i = 0; i < 18; i++) {
      const x = r() * W, y = r() * H * 0.8, ph = r() * 6, sc = 0.5 + 0.5 * Math.sin(t * 3 + ph);
      s += `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f1(sc * 100) / 100})" d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5 Z" fill="#fff59d" opacity="0.9"/>`;
    }
    return s;
  }

  // Zamanlama segmentine göre kareyi çizer (ekranda hiç yazı yok: tüm dünyaya hitap)
  function kareCiz(senaryo, seg, t) {
    const sahneler = senaryo.sahneler || [];
    if (seg.tip === 'sahne') return sahneCiz(senaryo, sahneler[seg.i], seg.i, t, seg.sure);
    if (seg.tip === 'baslik') {
      // açılış: ilk sahnenin dekoru (karaktersiz) + kanalın gülen yıldız logosu
      const giris = clamp(t / 0.9, 0, 1), cikis = clamp((seg.sure - t) / 0.8, 0, 1);
      if (senaryo.seri === 'lalu') {
        // La & Lu dizisinin sabit açılışı: gökkuşağı belirir, La ve Lu pırıltıyla çıkıp el sallar (yazısız tanıtım)
        const kar = senaryo.karakterler || {};
        const la = Object.keys(kar).find((k) => kar[k].tur === 'zurafa'), lu = Object.keys(kar).find((k) => kar[k].tur === 'flamingo');
        const oy = [];
        if (la) oy.push({ karakter: la, x: 0.4, ifade: 'mutlu', hareketler: [{ tip: 'gorun', bas: 0.05, bit: 0.2 }, { tip: 'el_salla', bas: 0.3, bit: 0.95 }] });
        if (lu) oy.push({ karakter: lu, x: 0.6, yon: 'sol', ifade: 'mutlu', hareketler: [{ tip: 'gorun', bas: 0.15, bit: 0.3 }, { tip: 'zipla', kez: 2, yukseklik: 70, bas: 0.35, bit: 0.6 }, { tip: 'el_salla', bas: 0.6, bit: 0.95 }] });
        const ilk = Object.assign({}, sahneler[0] || {}, { kamera: { zoom_bas: 1.1, zoom_bit: 1.0, odak_y: 0.6 }, oyuncular: oy,
          nesneler: [{ tur: 'gokkusagi', x: 0.5, derinlik: 0.9, olcek: 1.6, gorun: 0.02 }] });
        return sahneCiz(senaryo, ilk, 0, t, seg.sure, { ust: parilti(t, rng(7)) });
      }
      const ilk = Object.assign({}, sahneler[0] || {}, { kamera: { zoom_bas: 1.12, zoom_bit: 1.0 }, oyuncular: [] });
      const sc = (giris < 1 ? 1.1 * Math.sin(giris * Math.PI * 0.8) / Math.sin(Math.PI * 0.8) : 1) * cikis;
      const ust = parilti(t, rng(7)) + (sc > 0.01 ? logoCiz(W / 2, H * 0.42, sc, t) : '');
      return sahneCiz(senaryo, ilk, 0, t, seg.sure, { ust, p: 0 });
    }
    if (seg.tip === 'son') {
      // kapanış: son sahnenin bitiş hâli, herkes el sallar, kalpler uçuşur
      const sonSahne = sahneler[sahneler.length - 1] || {};
      const oyuncular = (sonSahne.oyuncular || []).map((o) => Object.assign({}, o, { hareketler: (o.hareketler || []).concat([{ tip: 'el_salla', bas: 0, bit: 1 }, { tip: 'ifade', ifade: 'mutlu', bas: 0 }]) }));
      const donmus = Object.assign({}, sonSahne, { kamera: { zoom_bas: 1.0, zoom_bit: 1.06 }, oyuncular });
      const ust = kalpler(t, rng(9)) + parilti(t, rng(10)) + (senaryo.seri === 'lalu' ? '' : logoCiz(W - 170, 170, 0.45, t));
      return sahneCiz(senaryo, donmus, sahneler.length - 1, t, seg.sure, { ust, gecis: 0.8, p: 1 });
    }
    return '';
  }

  function kapakCiz(senaryo) {
    const sahneler = senaryo.sahneler || [];
    const i = senaryo.kapak_sahne != null ? senaryo.kapak_sahne : Math.floor(sahneler.length / 2);
    const sh = sahneler[i] || {};
    const an = senaryo.kapak_an != null ? senaryo.kapak_an : 0.5;
    // karakterlerin ortalamasına yakınlaş
    const xs = (sh.oyuncular || []).map((o) => { const hs = (o.hareketler || []).filter((h) => h.x != null && (h.bas || 0) <= an); return hs.length ? hs[hs.length - 1].x : (o.x != null ? o.x : 0.5); });
    const ox = xs.length ? clamp(xs.reduce((a, b) => a + b, 0) / xs.length, 0.3, 0.7) : 0.5;
    const k = Object.assign({}, sh, { kamera: { zoom_bas: 1.15, zoom_bit: 1.15, odak_x: ox, odak_y: 0.7 } });
    return sahneCiz(senaryo, k, i, 2.0, 10, { ust: parilti(1.3, rng(11)), gecis_yok: true, p: an });
  }

  const KATALOG = {
    arkaplanlar: Object.keys(ARKAPLANLAR),
    zamanlar: Object.keys(ZAMANLAR),
    havalar: ['', 'yagmur', 'kar', 'yaprak'],
    nesneler: Object.keys(NESNELER),
    turler: Object.keys(TURLER),
    hareketler: HAREKETLER,
    balon_icerikleri: Object.keys(SEMBOLLER).concat(Object.keys(NESNELER)),
    ifadeler: ['normal', 'mutlu', 'uzgun', 'saskin', 'korkmus', 'kizgin', 'uyuyor'],
    aksesuarlar: ['fiyonk', 'sapka', 'atki', 'gozluk', 'canta'],
  };

  const api = { W, H, sahneCiz, kareCiz, kapakCiz, arkaplanBilgisi, boyaliArkaplan, KATALOG };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else kok.Cizim = api;
})(typeof window !== 'undefined' ? window : globalThis);
