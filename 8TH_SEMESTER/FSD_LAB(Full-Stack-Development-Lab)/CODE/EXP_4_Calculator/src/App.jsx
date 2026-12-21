import { useState } from 'react';

const KEYS = ['C', '⌫', '%', '÷', '7', '8', '9', '×',
              '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '='];
const OPS = ['+', '-', '×', '÷', '%'];

// Evaluates "a op b op c" with operator precedence, without eval()
function calculate(expr) {
  const tokens = expr.match(/(\d+\.?\d*|\.\d+|[+\-×÷%])/g) || [];
  if (tokens[0] === '-') tokens.unshift('0');
  const stack = [Number(tokens[0])];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const n = Number(tokens[i + 1]);
    if (tokens[i + 1] === undefined) break;
    if (op === '×') stack.push(stack.pop() * n);
    else if (op === '÷') stack.push(stack.pop() / n);
    else if (op === '%') stack.push(stack.pop() % n);
    else stack.push(op === '-' ? -n : n);
  }
  const result = stack.reduce((a, b) => a + b, 0);
  return Number.isFinite(result) ? String(Number(result.toPrecision(12))) : 'Error';
}

export default function App() {
  const [expr, setExpr] = useState('');
  const [history, setHistory] = useState('');

  function press(key) {
    if (key === 'C') { setExpr(''); setHistory(''); return; }
    if (key === '=') {
      if (!expr) return;
      setHistory(expr + ' =');
      setExpr(calculate(expr));
      return;
    }
    setExpr((prev) => {
      const p = prev === 'Error' ? '' : prev;
      if (key === '⌫') return p.slice(0, -1);
      if (OPS.includes(key)) {
        if (!p) return key === '-' ? key : '';
        return OPS.includes(p.slice(-1)) ? p.slice(0, -1) + key : p + key;
      }
      if (key === '.') {
        const current = p.split(/[+\-×÷%]/).pop();
        if (current.includes('.')) return p;
      }
      return p + key;
    });
  }

  return (
    <div className="calc">
      <h1>React Calculator</h1>
      <div className="screen">
        <small>{history}</small>
        <div>{expr || '0'}</div>
      </div>
      <div className="keys">
        {KEYS.map((k) => (
          <button key={k} onClick={() => press(k)}
                  className={k === '=' ? 'eq' : OPS.includes(k) ? 'op' : ''}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
