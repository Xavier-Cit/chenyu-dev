// W14：自定义 Hook，只负责复用待办列表的增删改状态逻辑，不负责 localStorage 持久化。
// 每次调用 useTodos 都会建立各自独立的 useState，逻辑复用 ≠ 状态共享。
import { useState } from 'react';
import {
  type TextError,
  type Todo,
  addTodo as addTodoRule,
  checkText,
  createIdGen,
  removeTodo as removeTodoRule,
  toggleTodo as toggleTodoRule,
  updateTodo as updateTodoRule,
} from '../todo';

export type ActionResult = { ok: true } | { ok: false; error: TextError };

export function useTodos(initialTodos: Todo[] = [], idGen?: () => number) {
  const [nextId] = useState<() => number>(() => idGen ?? createIdGen());
  const [todos, setTodos] = useState<Todo[]>(initialTodos);

  function addTodo(raw: string): ActionResult {
    const checked = checkText(raw);
    if (!checked.ok) return checked;
    const id = nextId();
    setTodos((prev) => {
      const res = addTodoRule(prev, checked.text, id);
      return res.ok ? res.todos : prev;
    });
    return { ok: true };
  }

  function toggleTodo(id: number): void {
    setTodos((prev) => toggleTodoRule(prev, id));
  }

  function removeTodo(id: number): void {
    setTodos((prev) => removeTodoRule(prev, id));
  }

  function editTodo(id: number, raw: string): ActionResult {
    const checked = checkText(raw);
    if (!checked.ok) return checked;
    setTodos((prev) => {
      const res = updateTodoRule(prev, id, checked.text);
      return res.ok ? res.todos : prev;
    });
    return { ok: true };
  }

  return { todos, addTodo, toggleTodo, removeTodo, editTodo };
}
