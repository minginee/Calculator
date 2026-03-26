let current = '0';
let expression = '';
let justCalculated = false;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  if (type === 'operator') {
    osc.frequency.value = 520;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.12);
  } else if (type === 'equals') {
    osc.frequency.setValueAtTime(520, audioCtx.currentTime);
    osc.frequency.setValueAtTime(660, audioCtx.currentTime + 0.07);
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.2);
  } else {
    osc.frequency.value = 440;
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  }
}

const resultEl = document.getElementById('result');
const expressionEl = document.getElementById('expression');

function updateDisplay() {
  resultEl.textContent = current;
}

function append(digit) {
  playSound('digit');
  if (justCalculated) {
    current = digit;
    expression = '';
    justCalculated = false;
  } else {
    current = current === '0' ? digit : current + digit;
  }
  updateDisplay();
}

function appendDot() {
  playSound('digit');
  if (justCalculated) {
    current = '0.';
    expression = '';
    justCalculated = false;
  } else if (!current.includes('.')) {
    current += '.';
  }
  updateDisplay();
}

function appendOp(op) {
  playSound('operator');
  justCalculated = false;
  expression = (expression ? expression : current) + ' ' + op + ' ';
  current = '0';
  expressionEl.textContent = expression;
  updateDisplay();
}

function calculate() {
  playSound('equals');
  if (!expression) return;
  const full = expression + current;
  expressionEl.textContent = full + ' =';
  try {
    const res = Function('"use strict"; return (' + full + ')')();
    current = parseFloat(res.toPrecision(12)).toString();
  } catch {
    current = 'Error';
  }
  expression = '';
  justCalculated = true;
  updateDisplay();
}

function clearAll() {
  playSound('operator');
  current = '0';
  expression = '';
  justCalculated = false;
  expressionEl.textContent = '';
  updateDisplay();
}

function toggleSign() {
  playSound('digit');
  if (current !== '0') {
    current = current.startsWith('-') ? current.slice(1) : '-' + current;
    updateDisplay();
  }
}

function percent() {
  playSound('digit');
  current = (parseFloat(current) / 100).toString();
  updateDisplay();
}

document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') append(e.key);
  else if (e.key === '.') appendDot();
  else if (e.key === '+') appendOp('+');
  else if (e.key === '-') appendOp('-');
  else if (e.key === '*') appendOp('*');
  else if (e.key === '/') { e.preventDefault(); appendOp('/'); }
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Escape') clearAll();
  else if (e.key === 'Backspace') {
    playSound('digit');
    current = current.length > 1 ? current.slice(0, -1) : '0';
    updateDisplay();
  }
});
