// W14：最小演示页（纯内存、不做归档流程、不重写已有组件）。
// 与 TodoPage 各自调用 useTodos，用来验证「复用同一自定义 Hook ≠ 共享同一份 State」。
import { useState } from 'react';
import { type TextError, MAX_LEN } from '../todo';
import { type ActionResult, useTodos } from '../hooks/useTodos';
import { TodoForm } from '../components/TodoForm';
import { TodoList } from '../components/TodoList';

const ADD_ERROR: Record<TextError, string> = {
  empty: '请先写点内容再添加。',
  'too-long': '最多 ' + MAX_LEN + ' 个字。',
};

const EDIT_ERROR: Record<TextError, string> = {
  empty: '内容不能为空，已保留原来的文字。',
  'too-long': '最多 ' + MAX_LEN + ' 个字，已保留原来的文字。',
};

export function ArchivePage() {
  const { todos, addTodo, toggleTodo, removeTodo, editTodo } = useTodos([]);
  const [msg, setMsg] = useState('');

  function report(result: ActionResult, texts: Record<TextError, string>): boolean {
    if (!result.ok) {
      setMsg(texts[result.error]);
      return false;
    }
    setMsg('');
    return true;
  }

  function handleAdd(text: string): boolean {
    return report(addTodo(text), ADD_ERROR);
  }

  function handleEdit(id: number): void {
    const current = todos.find((t) => t.id === id);
    if (!current) return;
    const answer = prompt('修改演示项', current.text);
    if (answer === null) return;
    if (answer.trim() === current.text) return;
    report(editTodo(id, answer), EDIT_ERROR);
  }

  const done = todos.filter((t) => t.completed).length;

  return (
    <section className="page">
      <p className="page-eyebrow">08 · 归档演示</p>
      <h1 className="page-title">归档演示</h1>
      <p className="page-lead">
        纯内存最小演示页：独立调用 useTodos，与 Todo 页状态互不干扰，不写入 localStorage。
      </p>

      <div className="todo">
        <TodoForm onAdd={handleAdd} />
        <p className={msg ? 'todo-msg is-error' : 'todo-msg'} role="status">
          {msg}
        </p>
        <TodoList
          todos={todos}
          onToggle={toggleTodo}
          onDelete={removeTodo}
          onEdit={handleEdit}
        />
        <p className="todo-empty" hidden={todos.length > 0}>
          归档演示区暂无记录，添加一条试试。
        </p>
        <p className="todo-count" aria-live="polite">
          {todos.length ? '共 ' + todos.length + ' 项，已完成 ' + done + ' 项' : ''}
        </p>
      </div>
    </section>
  );
}
