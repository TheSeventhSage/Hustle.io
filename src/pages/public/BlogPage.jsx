import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { ContentHero } from './components/ContentHero'
import { HomePageFooter } from './components/HomePageFooter'
import { formatPublished, useBlogArticles } from './api/content.hooks.js'

const PER_PAGE = 12
const ACTION = 'inline-flex h-12 cursor-pointer items-center rounded-full border-none bg-primary px-6 text-[16px] font-semibold text-white no-underline disabled:opacity-50'
const PAGER = 'inline-flex h-12 cursor-pointer items-center rounded-full border border-border bg-surface px-5 text-[16px] font-semibold text-text-1 disabled:cursor-default disabled:opacity-40'

function Message({ text, action }) {
    return (
        <div className="py-16 text-center">
            <p className="m-0 text-[17px] text-text-1">{text}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    )
}

function ArticleCard({ article }) {
    return (
        <Link to={`/blog/${encodeURIComponent(article.slug)}`} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface text-inherit no-underline">
            {article.cover_url && <img src={article.cover_url} alt={article.cover_alt || ''} loading="lazy" className="aspect-[16/9] w-full object-cover" />}
            <div className="flex flex-1 flex-col p-5">
                {article.category && <p className="m-0 text-[14px] font-semibold text-primary">{article.category}</p>}
                <h2 className="m-0 mt-1 text-[19px] font-bold leading-snug text-text-1 group-hover:underline">{article.title}</h2>
                {article.excerpt && <p className="m-0 mt-2 text-[16px] leading-relaxed text-text-3">{article.excerpt}</p>}
                <p className="m-0 mt-auto pt-4 text-[14px] text-text-3">{formatPublished(article.published_at)}</p>
            </div>
        </Link>
    )
}

export default function BlogPage() {
    const [params, setParams] = useSearchParams()
    const page = Math.max(1, Number(params.get('page')) || 1)
    const category = params.get('category') || ''
    const q = params.get('q') || ''
    const [search, setSearch] = useState(q)

    const { data, isLoading, isError, error, refetch, isFetching } = useBlogArticles({ page, perPage: PER_PAGE, category, q })

    const update = (changes) => {
        const next = { page, category, q, ...changes }
        const entries = Object.entries(next).filter(([key, value]) => value && !(key === 'page' && value === 1))
        setParams(Object.fromEntries(entries))
    }

    useEffect(() => {
        if (search.trim() === q) return undefined
        const timer = setTimeout(() => update({ q: search.trim(), page: 1 }), 400)
        return () => clearTimeout(timer)
    })

    useEffect(() => { window.scrollTo(0, 0) }, [page])

    const items = data?.items ?? []
    const categories = data?.categories ?? []
    const totalPages = data?.meta?.total_pages ?? 1
    const isFiltered = Boolean(category || q)
    const clearFilters = () => { setSearch(''); setParams({}) }

    let body
    if (isLoading) {
        body = <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((key) => <div key={key} className="h-64 animate-pulse rounded-2xl bg-border" />)}</div>
    } else if (isError && error?.status === 422) {
        body = <Message text="That filter isn't valid." action={<button type="button" onClick={clearFilters} className={ACTION}>Show all articles</button>} />
    } else if (isError) {
        body = <Message text="We couldn't load the blog." action={<button type="button" onClick={() => refetch()} disabled={isFetching} className={ACTION}>Try again</button>} />
    } else if (!items.length) {
        body = isFiltered
            ? <Message text="No articles match your search." action={<button type="button" onClick={clearFilters} className={ACTION}>Clear filters</button>} />
            : <Message text="No articles yet. Check back soon." />
    } else {
        body = (
            <>
                <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${isFetching ? 'opacity-60' : ''}`}>
                    {items.map((article) => <ArticleCard key={article.slug} article={article} />)}
                </div>
                {totalPages > 1 && (
                    <nav aria-label="Pages" className="mt-10 flex items-center justify-between gap-4">
                        <button type="button" onClick={() => update({ page: page - 1 })} disabled={page <= 1} className={PAGER}>Previous</button>
                        <span className="text-[16px] text-text-3">Page {page} of {totalPages}</span>
                        <button type="button" onClick={() => update({ page: page + 1 })} disabled={page >= totalPages} className={PAGER}>Next</button>
                    </nav>
                )}
            </>
        )
    }

    return (
        <div className="min-h-screen w-full bg-bg">
            <ContentHero title="Blog" subtitle="Tips and news from Hustle." />
            <main className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:py-14">
                <label className="relative block max-w-[480px]">
                    <span className="sr-only">Search articles</span>
                    <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-3" />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search articles"
                        className="h-12 w-full rounded-full border border-border bg-surface pl-12 pr-4 text-[16px] text-text-1 outline-none focus:border-primary"
                    />
                </label>

                {categories.length > 0 && (
                    <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Categories">
                        {['', ...categories].map((name) => (
                            <button
                                key={name || 'all'}
                                type="button"
                                onClick={() => update({ category: name, page: 1 })}
                                aria-pressed={category === name}
                                className={`h-11 shrink-0 cursor-pointer rounded-full border px-4 text-[15px] font-semibold ${category === name ? 'border-primary bg-primary text-white' : 'border-border bg-surface text-text-1'}`}
                            >
                                {name || 'All'}
                            </button>
                        ))}
                    </div>
                )}

                <div className="mt-8">{body}</div>
            </main>
            <HomePageFooter />
        </div>
    )
}
