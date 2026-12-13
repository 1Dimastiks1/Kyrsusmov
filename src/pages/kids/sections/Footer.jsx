import FooterShell from "../../../components/FooterShell.jsx";
import Letters from "../../../components/Letters.jsx";
import { openModal, scrollToTop } from "../../../lib/store.js";
import Clock from "../../../components/Clock.jsx";

export default function Footer() {
  return (
    <FooterShell className="ftr ftr--kids">
      <div className="ftr__inner">
        <div className="ftr__city" aria-hidden="true">
          <svg viewBox="0 0 1440 220" preserveAspectRatio="none">
            <path d="M0 220V170h70v-30h40v40h60v-60h30v60h80v-40h50v30h60V90l12-36 12 36v130h26v-70h120v-26h18v26h110v-50l8-14 8 14v100h40V40l10-26 10 26v26h12v154h28v-80h130v-36h24v36h80v-26h60v50h70v-40h68v90z" fill="rgba(42,93,176,.16)" />
            <g fill="#ffd98a" opacity=".55">
              <rect x="1012" y="80" width="6" height="10" />
              <rect x="1026" y="80" width="6" height="10" />
              <rect x="520" y="160" width="6" height="8" />
              <rect x="540" y="160" width="6" height="8" />
              <rect x="1190" y="150" width="6" height="8" />
              <rect x="300" y="170" width="6" height="8" />
            </g>
          </svg>
          <span className="ftr__bus">
            <svg viewBox="0 0 120 70">
              <rect x="2" y="2" width="114" height="56" rx="8" fill="#c8102e" />
              <g fill="#ffe6b3">
                <rect x="28" y="8" width="18" height="16" rx="2" />
                <rect x="50" y="8" width="18" height="16" rx="2" />
                <rect x="72" y="8" width="18" height="16" rx="2" />
                <rect x="94" y="8" width="18" height="16" rx="2" />
                <rect x="36" y="37" width="18" height="14" rx="2" />
                <rect x="58" y="37" width="18" height="14" rx="2" />
                <rect x="80" y="37" width="18" height="14" rx="2" />
                <rect x="6" y="20" width="18" height="16" rx="2" />
              </g>
              <circle cx="26" cy="60" r="9" fill="#111" />
              <circle cx="92" cy="60" r="9" fill="#111" />
            </svg>
          </span>
        </div>
        <div className="container ftr__content">
          <div className="ftr__cta">
            <p className="ftr__kicker">
              <span className="ftr__live" />
              {" "}Next stop — Paddington
            </p>
            <a href="#" className="ftr__big" onClick={openModal("Записатися на безкоштовну екскурсію", "Екскурсія")}>
              {" "}Приходьте{" "}
              <em>на чай</em>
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
              <a href="#directions">Заняття</a>
              <a href="#ages">Групи</a>
              <a href="#day">Наш день</a>
              <a href="#price">Вартість</a>
              <a href="#contact">Контакти</a>
            </div>
            <div className="ftr__col">
              <h4>Контакти</h4>
              <a href="tel:+380688829988" className="ftr__strong">(068) 88 299 88</a>
              {" "}
              <a href="tel:+380673816438" className="ftr__strong">(067) 38 164 38</a>
              {" "}
              <span>Кам'янець-Подільський</span>
            </div>
            <div className="ftr__col">
              <h4>Розклад</h4>
              <span>Ранкова зміна · 9:00–13:00</span>
              {" "}
              <span>Вечірня зміна · 14:00–18:00</span>
              {" "}
              <span className="ftr__clock">
                London ·{" "}
                <Clock tz="Europe/London" />
                {" "}· Київ ·{" "}
                <Clock tz="Europe/Kyiv" />
              </span>
            </div>
            <div className="ftr__col">
              <h4>Ми в мережі</h4>
              <div className="dock" data-dock="">
                <a href="https://www.instagram.com/padington_by_1kyivcourses" target="_blank" rel="noopener" aria-label="Instagram">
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
              </div>
              <a href="./index.html" className="ftr__kids">← Курси для всієї родини</a>
            </div>
          </div>
          <Letters className="ftr__word" text="Paddington" />
          <div className="ftr__bottom">
            <span>
              ©{" "}
              <span>{new Date().getFullYear()}</span>
              {" "}Paddington by Перші Київські Курси
            </span>
            {" "}
            <span>Please look after this bear. Thank you.</span>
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
