import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const API_URL = "http://127.0.0.1:8000";

  // Fetch all todos
  const fetchTodos = async () => {
    const response = await axios.get(`${API_URL}/todos/`);
    setTodos(response.data);
  };

  // Add or Update todo
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return alert("Title required!");

    if (editingId) {
      // Update existing todo
      await axios.put(`${API_URL}/todos/${editingId}`, {
        title,
        description,
      });
      setEditingId(null);
    } else {
      // Add new todo
      await axios.post(`${API_URL}/todos/`, {
        title,
        description,
        completed: false,
      });
    }

    setTitle("");
    setDescription("");
    fetchTodos();
  };

  // Delete todo
  const deleteTodo = async (id) => {
    await axios.delete(`${API_URL}/todos/${id}`);
    fetchTodos();
  };

  // Toggle completed
  const toggleComplete = async (todo) => {
    await axios.put(`${API_URL}/todos/${todo.id}`, {
      completed: !todo.completed,
    });
    fetchTodos();
  };

  // Start editing
  const startEditing = (todo) => {
    setTitle(todo.title);
    setDescription(todo.description);
    setEditingId(todo.id);
  };

  // Filter todos by search term
  const filteredTodos = todos.filter(
    (todo) =>
      todo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      todo.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    fetchTodos();
  }, []);

  return (
    <div className="container">
      <h2>✅ To-Do App</h2>

      {/* Search Input */}
      <input
        type="text"
        placeholder="Search todos..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="search-input"
      />

      {/* Add/Edit Form */}
      <form className="todo-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Todo title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button type="submit">{editingId ? "Update Todo ✏️" : "Add Todo ➕"}</button>
      </form>

      {/* Todo List */}
      {filteredTodos.map((todo) => 
      (
        <div className="todo-item" key={todo.id}>
          <div className="todo-left">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleComplete(todo)}
            />
            <div>
              <h4 className={todo.completed ? "completed" : ""}>{todo.title}</h4>
              <p className={todo.completed ? "completed" : ""}>
                {todo.description}
              </p>
            </div>
          </div>
          <div className="todo-right">
            <button className="edit-btn" onClick={() => startEditing(todo)}>✏️</button>
            <button className="delete-btn" onClick={() => deleteTodo(todo.id)}>🗑</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default App;
 