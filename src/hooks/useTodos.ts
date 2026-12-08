// W14：自定义 Hook，只负责复用待办列表的增删改状态逻辑，不负责 localStorage 持久化。
// useCallback 放在 Hook 内部（页面拿不到 setTodos），配合函数式更新保证回调引用稳定。
import { useCallback, useState } from 'react';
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

  const addTodo = useCallback(
    (raw: string): ActionResult => {
      const checked = checkText(raw);
      if (!checked.ok) return checked;
      const id = nextId();
      setTodos((prev) => {
        const res = addTodoRule(prev, checked.text, id);
        return res.ok ? res.todos : prev;
      });
      return { ok: true };
    },
    [nextId],
  );

  const toggleTodo = useCallback((id: number): void => {
    setTodos((prev) => toggleTodoRule(prev, id));
  }, []);

  const removeTodo = useCallback((id: number): void => {
    setTodos((prev) => removeTodoRule(prev, id));
  }, []);

  const editTodo = useCallback((id: number, raw: string): ActionResult => {
    const checked = checkText(raw);
    if (!checked.ok) return checked;
    setTodos((prev) => {
      const res = updateTodoRule(prev, id, checked.text);
      return res.ok ? res.todos : prev;
    });
    return { ok: true };
  }, []);

  return { todos, addTodo, toggleTodo, removeTodo, editTodo };
}
