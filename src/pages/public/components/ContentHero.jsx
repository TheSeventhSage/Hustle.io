import SubHeader from './SubHeader'

export function ContentHero({ title, subtitle }) {
    return (
        <div className="bg-[var(--color-green-dark)] pb-8">
            <SubHeader />
            <section className="w-full px-[17px]">
                <div className="hero-panel mx-auto flex min-h-[200px] w-full max-w-[calc(100%-34px)] items-center justify-center rounded-3xl bg-[var(--color-mint-light)] px-5 py-10 sm:min-h-[240px]">
                    <div className="text-center">
                        <h1 className="m-0 text-[36px] font-black leading-tight tracking-tight text-[#050505] sm:text-[52px]">{title}</h1>
                        {subtitle && <p className="m-0 mt-3 text-[16px] font-medium text-[#050505]/70 sm:text-[17px]">{subtitle}</p>}
                    </div>
                </div>
            </section>
        </div>
    )
}
