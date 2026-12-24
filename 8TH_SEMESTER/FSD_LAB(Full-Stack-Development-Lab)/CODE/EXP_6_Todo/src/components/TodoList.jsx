import TodoItem from './TodoItem.jsx';

export default function TodoList({ todos, onToggle, onDelete }) {
  if (todos.length === 0) return <p>No tasks here.</p>;
  return (
    <ul>
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo}
                  onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  );
}
