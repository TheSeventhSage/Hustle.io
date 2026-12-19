import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { ContentHero } from './components/ContentHero'
import { FaqList } from './components/FaqList'
import { HomePageFooter } from './components/HomePageFooter'
import { useFaq } from './api/content.hooks.js'

function Message({ text, action }) {
    return (
        <div className="py-16 text-center">
            <p className="m-0 text-[17px] text-text-1">{text}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    )
}

const ACTION = 'inline-flex h-12 cursor-pointer items-center rounded-full border-none bg-primary px-6 text-[16px] font-semibold text-white no-underline'

export default function FaqPage() {
    const { data: faq, isLoading, isError, error, refetch, isFetching } = useFaq()
    const [query, setQuery] = useState('')
    const items = useMemo(() => faq?.items ?? [], [faq])

    const shown = useMemo(() => {
        const term = query.trim().toLowerCase()
        if (!term) return items
        return items.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(term))
    }, [items, query])

    let body
    if (isLoading) {
        body = <div className="space-y-3">{[0, 1, 2, 3].map((key) => <div key={key} className="h-14 animate-pulse rounded-2xl bg-border" />)}</div>
    } else if (isError && error?.status === 404) {
        body = <Message text="No FAQ is published yet." action={<Link to="/contact" className={ACTION}>Contact us</Link>} />
    } else if (isError) {
        body = <Message text="We couldn't load the FAQ." action={<button type="button" onClick={() => refetch()} disabled={isFetching} className={ACTION}>Try again</button>} />
    } else if (items.length) {
        body = (
            <>
                <label className="relative mb-6 block">
                    <span className="sr-only">Search questions</span>
                    <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-3" />
                    <input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search questions"
                        className="h-12 w-full rounded-full border border-border bg-surface pl-12 pr-4 text-[16px] text-text-1 outline-none focus:border-primary"
                    />
                </label>
                {shown.length
                    ? <FaqList key={query ? 'search' : 'all'} items={shown} firstOpen={!query} />
                    : <Message text="No questions match your search." action={<button type="button" onClick={() => setQuery('')} className={ACTION}>Clear search</button>} />}
            </>
        )
    } else if (faq?.legacy_body_text) {
        body = <p className="m-0 whitespace-pre-line text-[16px] leading-relaxed text-text-1">{faq.legacy_body_text}</p>
    } else {
        body = <Message text="No questions yet." action={<Link to="/contact" className={ACTION}>Contact us</Link>} />
    }

    return (
        <div className="min-h-screen w-full bg-bg">
            <ContentHero title={faq?.title || 'Frequently asked questions'} />
            <main className="mx-auto w-full max-w-[760px] px-4 py-10 sm:py-14">{body}</main>
            <HomePageFooter />
        </div>
    )
}
