
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX;
  my = e.clientY;
  cursor.style.left = mx + 'px';
  cursor.style.top = my + 'px';
});

(function loop() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px';
  ring.style.top = ry + 'px';
  requestAnimationFrame(loop);
})();


let hue = 210, sat = 80, lit = 50;
const colorHistory = [];


const hSlider = document.getElementById('hue-slider');
const sSlider = document.getElementById('sat-slider');
const lSlider = document.getElementById('lit-slider');
const hueNum  = document.getElementById('hueNum');
const satNum  = document.getElementById('satNum');
const litNum  = document.getElementById('litNum');
const hexVal  = document.getElementById('hexVal');
const rgbVal  = document.getElementById('rgbVal');
const palette = document.getElementById('palette');
const histEl  = document.getElementById('history');
const toast   = document.getElementById('toast');


function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c);
  };
  return '#' + [f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c);
  };
  return [f(0), f(8), f(4)];
}

function updateCSS() {
  document.documentElement.style.setProperty('--hue', hue);
  document.documentElement.style.setProperty('--sat', sat + '%');
  document.documentElement.style.setProperty('--lit', lit + '%');
}

function buildPalette(h, s, l) {
  const harmonies = [
    { h: (h + 30) % 360, s, l },
    { h: (h + 60) % 360, s, l },
    { h: (h + 120) % 360, s, l },
    { h: (h + 180) % 360, s, l },
    { h: (h + 240) % 360, s, l },
  ];
  palette.innerHTML = '';
  harmonies.forEach(c => {
    const hex = hslToHex(c.h, c.s, c.l);
    const chip = document.createElement('div');
    chip.className = 'palette-chip';
    chip.style.background = `hsl(${c.h},${c.s}%,${c.l}%)`;
    chip.dataset.hex = hex;
    chip.addEventListener('click', () => {
      hue = c.h; sat = c.s; lit = c.l;
      hSlider.value = hue; sSlider.value = sat; lSlider.value = lit;
      render();
    });
    palette.appendChild(chip);
  });
}

function addHistory(hex, h, s, l) {
  colorHistory.unshift({ hex, h, s, l });
  if (colorHistory.length > 10) colorHistory.pop();
  histEl.innerHTML = '';
  colorHistory.forEach(item => {
    const dot = document.createElement('div');
    dot.className = 'history-dot';
    dot.style.background = item.hex;
    dot.title = item.hex;
    dot.addEventListener('click', () => {
      hue = item.h; sat = item.s; lit = item.l;
      hSlider.value = hue; sSlider.value = sat; lSlider.value = lit;
      render(false);
    });
    histEl.appendChild(dot);
  });
}

function render(saveHistory = true) {
  updateCSS();
  hueNum.textContent = hue + '°';
  satNum.textContent = sat + '%';
  litNum.textContent = lit + '%';

  const hex = hslToHex(hue, sat, lit);
  const [r, g, b] = hslToRgb(hue, sat, lit);
  hexVal.textContent = hex;
  rgbVal.textContent = `RGB(${r}, ${g}, ${b})`;

  sSlider.style.background = `linear-gradient(to right, hsl(${hue},0%,${lit}%), hsl(${hue},100%,${lit}%))`;
  lSlider.style.background = `linear-gradient(to right, hsl(${hue},${sat}%,5%), hsl(${hue},${sat}%,50%), hsl(${hue},${sat}%,95%))`;

  buildPalette(hue, sat, lit);
  if (saveHistory) addHistory(hex, hue, sat, lit);
}


hSlider.addEventListener('input', e => { hue = +e.target.value; render(); });
sSlider.addEventListener('input', e => { sat = +e.target.value; render(); });
lSlider.addEventListener('input', e => { lit = +e.target.value; render(); });

document.getElementById('randomBtn').addEventListener('click', () => {
  hue = Math.floor(Math.random() * 360);
  sat = Math.floor(Math.random() * 60) + 40;
  lit = Math.floor(Math.random() * 40) + 35;
  hSlider.value = hue; sSlider.value = sat; lSlider.value = lit;
  render();
});

document.getElementById('copyBtn').addEventListener('click', () => {
  navigator.clipboard.writeText(hexVal.textContent).then(() => {
    const btn = document.getElementById('copyBtn');
    btn.textContent = '✓ Copied!';
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = 'Copy HEX'; btn.classList.remove('copied'); }, 2000);
  });
});


render();