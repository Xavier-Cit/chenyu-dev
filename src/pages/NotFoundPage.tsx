// 兜底页：路由表里 path="*" 命中时显示，避免未知地址出现一片空白。
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="page">
      <p className="page-eyebrow">404</p>
      <h1 className="page-title">这个页面不存在</h1>
      <p className="page-lead">
        你访问的地址没有对应的页面。可能是链接写错了，也可能是这个页面还没做出来。
      </p>
      <p className="page-actions">
        <Link className="btn" to="/">
          ← 返回首页
        </Link>
      </p>
    </section>
  );
}
