// @vitest-environment jsdom
// W13 路由行为验证：三个路由映射、NavLink 激活态（含 end）、切页恢复与跨页主题保持
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { App } from '../src/App';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  window.history.pushState({}, '', '/');
});

afterEach(() => {
  cleanup();
});

describe('W13 路由映射与跨页行为', () => {
  it('访问 / 渲染 HomePage，且只有首页 NavLink 处于激活态', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: '陈屿的待办小站' })).toBeTruthy();

    const homeLink = screen.getByRole('link', { name: '首页' });
    const todoLink = screen.getByRole('link', { name: 'Todo' });
    expect(homeLink.getAttribute('aria-current')).toBe('page');
    expect(homeLink.className).toContain('is-active');
    expect(todoLink.getAttribute('aria-current')).toBeNull();
    expect(todoLink.className).not.toContain('is-active');
  });

  it('点击 Todo NavLink 切到 /todos，URL 与激活态同步切换（end 生效）', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Todo' }));

    expect(window.location.pathname).toBe('/todos');
    expect(screen.getByRole('heading', { name: '待办清单' })).toBeTruthy();

    const homeLink = screen.getByRole('link', { name: '首页' });
    const todoLink = screen.getByRole('link', { name: 'Todo' });
    expect(todoLink.getAttribute('aria-current')).toBe('page');
    expect(todoLink.className).toContain('is-active');
    expect(homeLink.getAttribute('aria-current')).toBeNull();
    expect(homeLink.className).not.toContain('is-active');
  });

  it('切到首页再返回 /todos：主题跨页保持、待办靠 localStorage 恢复', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Todo' }));

    fireEvent.change(screen.getByLabelText('新的待办'), { target: { value: '任务A' } });
    fireEvent.click(screen.getByRole('button', { name: '添加' }));
    fireEvent.click(screen.getByRole('button', { name: '切到深色' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    fireEvent.click(screen.getByRole('link', { name: '首页' }));
    expect(window.location.pathname).toBe('/');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    fireEvent.click(screen.getByRole('link', { name: /进入待办清单/ }));
    expect(window.location.pathname).toBe('/todos');
    expect(screen.getByRole('button', { name: '任务A' })).toBeTruthy();
    expect(screen.getByText('当前主题：深色')).toBeTruthy();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('访问未知路径命中 path="*" 渲染 NotFoundPage 并可返回首页', () => {
    window.history.pushState({}, '', '/not-found');
    render(<App />);

    expect(screen.getByRole('heading', { name: '这个页面不存在' })).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: /返回首页/ }));
    expect(window.location.pathname).toBe('/');
    expect(screen.getByRole('heading', { name: '陈屿的待办小站' })).toBeTruthy();
  });

  it('在 /todos 模拟刷新（卸载重挂）：仍显示 TodoPage 且待办恢复', () => {
    window.history.pushState({}, '', '/todos');
    const first = render(<App />);

    fireEvent.change(screen.getByLabelText('新的待办'), { target: { value: '任务A' } });
    fireEvent.click(screen.getByRole('button', { name: '添加' }));
    first.unmount();

    expect(window.location.pathname).toBe('/todos');
    render(<App />);
    expect(screen.getByRole('heading', { name: '待办清单' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '任务A' })).toBeTruthy();
  });
});
