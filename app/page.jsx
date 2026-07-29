import { readPortfolio } from "../lib/portfolio";

function countWords(text = "") {
  const compact = text.replace(/\s+/g, "");
  const cjk = compact.match(/[\u4e00-\u9fff]/g)?.length || 0;
  const latin = text.match(/[A-Za-z0-9]+/g)?.length || 0;
  return cjk + latin;
}

export default async function HomePage() {
  const data = await readPortfolio();
  const { profile, categories, works } = data;
  const categoryMap = Object.fromEntries(categories.map((category) => [category.id, category]));
  const words = works.reduce((sum, work) => sum + countWords(work.translation), 0);
  const featured = [...works].sort(
    (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || new Date(b.updatedAt) - new Date(a.updatedAt)
  );

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="返回首页">
          <span>译</span>
          <strong>{profile.siteName}</strong>
        </a>
        <nav className="site-nav" aria-label="主导航">
          <a href="#works">作品</a>
          <a href="#about">简介</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">{profile.kicker}</p>
            <h1>{profile.headline}</h1>
            <p>{profile.intro}</p>
            <div className="hero-actions">
              <a className="primary-link" href="#works">查看作品</a>
              <a href="#about">联系与说明</a>
            </div>
          </div>
          <div className="hero-panel" aria-label="作品统计">
            <div>
              <strong>{works.length}</strong>
              <span>公开作品</span>
            </div>
            <div>
              <strong>{categories.length}</strong>
              <span>作品分类</span>
            </div>
            <div>
              <strong>{words.toLocaleString("zh-CN")}</strong>
              <span>译文字数</span>
            </div>
          </div>
        </section>

        <section className="section-band" id="works">
          <div className="section-head">
            <div>
              <p className="eyebrow">Selected Work</p>
              <h2>作品</h2>
            </div>
            <div className="category-tabs" aria-label="作品分类">
              {categories.map((category) => (
                <a key={category.id} href={`/category/${category.id}`}>{category.name}</a>
              ))}
            </div>
          </div>

          {categories.map((category) => {
            const categoryWorks = featured.filter((work) => work.categoryId === category.id).slice(0, 3);
            if (!categoryWorks.length) return null;
            return (
              <section className="category-section" id={category.id} key={category.id}>
                <div className="category-heading">
                  <div>
                    <h3>{category.name}</h3>
                    <p>{category.description}</p>
                  </div>
                  <a href={`/category/${category.id}`}>查看全部</a>
                </div>
                <div className="work-grid">
                  {categoryWorks.map((work) => (
                    <a className="work-card" href={`/work/${work.id}`} key={work.id}>
                      <div>
                        <div className="card-meta">
                          <span>{categoryMap[work.categoryId]?.name || "未分类"}</span>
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
            );
          })}
        </section>

        <section className="about-section" id="about">
          <div>
            <p className="eyebrow">About</p>
            <h2>{profile.aboutTitle}</h2>
          </div>
          <div className="about-copy">
            <p>{profile.aboutText}</p>
            <dl>
              {Object.entries(profile.facts || {}).map(([key, value]) => (
                <div className="fact-row" key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
    </>
  );
}
