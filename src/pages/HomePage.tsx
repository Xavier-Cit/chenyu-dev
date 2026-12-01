// 首页：只讲这个项目是什么，并把入口指到 /todos。
// 站内跳转一律用 <Link>（交给 Router 处理，不整页刷新）；外链才用 <a>。
import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <section className="page">
      <p className="page-eyebrow">V4.0 RC · 第 13 周</p>
      <h1 className="page-title">陈屿的待办小站</h1>
      <p className="page-lead">
        这是我从大二下学期开始一路做下来的个人项目。最早只是一个静态的个人简历页，
        后来加了待办清单，再后来迁进 Vite、换成 TypeScript、拆成 React 组件，
        这一周终于把它拆成了真正意义上的「多页面应用」。
      </p>
      <ul className="page-list">
        <li>业务规则全部收在纯函数里（src/todo.ts），组件只负责组合与显示。</li>
        <li>待办数据存在 localStorage，切页、刷新都不丢。</li>
        <li>主题走 Context，浅色 / 深色切换在整站生效。</li>
      </ul>
      <p className="page-actions">
        <Link className="btn btn-primary" to="/todos">
          进入待办清单 →
        </Link>
      </p>
    </section>
  );
}
