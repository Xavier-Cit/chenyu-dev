// W14：改用自定义 Hook useTodos 复用增删改逻辑，localStorage 持久化仍留在本页；
// 配合 React.memo(TodoItem)、useTodos 内部 useCallback 与本页 useMemo 减少打字时的无意义重渲染。
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type Filter,
  type TextError,
  MAX_LEN,
  createIdGen,
  filterTodos,
} from '../todo';
import { loadTodos, saveTodos } from '../storage';
import { useTheme } from '../theme';
import { type ActionResult, useTodos } from '../hooks/useTodos';
import { ThemeToggle } from '../components/ThemeToggle';
import { TodoForm } from '../components/TodoForm';
import { TodoFilters } from '../components/TodoFilters';
import { TodoList } from '../components/TodoList';

// Record<TextError, string>：以后 TextError 多一种原因，这里漏写提示会直接编译报错
const ADD_ERROR: Record<TextError, string> = {
  empty: '请先写点内容再添加。',
  'too-long': '最多 ' + MAX_LEN + ' 个字。',
};
const EDIT_ERROR: Record<TextError, string> = {
  empty: '内容不能为空，已保留原来的文字。',
  'too-long': '最多 ' + MAX_LEN + ' 个字，已保留原来的文字。',
};

interface Msg {
  text: string;
  isError: boolean;
}

const NO_MSG: Msg = { text: '', isError: false };

export function TodoPage() {
  // 第二个 Context 消费者：读主题，页面配色交给 <html data-theme> 和 CSS 变量
  const { theme } = useTheme();

  // 只在第一次渲染时读一次存档；newId 在整个组件生命周期里是同一个生成器
  const [newId] = useState(() => createIdGen());
  const [initial] = useState(() => loadTodos(newId));

  const { todos, addTodo, toggleTodo, removeTodo, editTodo } = useTodos(initial.todos, newId);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [msg, setMsg] = useState<Msg>(
    initial.broken ? { text: '之前保存的待办读取失败，已从空白开始。', isError: true } : NO_MSG,
  );

  // 保存最新 todos 引用，让 handleEdit 的 useCallback 无需把 todos 放进依赖数组，避免打字或编辑后破坏 memo
  const todosRef = useRef(todos);
  useEffect(() => {
    todosRef.current = todos;
  }, [todos]);

  // 开发时把 todos 打到控制台，方便核对“页面 = State”（打包上线后不会打印）
  useEffect(() => {
    if (import.meta.env.DEV) console.log('[todos]', todos);
  }, [todos]);

  // 单 Effect 写入：todos 一变就存一次。惰性初始化保证首次渲染时 todos 已经是存档内容，
  // 所以第一次写入写回的是读到的数据，不会用空数组把存档覆盖掉。
  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  // 返回 true 表示改动生效；失败时显示对应提示
  const report = useCallback((result: ActionResult, texts: Record<TextError, string>): boolean => {
    if (!result.ok) {
      setMsg({ text: texts[result.error], isError: true });
      return false;
    }
    setMsg(NO_MSG);
    return true;
  }, []);

  const handleAdd = useCallback(
    (text: string): boolean => report(addTodo(text), ADD_ERROR),
    [addTodo, report],
  );

  const handleEdit = useCallback(
    (id: number): void => {
      const current = todosRef.current.find((t) => t.id === id);
      if (!current) return;
      const answer = prompt('修改待办', current.text);
      if (answer === null) return; // 点了取消
      if (answer.trim() === current.text) return; // 没改动就不保存
      report(editTodo(id, answer), EDIT_ERROR);
    },
    [editTodo, report],
  );

  // 缓存过滤结果：仅在 todos 或 filter 变化时重新过滤，输入打字时复用同一数组引用
  const shown = useMemo(() => filterTodos(todos, filter), [todos, filter]);
  // 简单计数开销极小，不做 useMemo
  const done = todos.filter((t) => t.completed).length;

  return (
    <section className="page">
      <p className="page-eyebrow">07 · 待办清单</p>
      <h1 className="page-title">待办清单</h1>
      <p className="page-lead">数据存在浏览器里。切到首页再回来，靠 localStorage 恢复。</p>

      <div className="todo">
        <div className="todo-toolbar">
          <ThemeToggle />
          <span className="todo-theme">当前主题：{theme === 'light' ? '浅色' : '深色'}</span>
        </div>
        <TodoForm value={draft} onChange={setDraft} onAdd={handleAdd} />
        <TodoFilters filter={filter} onChange={setFilter} />
        <p className={msg.isError ? 'todo-msg is-error' : 'todo-msg'} role="status">
          {msg.text}
        </p>
        <TodoList
          todos={shown}
          onToggle={toggleTodo}
          onDelete={removeTodo}
          onEdit={handleEdit}
        />
        <p className="todo-empty" hidden={shown.length > 0}>
          {todos.length === 0 ? '还没有待办，先写一条试试。' : '这个筛选下没有待办。'}
        </p>
        <p className="todo-count" aria-live="polite">
          {todos.length ? '共 ' + todos.length + ' 项，已完成 ' + done + ' 项' : ''}
        </p>
      </div>
    </section>
  );
}
