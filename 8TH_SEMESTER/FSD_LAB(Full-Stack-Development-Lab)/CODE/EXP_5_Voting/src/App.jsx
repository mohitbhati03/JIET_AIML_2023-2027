import { useEffect, useState } from 'react';

const CANDIDATES = ['Aarav', 'Diya', 'Kabir'];

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

export default function App() {
  const [votes, setVotes] = useState(() => load('votes', {}));
  const [voters, setVoters] = useState(() => load('voters', []));
  const [voterId, setVoterId] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    localStorage.setItem('votes', JSON.stringify(votes));
    localStorage.setItem('voters', JSON.stringify(voters));
  }, [votes, voters]);

  const total = Object.values(votes).reduce((a, b) => a + b, 0);
  const top = Math.max(0, ...Object.values(votes));
  const leaders = CANDIDATES.filter((c) => top > 0 && votes[c] === top);

  function vote(candidate) {
    const id = voterId.trim().toUpperCase();
    if (!id) return setMessage('Enter your Voter ID first.');
    if (voters.includes(id)) return setMessage(`${id} has already voted.`);
    setVotes({ ...votes, [candidate]: (votes[candidate] || 0) + 1 });
    setVoters([...voters, id]);
    setMessage(`Vote recorded for ${id}.`);
    setVoterId('');
  }

  function reset() {
    setVotes({}); setVoters([]); setMessage('Election reset.');
  }

  return (
    <main>
      <h1>Class Representative Election</h1>
      <input value={voterId} placeholder="Voter ID (e.g. CS101)"
             onChange={(e) => setVoterId(e.target.value)} />
      <p role="status">{message}</p>

      {CANDIDATES.map((c) => {
        const count = votes[c] || 0;
        const pct = total ? Math.round((count / total) * 100) : 0;
        return (
          <div className="row" key={c}>
            <strong>{c}</strong>
            <div className="bar"><div style={{ width: `${pct}%` }} /></div>
            <span>{count} ({pct}%)</span>
            <button onClick={() => vote(c)}>Vote</button>
          </div>
        );
      })}

      <h3>Total votes: {total}</h3>
      {leaders.length > 0 && (
        <h3>{leaders.length > 1 ? 'Tie between' : 'Leading'}: {leaders.join(', ')}</h3>
      )}
      <button className="reset" onClick={reset}>Reset Election</button>
    </main>
  );
}
