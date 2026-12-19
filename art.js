// 동물 퍼즐 그림: each animal is a 600x600 SVG scene. Every quarter of the picture has
// something of its own to look at (sun, cloud, toy, ear...) so even 2x2 pieces are easy to tell apart.
(function (root) {
  'use strict';
  const OL = '#4A3A3A';

  const wrap = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
<style>.o{stroke:${OL};stroke-width:5;stroke-linejoin:round;stroke-linecap:round}.t{stroke:${OL};stroke-width:4;fill:none;stroke-linecap:round}</style>${body}</svg>`;

  // shared bits ---------------------------------------------------------
  const eyes = (cx, cy, gap, ry = 24) => [-1, 1].map(s =>
    `<ellipse cx="${cx + s * gap}" cy="${cy}" rx="${ry * 0.75}" ry="${ry}" fill="#2B2330"/>` +
    `<circle cx="${cx + s * gap + 6}" cy="${cy - 9}" r="${ry * 0.3}" fill="#fff"/>` +
    `<circle cx="${cx + s * gap - 5}" cy="${cy + 8}" r="${ry * 0.13}" fill="#fff"/>`).join('');
  const cheeks = (cx, cy, gap, col = '#FF8FA3') => [-1, 1].map(s => `<ellipse cx="${cx + s * gap}" cy="${cy}" rx="24" ry="14" fill="${col}" opacity=".55"/>`).join('');
  const smile = (cx, cy, w = 18) => `<path class="t" d="M${cx},${cy} q${-w * 0.8},${w * 1.1} ${-w * 1.7},${w * 0.3} M${cx},${cy} q${w * 0.8},${w * 1.1} ${w * 1.7},${w * 0.3}"/>`;
  const sun = (x, y, r = 46) => {
    let rays = '';
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; rays += `<line x1="${x + Math.cos(a) * (r + 10)}" y1="${y + Math.sin(a) * (r + 10)}" x2="${x + Math.cos(a) * (r + 30)}" y2="${y + Math.sin(a) * (r + 30)}" stroke="#FFC21A" stroke-width="9" stroke-linecap="round"/>`; }
    return rays + `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFD84D" stroke="#F5B400" stroke-width="5"/>` +
      `<circle cx="${x - 14}" cy="${y - 4}" r="5" fill="#8A5A00"/><circle cx="${x + 14}" cy="${y - 4}" r="5" fill="#8A5A00"/><path d="M${x - 14},${y + 12} q14,14 28,0" stroke="#8A5A00" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  };
  const cloud = (x, y, s = 1, col = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="10" rx="70" ry="30" fill="${col}"/><circle cx="-28" cy="-6" r="30" fill="${col}"/><circle cx="18" cy="-16" r="38" fill="${col}"/><circle cx="50" cy="4" r="26" fill="${col}"/></g>`;
  const flower = (x, y, col, s = 1) => {
    let p = '';
    for (let i = 0; i < 5; i++) { const a = i * 2 * Math.PI / 5; p += `<circle cx="${x + Math.cos(a) * 15 * s}" cy="${y + Math.sin(a) * 15 * s}" r="${12 * s}" fill="${col}"/>`; }
    return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 55 * s}" stroke="#4E9F3D" stroke-width="${6 * s}" stroke-linecap="round"/>` + p + `<circle cx="${x}" cy="${y}" r="${10 * s}" fill="#FFD23F"/>`;
  };
  const butterfly = (x, y, col) => `<g transform="translate(${x} ${y}) rotate(-15)"><ellipse cx="-16" cy="-8" rx="17" ry="13" fill="${col}"/><ellipse cx="16" cy="-8" rx="17" ry="13" fill="${col}"/><ellipse cx="-12" cy="10" rx="11" ry="9" fill="${col}"/><ellipse cx="12" cy="10" rx="11" ry="9" fill="${col}"/><rect x="-3" y="-16" width="6" height="34" rx="3" fill="${OL}"/></g>`;

  // animals -------------------------------------------------------------
  const cat = () => wrap(`
<rect width="600" height="600" fill="#BDE6FF"/>${sun(95, 95)}${cloud(470, 110, 1.1)}
<path d="M0,420 Q150,380 300,410 T600,400 V600 H0Z" fill="#8ED46B"/>
${flower(60, 470, '#FF7BAC')}${flower(130, 525, '#B78CFF', .9)}${flower(555, 455, '#FF9F43', .9)}
<path class="o" d="M395,500 C480,500 500,420 470,380" fill="none" stroke-width="26" stroke="#E8893A"/>
<path d="M395,500 C480,500 500,420 470,380" fill="none" stroke-width="16" stroke="#F6A04D" stroke-linecap="round"/>
<ellipse class="o" cx="300" cy="470" rx="120" ry="100" fill="#F6A04D"/>
<ellipse cx="300" cy="495" rx="68" ry="62" fill="#FFE3C2"/>
<ellipse class="o" cx="245" cy="565" rx="42" ry="24" fill="#F6A04D"/><ellipse class="o" cx="355" cy="565" rx="42" ry="24" fill="#F6A04D"/>
<path class="o" d="M178,230 L190,105 L275,170Z" fill="#F6A04D"/><path class="o" d="M422,230 L410,105 L325,170Z" fill="#F6A04D"/>
<path d="M200,200 L205,135 L250,172Z" fill="#FFB3C0"/><path d="M400,200 L395,135 L350,172Z" fill="#FFB3C0"/>
<ellipse class="o" cx="300" cy="290" rx="145" ry="125" fill="#F6A04D"/>
<path d="M280,170 l8,40 M300,166 v44 M320,170 l-8,40" stroke="#D9762A" stroke-width="10" stroke-linecap="round"/>
<ellipse cx="300" cy="345" rx="62" ry="42" fill="#FFE3C2"/>
${eyes(300, 285, 52)}${cheeks(300, 335, 92)}
<path d="M288,320 h24 l-12,13Z" fill="#FF6F91" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>${smile(300, 333, 16)}
<path class="t" d="M235,330 h-60 M235,345 l-55,15 M365,330 h60 M365,345 l55,15" stroke-width="3"/>
<circle class="o" cx="510" cy="530" r="44" fill="#E85D8A"/><path class="t" d="M475,510 q35,10 70,-5 M470,535 q40,12 80,0 M480,560 q30,8 60,-4" stroke="#B83A66"/>
<path class="t" d="M470,545 q-40,30 -20,50" stroke="#E85D8A" stroke-width="6"/>`);

  const dog = () => wrap(`
<rect width="600" height="600" fill="#CDEBFF"/>${cloud(110, 100, 1)}${cloud(330, 60, .6)}
<rect x="500" y="200" width="38" height="240" rx="12" fill="#9C6B3F"/>
<circle cx="520" cy="170" r="70" fill="#5DBB63"/><circle cx="470" cy="215" r="48" fill="#4FAE57"/><circle cx="565" cy="220" r="45" fill="#4FAE57"/>
<circle cx="500" cy="150" r="9" fill="#FF5A5A"/><circle cx="545" cy="200" r="9" fill="#FF5A5A"/>
<path d="M0,430 Q300,390 600,430 V600 H0Z" fill="#9EDB72"/>
<g transform="translate(95 520) rotate(-20)"><rect x="-55" y="-12" width="110" height="24" rx="12" fill="#fff" stroke="${OL}" stroke-width="4"/>
<circle cx="-58" cy="-12" r="16" fill="#fff" stroke="${OL}" stroke-width="4"/><circle cx="-58" cy="12" r="16" fill="#fff" stroke="${OL}" stroke-width="4"/>
<circle cx="58" cy="-12" r="16" fill="#fff" stroke="${OL}" stroke-width="4"/><circle cx="58" cy="12" r="16" fill="#fff" stroke="${OL}" stroke-width="4"/>
<rect x="-55" y="-10" width="110" height="20" fill="#fff"/></g>
<circle class="o" cx="520" cy="540" r="36" fill="#FF5A5A"/><path d="M490,525 q30,25 60,0" stroke="#fff" stroke-width="7" fill="none"/>
<ellipse class="o" cx="300" cy="475" rx="115" ry="100" fill="#F2D2A9"/>
<ellipse cx="300" cy="500" rx="62" ry="58" fill="#FFF1DE"/>
<ellipse class="o" cx="245" cy="565" rx="40" ry="24" fill="#F2D2A9"/><ellipse class="o" cx="355" cy="565" rx="40" ry="24" fill="#F2D2A9"/>
<path d="M230,385 q70,30 140,0 l-8,22 q-62,24 -124,0Z" fill="#3D7FE0" stroke="${OL}" stroke-width="4"/><circle cx="300" cy="418" r="14" fill="#FFD23F" stroke="${OL}" stroke-width="4"/>
<ellipse class="o" cx="300" cy="275" rx="135" ry="120" fill="#F2D2A9"/>
<ellipse class="o" cx="168" cy="290" rx="42" ry="92" fill="#A86B3C" transform="rotate(18 168 290)"/>
<ellipse class="o" cx="432" cy="290" rx="42" ry="92" fill="#A86B3C" transform="rotate(-18 432 290)"/>
<ellipse cx="350" cy="262" rx="42" ry="46" fill="#C98F5A"/>
<ellipse cx="300" cy="335" rx="68" ry="48" fill="#FFF1DE"/>
${eyes(300, 265, 50)}${cheeks(300, 330, 85)}
<ellipse cx="300" cy="312" rx="24" ry="17" fill="#2B2330"/><circle cx="292" cy="306" r="5" fill="#fff"/>
<path d="M286,350 q14,40 28,0Z" fill="#FF7B8F" stroke="${OL}" stroke-width="3"/>${smile(300, 330, 18)}`);

  const bear = () => wrap(`
<rect width="600" height="600" fill="#D3F0FF"/>${sun(510, 90, 40)}
<path d="M0,170 L60,40 L120,170Z M-20,300 L60,120 L140,300Z" fill="#3E9B5B"/><rect x="50" y="290" width="22" height="60" fill="#8A5A36"/>
<path d="M480,320 L540,190 L600,320Z M460,430 L540,260 L620,430Z" fill="#3E9B5B"/><rect x="530" y="425" width="22" height="40" fill="#8A5A36"/>
<path d="M0,440 Q300,400 600,450 V600 H0Z" fill="#8CCF6A"/>
${flower(70, 490, '#FFFFFF', .8)}${flower(120, 540, '#FF9F43', .8)}
<g transform="translate(500 510)"><path class="o" d="M-50,-30 h100 q15,40 0,80 h-100 q-15,-40 0,-80Z" fill="#F2B233"/><rect class="o" x="-58" y="-48" width="116" height="24" rx="10" fill="#C98618"/>
<path d="M-30,-24 q0,30 10,30 q10,0 10,-30" fill="#FFD45C"/></g>
<g transform="translate(430 395)"><ellipse cx="0" cy="0" rx="16" ry="12" fill="#FFD23F" stroke="${OL}" stroke-width="3"/><path d="M-6,-11 v22 M4,-11 v22" stroke="${OL}" stroke-width="4"/><ellipse cx="-4" cy="-16" rx="10" ry="7" fill="#fff" opacity=".9"/></g>
<ellipse class="o" cx="300" cy="475" rx="125" ry="105" fill="#A66A3F"/>
<ellipse cx="300" cy="495" rx="70" ry="65" fill="#E6C49A"/>
<ellipse class="o" cx="240" cy="565" rx="44" ry="26" fill="#A66A3F"/><ellipse class="o" cx="360" cy="565" rx="44" ry="26" fill="#A66A3F"/>
<circle class="o" cx="190" cy="175" r="48" fill="#A66A3F"/><circle cx="190" cy="175" r="26" fill="#E6B98C"/>
<circle class="o" cx="410" cy="175" r="48" fill="#A66A3F"/><circle cx="410" cy="175" r="26" fill="#E6B98C"/>
<ellipse class="o" cx="300" cy="285" rx="145" ry="128" fill="#A66A3F"/>
<ellipse cx="300" cy="335" rx="66" ry="52" fill="#E6C49A"/>
${eyes(300, 268, 55)}${cheeks(300, 325, 95)}
<ellipse cx="300" cy="312" rx="22" ry="15" fill="#2B2330"/><circle cx="293" cy="307" r="5" fill="#fff"/>${smile(300, 327, 18)}`);

  const rabbit = () => wrap(`
<rect width="600" height="600" fill="#BFE3FF"/>
<path d="M30,330 A270,270 0 0 1 570,330" fill="none" stroke="#FF6B6B" stroke-width="22"/>
<path d="M52,330 A248,248 0 0 1 548,330" fill="none" stroke="#FFB84D" stroke-width="22"/>
<path d="M74,330 A226,226 0 0 1 526,330" fill="none" stroke="#FFE45C" stroke-width="22"/>
<path d="M96,330 A204,204 0 0 1 504,330" fill="none" stroke="#6BD47B" stroke-width="22"/>
<path d="M118,330 A182,182 0 0 1 482,330" fill="none" stroke="#5DA9FF" stroke-width="22"/>
<rect x="0" y="0" width="600" height="0" fill="none"/>${cloud(70, 320, .8)}${cloud(530, 320, .8)}
<path d="M0,440 Q300,410 600,440 V600 H0Z" fill="#A3E07A"/>
${flower(540, 480, '#FF7BAC', .9)}${flower(480, 535, '#FFFFFF', .8)}
<g transform="translate(95 520) rotate(30)"><path class="o" d="M-18,-40 L18,-40 L0,55Z" fill="#FF8A3D"/><path d="M-10,-15 h10 M-6,10 h8" stroke="#D9661F" stroke-width="4"/>
<path d="M0,-40 q-20,-25 -25,-35 M0,-40 q0,-30 0,-40 M0,-40 q20,-25 25,-35" stroke="#4E9F3D" stroke-width="8" fill="none" stroke-linecap="round"/></g>
<ellipse class="o" cx="300" cy="485" rx="110" ry="95" fill="#FFFFFF"/>
<ellipse cx="300" cy="505" rx="60" ry="55" fill="#FFE6EE"/>
<ellipse class="o" cx="250" cy="568" rx="40" ry="22" fill="#FFFFFF"/><ellipse class="o" cx="350" cy="568" rx="40" ry="22" fill="#FFFFFF"/>
<ellipse class="o" cx="240" cy="120" rx="40" ry="110" fill="#FFFFFF" transform="rotate(-10 240 120)"/><ellipse cx="240" cy="125" rx="20" ry="85" fill="#FFB3C7" transform="rotate(-10 240 125)"/>
<ellipse class="o" cx="360" cy="120" rx="40" ry="110" fill="#FFFFFF" transform="rotate(10 360 120)"/><ellipse cx="360" cy="125" rx="20" ry="85" fill="#FFB3C7" transform="rotate(10 360 125)"/>
<ellipse class="o" cx="300" cy="310" rx="135" ry="118" fill="#FFFFFF"/>
${eyes(300, 300, 52)}${cheeks(300, 350, 88)}
<path d="M289,335 h22 l-11,11Z" fill="#FF6F91" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>${smile(300, 346, 14)}
<rect x="288" y="362" width="11" height="14" rx="2" fill="#fff" stroke="${OL}" stroke-width="2.5"/><rect x="301" y="362" width="11" height="14" rx="2" fill="#fff" stroke="${OL}" stroke-width="2.5"/>`);

  const lion = () => {
    let mane = '';
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; mane += `<circle cx="${300 + Math.cos(a) * 150}" cy="${285 + Math.sin(a) * 142}" r="46" fill="#E07A2E" stroke="${OL}" stroke-width="5"/>`; }
    return wrap(`
<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#FFB870"/></linearGradient></defs>
<rect width="600" height="600" fill="url(#sk)"/>${sun(90, 90, 44)}
<path d="M430,150 q70,-40 150,0 q-70,20 -150,0Z" fill="#5E8C3A"/><rect x="497" y="150" width="14" height="140" fill="#7A5230"/>
<path d="M0,430 Q300,395 600,430 V600 H0Z" fill="#E7C46A"/>
<path d="M40,600 l15,-50 l10,50 M90,600 l12,-40 l8,40 M500,600 l14,-50 l10,50 M560,600 l10,-35 l8,35" fill="#C9A24A"/>
<path class="o" d="M405,510 C480,520 520,470 500,430" fill="none" stroke-width="20" stroke="#F2B53A"/><circle class="o" cx="500" cy="425" r="20" fill="#E07A2E"/>
<ellipse class="o" cx="300" cy="480" rx="115" ry="100" fill="#F7C24A"/>
<ellipse cx="300" cy="505" rx="60" ry="55" fill="#FFE3A6"/>
<ellipse class="o" cx="245" cy="565" rx="40" ry="24" fill="#F7C24A"/><ellipse class="o" cx="355" cy="565" rx="40" ry="24" fill="#F7C24A"/>
${mane}<circle cx="300" cy="285" r="150" fill="#E07A2E"/>
<circle class="o" cx="215" cy="185" r="26" fill="#F7C24A"/><circle class="o" cx="385" cy="185" r="26" fill="#F7C24A"/>
<ellipse class="o" cx="300" cy="290" rx="120" ry="110" fill="#F7C24A"/>
<ellipse cx="300" cy="340" rx="58" ry="40" fill="#FFE3A6"/>
${eyes(300, 275, 48)}${cheeks(300, 330, 80, '#FF8A5C')}
<path d="M284,312 h32 l-16,16Z" fill="#8A4A2A" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>${smile(300, 328, 16)}`);
  };

  const penguin = () => {
    let flakes = '';
    [[60, 60], [170, 140], [420, 50], [540, 160], [250, 40], [80, 250], [520, 280]].forEach(([x, y]) => { flakes += `<path d="M${x - 12},${y} h24 M${x},${y - 12} v24 M${x - 8},${y - 8} l16,16 M${x + 8},${y - 8} l-16,16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`; });
    return wrap(`
<rect width="600" height="600" fill="#A9DDFB"/>${flakes}
<path d="M0,330 L70,200 L120,250 L170,180 L230,330Z" fill="#E8F6FF" stroke="#9CC9E6" stroke-width="4"/>
<path d="M0,420 Q300,390 600,420 V600 H0Z" fill="#F4FBFF"/><path d="M0,470 Q200,450 380,480" stroke="#D3EAF7" stroke-width="10" fill="none"/>
<g transform="translate(510 530)"><path class="o" d="M-45,0 q45,-38 80,0 q-35,38 -80,0Z" fill="#FF9F43"/><path class="o" d="M35,0 l25,-22 v44Z" fill="#FF9F43"/><circle cx="-22" cy="-5" r="6" fill="${OL}"/></g>
<ellipse class="o" cx="300" cy="370" rx="165" ry="215" fill="#2E3A59"/>
<path class="o" d="M150,330 q-70,90 -30,170 q40,-20 55,-80Z" fill="#2E3A59"/><path class="o" d="M450,330 q70,90 30,170 q-40,-20 -55,-80Z" fill="#2E3A59"/>
<ellipse cx="300" cy="440" rx="110" ry="135" fill="#FFFFFF"/>
<path d="M300,180 C230,170 185,220 190,280 C195,330 240,345 300,330 C360,345 405,330 410,280 C415,220 370,170 300,180Z" fill="#FFFFFF"/>
<path d="M205,370 q95,40 190,0 l0,30 q-95,40 -190,0Z" fill="#FF5A5A" stroke="${OL}" stroke-width="4"/><path class="o" d="M340,385 l20,80 l35,-10 l-25,-75Z" fill="#FF5A5A"/>
<path d="M210,380 h180" stroke="#FFD23F" stroke-width="5" stroke-dasharray="14 14"/>
${eyes(300, 265, 50)}${cheeks(300, 315, 82)}
<path class="o" d="M275,295 h50 l-25,26Z" fill="#FFA43A"/>
<ellipse class="o" cx="250" cy="580" rx="42" ry="18" fill="#FFA43A"/><ellipse class="o" cx="350" cy="580" rx="42" ry="18" fill="#FFA43A"/>
<path class="o" d="M235,170 q65,-90 130,0Z" fill="#5DA9FF"/><circle class="o" cx="300" cy="100" r="18" fill="#fff"/><rect x="228" y="160" width="144" height="22" rx="11" fill="#fff" stroke="${OL}" stroke-width="4"/>`);
  };

  const pig = () => wrap(`
<rect width="600" height="600" fill="#C9ECFF"/>${cloud(470, 90, .9)}
<rect class="o" x="25" y="230" width="150" height="160" fill="#E85A4F"/><path class="o" d="M10,235 L100,150 L190,235Z" fill="#B23A3A"/>
<rect class="o" x="70" y="300" width="60" height="90" fill="#fff"/><path d="M70,300 l60,90 M130,300 l-60,90" stroke="#E85A4F" stroke-width="6"/>
<path d="M0,420 Q300,395 600,420 V600 H0Z" fill="#9EDB72"/>
<g stroke="#C08A4E" stroke-width="12" stroke-linecap="round"><path d="M400,350 v80 M450,350 v80 M500,350 v80 M550,350 v80 M385,370 h185 M385,405 h185"/></g>
<ellipse cx="500" cy="545" rx="95" ry="38" fill="#9A6A3F"/><ellipse cx="480" cy="540" rx="40" ry="12" fill="#B9874F"/>
${flower(70, 480, '#FFD23F', .8)}${flower(120, 530, '#B78CFF', .8)}
<path class="t" d="M410,505 q30,-10 20,-30 q-15,-10 -20,10" stroke-width="6"/>
<ellipse class="o" cx="300" cy="475" rx="120" ry="100" fill="#FFB3C7"/>
<ellipse cx="300" cy="500" rx="62" ry="55" fill="#FFD3DF"/>
<ellipse class="o" cx="245" cy="565" rx="38" ry="24" fill="#FFB3C7"/><ellipse class="o" cx="355" cy="565" rx="38" ry="24" fill="#FFB3C7"/>
<rect x="225" y="575" width="20" height="14" rx="4" fill="#8A5A5A"/><rect x="350" y="575" width="20" height="14" rx="4" fill="#8A5A5A"/>
<path class="o" d="M180,200 L175,110 L255,165Z" fill="#FF9AB5"/><path class="o" d="M420,200 L425,110 L345,165Z" fill="#FF9AB5"/>
<ellipse class="o" cx="300" cy="285" rx="148" ry="125" fill="#FFB3C7"/>
<ellipse class="o" cx="300" cy="320" rx="55" ry="38" fill="#FF8FAE"/>
<ellipse cx="282" cy="320" rx="9" ry="14" fill="#B5486B"/><ellipse cx="318" cy="320" rx="9" ry="14" fill="#B5486B"/>
${eyes(300, 250, 62, 22)}${cheeks(300, 300, 102, '#FF6F91')}${smile(300, 365, 14)}`);

  const elephant = () => {
    let drops = '';
    [[470, 90], [505, 60], [540, 95], [500, 125], [560, 50], [440, 60]].forEach(([x, y]) => { drops += `<path d="M${x},${y - 14} q12,16 0,26 q-12,-10 0,-26Z" fill="#5DB8FF" stroke="#2F86D6" stroke-width="3"/>`; });
    return wrap(`
<rect width="600" height="600" fill="#CFF3EE"/>${sun(90, 90, 42)}
<path d="M600,250 q-80,-30 -110,40 q60,-30 110,-10Z M600,300 q-60,10 -80,70 q50,-50 80,-40Z" fill="#3FAE6A"/>
<path d="M0,410 Q300,380 600,410 V600 H0Z" fill="#9EDB72"/>
<ellipse cx="110" cy="530" rx="105" ry="45" fill="#5DB8FF"/><ellipse cx="90" cy="520" rx="45" ry="12" fill="#A6DBFF"/>
<path d="M60,505 q10,-25 20,0 M140,520 q10,-20 20,0" stroke="#fff" stroke-width="4" fill="none"/>
${flower(520, 480, '#FF7BAC', .9)}${flower(565, 535, '#FFD23F', .8)}
${drops}
<ellipse class="o" cx="300" cy="475" rx="125" ry="100" fill="#A9BCD6"/>
<ellipse class="o" cx="245" cy="562" rx="42" ry="26" fill="#A9BCD6"/><ellipse class="o" cx="355" cy="562" rx="42" ry="26" fill="#A9BCD6"/>
<path d="M220,578 h50 M330,578 h50" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
<ellipse class="o" cx="160" cy="270" rx="95" ry="115" fill="#93A8C6"/><ellipse cx="170" cy="275" rx="60" ry="78" fill="#F7B9C8"/>
<ellipse class="o" cx="440" cy="270" rx="95" ry="115" fill="#93A8C6"/><ellipse cx="430" cy="275" rx="60" ry="78" fill="#F7B9C8"/>
<ellipse class="o" cx="300" cy="275" rx="125" ry="120" fill="#A9BCD6"/>
<path class="o" d="M270,320 C260,400 330,430 380,370 C420,320 430,200 470,140 L495,160 C470,210 465,350 400,410 C340,465 240,430 250,320Z" fill="#A9BCD6"/>
<path d="M300,360 q20,4 30,-6 M315,390 q20,0 32,-12 M345,405 q18,-6 26,-20" stroke="#7E92B2" stroke-width="4" fill="none" stroke-linecap="round"/>
${eyes(300, 255, 55, 22)}${cheeks(300, 300, 88)}
<path class="t" d="M228,320 q12,14 28,10 M372,320 q-12,14 -28,10"/>
<path class="o" d="M225,330 q-20,20 -10,45 q15,-15 25,-38Z" fill="#fff"/>
<path class="o" d="M375,330 q20,20 10,45 q-15,-15 -25,-38Z" fill="#fff"/>`);
  };

  const ANIMALS = [
    { id: 'cat', name: '고양이', svg: cat },
    { id: 'dog', name: '강아지', svg: dog },
    { id: 'bear', name: '곰', svg: bear },
    { id: 'rabbit', name: '토끼', svg: rabbit },
    { id: 'lion', name: '사자', svg: lion },
    { id: 'penguin', name: '펭귄', svg: penguin },
    { id: 'pig', name: '돼지', svg: pig },
    { id: 'elephant', name: '코끼리', svg: elephant },
  ];
  // svg() builds the string once
  for (const a of ANIMALS) { const f = a.svg; let s = null; a.svg = () => (s || (s = f())); }

  const api = { ANIMALS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PZ = Object.assign(root.PZ || {}, api);
})(this);
