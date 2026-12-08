// @vitest-environment jsdom
// W14 验证：useTodos 状态独立（TodoPage vs ArchivePage）与 React.memo/useCallback/useMemo 重渲染优化
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { App } from '../src/App';
import { TodoPage } from '../src/pages/TodoPage';
import { ThemeProvider } from '../src/theme';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  window.history.pushState({}, '', '/');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('W14 自定义 Hook 状态独立与性能优化', () => {
  it('TodoPage 加任务A、ArchivePage 加任务B，两页状态互不干扰', () => {
    render(<App />);

    // 1. 进入 /todos 添加任务A
    fireEvent.click(screen.getByRole('link', { name: 'Todo' }));
    expect(window.location.pathname).toBe('/todos');
    fireEvent.change(screen.getByLabelText('新的待办'), { target: { value: '任务A' } });
    fireEvent.click(screen.getByRole('button', { name: '添加' }));
    expect(screen.getByRole('button', { name: '任务A' })).toBeTruthy();

    // 2. 切到 /archive：不应出现任务A，添加任务B 后只显示任务B
    fireEvent.click(screen.getByRole('link', { name: 'Archive' }));
    expect(window.location.pathname).toBe('/archive');
    expect(screen.queryByRole('button', { name: '任务A' })).toBeNull();

    fireEvent.change(screen.getByLabelText('新的待办'), { target: { value: '任务B' } });
    fireEvent.click(screen.getByRole('button', { name: '添加' }));
    expect(screen.getByRole('button', { name: '任务B' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '任务A' })).toBeNull();

    // 3. 切回 /todos：只恢复任务A，不出现任务B
    fireEvent.click(screen.getByRole('link', { name: 'Todo' }));
    expect(screen.getByRole('button', { name: '任务A' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '任务B' })).toBeNull();
  });

  it('ArchivePage 纯内存独立状态：不写入 localStorage，也不受 TodoPage 存档影响', () => {
    localStorage.setItem(
      'todos',
      JSON.stringify([{ id: 1, text: '已有存档任务', completed: false }]),
    );
    window.history.pushState({}, '', '/archive');
    render(<App />);

    expect(screen.queryByRole('button', { name: '已有存档任务' })).toBeNull();
    fireEvent.change(screen.getByLabelText('新的待办'), { target: { value: '临时演示项' } });
    fireEvent.click(screen.getByRole('button', { name: '添加' }));
    expect(screen.getByRole('button', { name: '临时演示项' })).toBeTruthy();

    // localStorage 仍只保存原来的 TodoPage 存档，未被 ArchivePage 污染
    const saved = JSON.parse(localStorage.getItem('todos') ?? '[]') as Array<{ text: string }>;
    expect(saved.map((t) => t.text)).toEqual(['已有存档任务']);
  });

  it('memo + useCallback + useMemo 生效：在输入框连续打字不触发已有 TodoItem 重渲染', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    render(
      <ThemeProvider>
        <TodoPage />
      </ThemeProvider>,
    );

    const input = screen.getByLabelText('新的待办');
    const addBtn = screen.getByRole('button', { name: '添加' });

    fireEvent.change(input, { target: { value: '任务A' } });
    fireEvent.click(addBtn);
    fireEvent.change(input, { target: { value: '任务B' } });
    fireEvent.click(addBtn);

    // 清空添加阶段的日志，单独统计连续打字阶段的 TodoItem 渲染次数
    logSpy.mockClear();
    fireEvent.change(input, { target: { value: '测' } });
    fireEvent.change(input, { target: { value: '测试' } });
    fireEvent.change(input, { target: { value: '测试输' } });
    fireEvent.change(input, { target: { value: '测试输入' } });

    const itemRenderCalls = logSpy.mock.calls.filter((c) => c[0] === '[TodoItem render]');
    expect(itemRenderCalls).toHaveLength(0);
  });

  it('新增任务B 时，已有未变化的任务A 不会重复渲染', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    render(
      <ThemeProvider>
        <TodoPage />
      </ThemeProvider>,
    );

    const input = screen.getByLabelText('新的待办');
    const addBtn = screen.getByRole('button', { name: '添加' });

    fireEvent.change(input, { target: { value: '任务A' } });
    fireEvent.click(addBtn);

    logSpy.mockClear();
    fireEvent.change(input, { target: { value: '任务B' } });
    fireEvent.click(addBtn);

    const renderedTexts = logSpy.mock.calls
      .filter((c) => c[0] === '[TodoItem render]')
      .map((c) => c[2]);
    expect(renderedTexts).toEqual(['任务B']);
  });
});
