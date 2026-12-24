export default function FilterBar({ filter, onChange }) {
  return (
    <div className="filters">
      {['All', 'Active', 'Done'].map((f) => (
        <button key={f} className={f === filter ? 'selected' : ''}
                onClick={() => onChange(f)}>
          {f}
        </button>
      ))}
    </div>
  );
}
