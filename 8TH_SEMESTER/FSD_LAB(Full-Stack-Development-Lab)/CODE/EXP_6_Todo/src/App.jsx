import { useEffect, useState } from 'react';
import TodoForm from './components/TodoForm.jsx';
import TodoList from './components/TodoList.jsx';
import FilterBar from './components/FilterBar.jsx';

function loadTodos() {
  try { return JSON.parse(localStorage.getItem('todos')) ?? []; }
  catch { return []; }
}

export default function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (text) =>
    setTodos([...todos, { id: Date.now(), text, done: false }]);
  const toggleTodo = (id) =>
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const deleteTodo = (id) => setTodos(todos.filter((t) => t.id !== id));

  const visible = todos.filter((t) =>
    filter === 'All' ? true : filter === 'Done' ? t.done : !t.done);

  return (
    <main>
      <h1>My TODO App</h1>
      <TodoForm onAdd={addTodo} />
      <FilterBar filter={filter} onChange={setFilter} />
      <TodoList todos={visible} onToggle={toggleTodo} onDelete={deleteTodo} />
      <p>{todos.filter((t) => !t.done).length} task(s) pending</p>
    </main>
  );
}
