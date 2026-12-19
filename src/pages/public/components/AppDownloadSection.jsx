import { CalendarCheck, MessageCircle, ShieldCheck } from 'lucide-react';
import { StoreLink } from './StoreLink.jsx';
import '../css/AppDownloadSection.css';

const BENEFITS = [
    { Icon: CalendarCheck, text: 'Book trusted pros in minutes' },
    { Icon: MessageCircle, text: 'Chat with your provider' },
    { Icon: ShieldCheck, text: 'Pay safely, all in one place' },
];

const SCREENS = [
    { src: '/images/app2.webp', alt: 'My hustles screen in the Hustle app, listing completed jobs', className: 'is-back' },
    { src: '/images/app1.webp', alt: 'Hustle app home screen showing service providers nearby', className: 'is-front' },
];

export default function AppDownloadSection() {
    return (
        <section className="app-dl" aria-labelledby="app-dl-heading">
            <div className="app-dl-panel">
                <div className="app-dl-copy">
                    <h2 id="app-dl-heading" className="app-dl-heading">
                        Hustle in your <span className="app-dl-accent">pocket</span>
                    </h2>
                    <p className="app-dl-subtitle">
                        Book, chat and pay on the go. Available on Android and iPhone.
                    </p>

                    <ul className="app-dl-benefits">
                        {BENEFITS.map((benefit) => {
                            const BenefitIcon = benefit.Icon;
                            return (
                                <li key={benefit.text}>
                                    <span className="app-dl-benefit-icon"><BenefitIcon size={18} /></span>
                                    {benefit.text}
                                </li>
                            );
                        })}
                    </ul>

                    <div className="app-dl-stores">
                        <StoreLink store="google" />
                        <StoreLink store="apple" />
                    </div>
                </div>

                <div className="app-dl-visual">
                    <div className="app-dl-stage">
                        {SCREENS.map((screen) => (
                            <figure key={screen.src} className={`app-dl-phone ${screen.className}`}>
                                <img
                                    src={screen.src}
                                    alt={screen.alt}
                                    width="483"
                                    height="1080"
                                    loading="lazy"
                                    decoding="async"
                                    className="app-dl-shot"
                                />
                            </figure>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
