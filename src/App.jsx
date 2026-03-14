import { useState } from 'react';
import './index.css';

//port backend
const API_BASE_URL = 'http://localhost:5112/api/todo';

function App() {
  // Single state object
  const [state, setState] = useState({
    todos: [],
    isLoading: false,
    error: null,
    newTaskInput: ''
  });

  // Helper to partially update state
  const updateState = (updates) => {
    setState(prevState => ({ ...prevState, ...updates }));
  };

  // 1. READ: Load Todos
  const loadTodos = async () => {
    updateState({ isLoading: true, error: null });
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('Failed to fetch todos.');
      const data = await response.json();
      updateState({ todos: data, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  // 2. CREATE: Add a new Todo
  const addTodo = async (e) => {
    e.preventDefault();
    if (!state.newTaskInput.trim()) return;

    updateState({ isLoading: true, error: null });

    try {
      const newTodo = { task: state.newTaskInput, isCompleted: false };
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo)
      });

      if (!response.ok) throw new Error('Failed to create todo.');

      const createdTodo = await response.json();

      // Update local state without re-fetching
      updateState({
        todos: [...state.todos, createdTodo],
        newTaskInput: '',
        isLoading: false
      });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };
const deleteTodo = async (id) => {
  updateState({ isLoading: true, error: null });
  try {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete todo.");

    // Remove deleted todo from local state
    updateState({ todos: state.todos.filter(t => t.id !== id), isLoading: false });
  } catch (err) {
    updateState({ error: err.message, isLoading: false });
  }
};
  // 3. UPDATE: Toggle completion
  const toggleCompletion = async (todo) => {
    updateState({ isLoading: true, error: null });

    try {
      const updatedTodo = { ...todo, isCompleted: !todo.isCompleted };

      const response = await fetch(`${API_BASE_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTodo)
      });

      if (!response.ok) throw new Error('Failed to update todo.');

      const updatedTodos = state.todos.map(t =>
        t.id === todo.id ? updatedTodo : t
      );

      updateState({ todos: updatedTodos, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  return (
    <div className="app-container">
      <button onClick={loadTodos} disabled={state.isLoading}>
        {state.isLoading ? 'Loading...' : 'Load Data from API'}
      </button>

      {state.error && <div className="error">{state.error}</div>}

      <form onSubmit={addTodo}>
        <input
          type="text"
          placeholder="Add a new task..."
          value={state.newTaskInput}
          onChange={(e) => updateState({ newTaskInput: e.target.value })}
          disabled={state.isLoading}
        />
        <button type="submit" disabled={state.isLoading}>Add Todo</button>
      </form>

      <ul>
        {state.todos.map((todo) => (
          <li key={todo.id} style={{ textDecoration: todo.isCompleted ? 'line-through' : 'none' }}>
  <input
    type="checkbox"
    checked={todo.isCompleted}
    onChange={() => toggleCompletion(todo)}
    disabled={state.isLoading}
  />
  {todo.task}
  {/* DELETE BUTTON */}
  <button onClick={() => deleteTodo(todo.id)} disabled={state.isLoading}>
    Delete
  </button>
</li>
        ))}
      </ul>
    </div>
  );
}

export default App;