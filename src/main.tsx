// React 入口：整个项目只有这一处碰真实 DOM——把 <App /> 挂到 index.html 里预留的 #root 上。
// 路由、主题 Provider 都在 App 里，这里不再关心页面结构。
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
