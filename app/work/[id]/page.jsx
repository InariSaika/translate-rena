import { notFound } from "next/navigation";
import { readPortfolio } from "../../../lib/portfolio";

export default async function WorkPage({ params }) {
  const { id } = await params;
  const data = await readPortfolio();
  const work = data.works.find((item) => item.id === id);
  if (!work) notFound();

  const category = data.categories.find((item) => item.id === work.categoryId);

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="返回首页">
          <span>译</span>
          <strong>{data.profile.siteName}</strong>
        </a>
        <nav className="site-nav" aria-label="主导航">
          <a href="/">首页</a>
          {category ? <a href={`/category/${category.id}`}>{category.name}</a> : null}
        </nav>
      </header>

      <main>
        <article className="work-full">
          <p className="eyebrow">{category?.name || "Work"}</p>
          <h1>{work.title}</h1>
          <p className="work-summary">{work.summary}</p>
          <div className="card-meta">
            <span>{work.author}</span>
            {(work.tags || []).map((tag) => (
              <span className="tag" key={tag}>{tag}</span>
            ))}
          </div>

          <div className="parallel-full">
            <section>
              <h2>原文</h2>
              <p>{work.source}</p>
            </section>
            <section>
              <h2>译文</h2>
              <p>{work.translation}</p>
            </section>
          </div>
        </article>
      </main>
    </>
  );
}

export async function generateStaticParams() {
  const data = await readPortfolio();
  return data.works.map((work) => ({ id: work.id }));
}
