import HeaderShell from "../../../components/HeaderShell.jsx";
import { openModal } from "../../../lib/store.js";

export default function Header() {
  return (
    <HeaderShell
      className="hdr"
      panel={
        <>
          <nav className="hdr__panel-nav" aria-label="Мобільна навігація">
            <a href="#programs">
              <small>01</small>
              Програми
            </a>
            <a href="#languages">
              <small>02</small>
              Мови
            </a>
            <a href="#team">
              <small>03</small>
              Команда
            </a>
            <a href="#pricing">
              <small>04</small>
              Ціни
            </a>
            <a href="#reviews">
              <small>05</small>
              Відгуки
            </a>
            <a href="#contacts">
              <small>06</small>
              Контакти
            </a>
            {" "}
            <a href="./paddington.html" className="is-accent">
              <small>07</small>
              Садочок Paddington ↗
            </a>
          </nav>
          <div className="hdr__panel-foot">
            <a href="tel:+380673816438">(067) 38 164 38</a>
            {" "}
            <a href="tel:+380688829988">(068) 88 299 88</a>
            <button className="pill-btn pill-btn--blue" onClick={openModal("Безкоштовне тестування рівня", "Тестування")}>Безкоштовний тест</button>
          </div>
        </>
      }
    >
      <a href="#top" className="hdr__brand" aria-label="Перші Київські Курси — на головну">
        <span className="hdr__mark">
          <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65c23eeff71caf000fb826c2" alt="" width="40" height="40" />
        </span>
        {" "}
        <span className="hdr__name">
          Перші Київські
          <br />
          Курси
        </span>
      </a>
      <nav className="hdr__nav" aria-label="Основна навігація" data-nav="">
        <a href="#programs">Програми</a>
        <a href="#languages">Мови</a>
        <a href="#team">Команда</a>
        <a href="#pricing">Ціни</a>
        <a href="#reviews">Відгуки</a>
        <a href="#contacts">Контакти</a>
      </nav>
      <div className="hdr__actions">
        <a href="./paddington.html" className="hdr__chip">
          Paddington
        </a>
        <button className="hdr__cta" onClick={openModal("Безкоштовне тестування рівня", "Тестування")} data-magnetic="">Записатися</button>
      </div>
    </HeaderShell>
  );
}
