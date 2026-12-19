import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useFaq } from '../api/content.hooks.js';
import '../css/FAQSection.css';

const PREVIEW_COUNT = 5;

const FAQSection = () => {
    const { data: faq } = useFaq();
    const items = faq?.items ?? [];
    const [openId, setOpenId] = useState('first');

    if (!items.length) return null;

    const preview = items.slice(0, PREVIEW_COUNT);

    return (
        <section className="faq-section">
            <div className="faq-container">
                <h2 className="faq-heading">
                    <span className="heading-white">Faqs <br /> - Everything</span>{' '}
                    <span className="heading-orange">You Need to Know</span>
                </h2>

                <div className="faq-content-layout">
                    <div className="faq-illustration">
                        <img src="/images/home/faq.webp" alt="FAQ Illustration" />
                    </div>

                    <div className="faq-accordion">
                        {preview.map((item, index) => {
                            const isOpen = openId === 'first' ? index === 0 : openId === item.id;
                            return (
                                <div key={item.id} className={`faq-item ${isOpen ? 'open' : ''}`}>
                                    <button
                                        className="faq-header"
                                        onClick={() => setOpenId(isOpen ? null : item.id)}
                                        aria-expanded={isOpen}
                                    >
                                        <span className="faq-question">{item.question}</span>
                                        {isOpen ? (
                                            <ChevronUp size={20} className="faq-chevron" />
                                        ) : (
                                            <ChevronDown size={20} className="faq-chevron" />
                                        )}
                                    </button>
                                    {isOpen && (
                                        <div className="faq-answer">
                                            <p className="whitespace-pre-line">{item.answer}</p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        <Link to="/faq" className="faq-see-all">See all questions</Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default FAQSection;
