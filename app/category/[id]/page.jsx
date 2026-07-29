import { notFound } from "next/navigation";
import { readPortfolio } from "../../../lib/portfolio";

export default async function CategoryPage({ params }) {
  const { id } = await params;
  const data = await readPortfolio();
  const category = data.categories.find((item) => item.id === id);
  if (!category) notFound();

  const works = data.works
    .filter((work) => work.categoryId === category.id)
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || new Date(b.updatedAt) - new Date(a.updatedAt));

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="返回首页">
          <span>译</span>
          <strong>{data.profile.siteName}</strong>
        </a>
        <nav className="site-nav" aria-label="主导航">
          <a href="/">首页</a>
          <a href="/#about">简介</a>
        </nav>
      </header>

      <main>
        <section className="listing-hero">
          <p className="eyebrow">Category</p>
          <h1>{category.name}</h1>
          <p>{category.description}</p>
        </section>

        <section className="section-band">
          <div className="work-grid">
            {works.map((work) => (
              <a className="work-card" href={`/work/${work.id}`} key={work.id}>
                <div>
                  <div className="card-meta">
                    <span>{category.name}</span>
                    <span>{work.author}</span>
                  </div>
                  <h3>{work.title}</h3>
                  <p>{work.summary}</p>
                </div>
                <div className="parallel-preview">
                  <p>{work.source}</p>
                  <p>{work.translation}</p>
                </div>
                <div className="tag-row">
                  {(work.tags || []).map((tag) => (
                    <span className="tag" key={tag}>{tag}</span>
                  ))}
                </div>
              </a>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

export async function generateStaticParams() {
  const data = await readPortfolio();
  return data.categories.map((category) => ({ id: category.id }));
}
