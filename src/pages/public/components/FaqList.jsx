import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function FaqList({ items, firstOpen = false }) {
    const [openId, setOpenId] = useState(firstOpen ? items[0]?.id ?? null : null)

    return (
        <ul className="m-0 list-none divide-y divide-border rounded-2xl border border-border bg-surface p-0">
            {items.map((item) => {
                const isOpen = openId === item.id
                return (
                    <li key={item.id}>
                        <button
                            type="button"
                            onClick={() => setOpenId(isOpen ? null : item.id)}
                            aria-expanded={isOpen}
                            className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 border-none bg-transparent px-5 py-4 text-left text-[17px] font-semibold text-text-1"
                        >
                            <span>{item.question}</span>
                            <ChevronDown size={20} className={`shrink-0 text-text-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isOpen && <p className="m-0 whitespace-pre-line px-5 pb-5 text-[16px] leading-relaxed text-text-3">{item.answer}</p>}
                    </li>
                )
            })}
        </ul>
    )
}
