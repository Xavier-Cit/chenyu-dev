// 应用根组件：路由表就写在这里（四个路由，不抽 routes.tsx —— 抽出去只是多一层文件）。
//
// 两条硬约束：
// 1. ThemeProvider 在 Routes 外层。它在路由切换时不重新挂载，主题状态才不会被重置。
// 2. 导航栏在 BrowserRouter 内部，用 NavLink（它自带 isActive），不用 <a>：
//    <a> 会整页刷新，组件树被卸载，内存里的状态全丢。
import { BrowserRouter, NavLink, Route, Routes, type NavLinkRenderProps } from 'react-router-dom';
import { ThemeProvider } from './theme';
import { HomePage } from './pages/HomePage';
import { TodoPage } from './pages/TodoPage';
import { ArchivePage } from './pages/ArchivePage';
import { NotFoundPage } from './pages/NotFoundPage';

// 当前页高亮：只认 NavLink 给的 isActive，判断逻辑不散落在 JSX 里
function navClass({ isActive }: NavLinkRenderProps): string {
  return isActive ? 'app-nav-link is-active' : 'app-nav-link';
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <nav className="app-nav" aria-label="主导航">
          {/* end：只有路径完全等于 / 才算激活，否则进 /todos 时首页也会亮 */}
          <NavLink to="/" end className={navClass}>
            首页
          </NavLink>
          <NavLink to="/todos" className={navClass}>
            Todo
          </NavLink>
          <NavLink to="/archive" className={navClass}>
            Archive
          </NavLink>
        </nav>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/todos" element={<TodoPage />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </BrowserRouter>
    </ThemeProvider>
  );
}
