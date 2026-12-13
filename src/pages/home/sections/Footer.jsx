import FooterShell from "../../../components/FooterShell.jsx";
import Letters from "../../../components/Letters.jsx";
import { openModal, scrollToTop } from "../../../lib/store.js";
import Clock from "../../../components/Clock.jsx";

export default function Footer() {
  return (
    <FooterShell className="ftr">
      <div className="ftr__inner">
        <div className="ftr__aurora" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="container ftr__content">
          <div className="ftr__cta">
            <p className="ftr__kicker">
              <span className="ftr__live" />
              {" "}Готові заговорити?
            </p>
            <a href="#" className="ftr__big" onClick={openModal("Запис на безкоштовне тестування", "Тестування")}>
              {" "}Почнімо{" "}
              <em>сьогодні</em>
              {" "}
              <span className="ftr__arrow" data-magnetic="">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M7 17L17 7M8 7h9v9" />
                </svg>
              </span>
            </a>
          </div>
          <div className="ftr__grid">
            <div className="ftr__col">
              <h4>Навігація</h4>
              <a href="#programs">Програми</a>
              <a href="#languages">Мови</a>
              <a href="#team">Команда</a>
              <a href="#pricing">Ціни</a>
              <a href="#reviews">Відгуки</a>
              <a href="#contacts">Контакти</a>
            </div>
            <div className="ftr__col">
              <h4>Контакти</h4>
              <a href="tel:+380673816438" className="ftr__strong">(067) 38 164 38</a>
              {" "}
              <a href="tel:+380688829988" className="ftr__strong">(068) 88 299 88</a>
              {" "}
              <a href="mailto:kursymov.kp@gmail.com">kursymov.kp@gmail.com</a>
              {" "}
              <span>вул. Симона Петлюри, 16</span>
            </div>
            <div className="ftr__col">
              <h4>Графік</h4>
              <span>Пн–Пт · 10:00–20:00</span>
              {" "}
              <span>Сб · 10:00–14:00</span>
              {" "}
              <span className="ftr__clock">
                Київ ·{" "}
                <Clock tz="Europe/Kyiv" />
              </span>
            </div>
            <div className="ftr__col">
              <h4>Ми в мережі</h4>
              <div className="dock" data-dock="">
                <a href="https://www.instagram.com/1kyivcourses" target="_blank" rel="noopener" aria-label="Instagram">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                  </svg>
                </a>
                <a href="https://www.facebook.com/1kyivcourses" target="_blank" rel="noopener" aria-label="Facebook">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4a21 21 0 0 0-2.4-.1c-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.6V21z" />
                  </svg>
                </a>
                <a href="https://t.me/firstkyivcourses" target="_blank" rel="noopener" aria-label="Telegram">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.7 4.3 2.9 11.2c-1.2.5-1.2 1.2-.2 1.5l4.6 1.4 1.8 5.4c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.1c.3-1.3-.5-1.8-1.6-1.4zM8.7 13.7l9-5.7c.4-.3.8-.1.5.2l-7.4 6.7-.3 3.2z" />
                  </svg>
                </a>
                <a href="https://www.tiktok.com/@1kyivcourses" target="_blank" rel="noopener" aria-label="TikTok">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16.6 3c.4 2.2 1.8 3.6 4 3.8v3.1a7.4 7.4 0 0 1-4-1.2v6.2a5.9 5.9 0 1 1-5.9-5.9h.6v3.2a2.8 2.8 0 1 0 2.2 2.7V3z" />
                  </svg>
                </a>
                <a href="https://www.youtube.com/channel/UCN10CmwrGdQaoWlQeruTt5w" target="_blank" rel="noopener" aria-label="YouTube">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z" />
                  </svg>
                </a>
              </div>
              <a href="./paddington.html" className="ftr__kids">Садочок Paddington ↗</a>
            </div>
          </div>
          <Letters className="ftr__word" text="Перші Київські" />
          <div className="ftr__bottom">
            <span>
              ©{" "}
              <span>{new Date().getFullYear()}</span>
              {" "}Перші Київські Курси іноземних мов
            </span>
            {" "}
            <span>Кам'янець-Подільський · з 1999 року</span>
            <button className="ftr__top" onClick={scrollToTop} aria-label="Нагору" data-magnetic="">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </FooterShell>
  );
}
