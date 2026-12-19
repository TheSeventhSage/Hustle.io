import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import SubHeader from './components/SubHeader'
import { HomePageFooter } from './components/HomePageFooter'
import { formatPublished, useBlogArticle } from './api/content.hooks.js'

const ACTION = 'inline-flex h-12 cursor-pointer items-center rounded-full border-none bg-primary px-6 text-[16px] font-semibold text-white no-underline disabled:opacity-50'
const BODY = 'text-[17px] leading-[1.7] text-text-1 [&_a]:text-primary [&_a]:underline [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:text-[22px] [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-[19px] [&_h3]:font-bold [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6'

function Message({ text, action }) {
    return (
        <div className="py-16 text-center">
            <p className="m-0 text-[17px] text-text-1">{text}</p>
            <div className="mt-5">{action}</div>
        </div>
    )
}

export default function BlogArticlePage() {
    const { slug } = useParams()
    const { data: article, isLoading, isError, error, refetch, isFetching } = useBlogArticle(slug)

    useEffect(() => { window.scrollTo(0, 0) }, [slug])

    let body
    if (isLoading) {
        body = <div className="space-y-4"><div className="h-10 w-3/4 animate-pulse rounded-xl bg-border" /><div className="h-64 animate-pulse rounded-2xl bg-border" /></div>
    } else if ((isError && error?.status === 404) || (!isError && !article)) {
        body = <Message text="This article isn't available." action={<Link to="/blog" className={ACTION}>Back to blog</Link>} />
    } else if (isError) {
        body = <Message text="We couldn't load this article." action={<button type="button" onClick={() => refetch()} disabled={isFetching} className={ACTION}>Try again</button>} />
    } else {
        body = (
            <article>
                {article.category && <p className="m-0 text-[15px] font-semibold text-primary">{article.category}</p>}
                <h1 className="m-0 mt-2 text-[30px] font-black leading-tight tracking-tight text-text-1 sm:text-[40px]">{article.title}</h1>
                <p className="m-0 mt-3 text-[15px] text-text-3">{formatPublished(article.published_at)}</p>
                {article.cover_url && <img src={article.cover_url} alt={article.cover_alt || ''} className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover" />}
                <div className={`mt-8 ${BODY}`} dangerouslySetInnerHTML={{ __html: article.body_html || '' }} />
            </article>
        )
    }

    return (
        <div className="min-h-screen w-full bg-bg">
            <div className="bg-[var(--color-green-dark)]"><SubHeader /></div>
            <main className="mx-auto w-full max-w-[720px] px-4 py-8 sm:py-12">
                <Link to="/blog" className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-[16px] font-semibold text-text-1 no-underline">
                    <ArrowLeft size={20} /> Blog
                </Link>
                {body}
            </main>
            <HomePageFooter />
        </div>
    )
}
