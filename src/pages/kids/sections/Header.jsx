import HeaderShell from "../../../components/HeaderShell.jsx";
import { openModal } from "../../../lib/store.js";

export default function Header() {
  return (
    <HeaderShell
      className="hdr hdr--kids"
      panel={
        <>
          <nav className="hdr__panel-nav" aria-label="Мобільна навігація">
            <a href="#directions">
              <small>Platform 1</small>
              Заняття
            </a>
            <a href="#ages">
              <small>Platform 2</small>
              Групи
            </a>
            <a href="#day">
              <small>Platform 3</small>
              Наш день
            </a>
            <a href="#price">
              <small>Platform 4</small>
              Вартість
            </a>
            <a href="#contact">
              <small>Platform 5</small>
              Контакти
            </a>
            {" "}
            <a href="./index.html" className="is-accent">
              <small>←</small>
              Перші Київські Курси
            </a>
          </nav>
          <div className="hdr__panel-foot">
            <a href="tel:+380688829988">(068) 88 299 88</a>
            {" "}
            <a href="https://www.instagram.com/padington_by_1kyivcourses" target="_blank" rel="noopener">@padington_by_1kyivcourses</a>
            <button className="pill-btn pill-btn--red" onClick={openModal("Записатися на екскурсію", "Екскурсія")}>Записатися на екскурсію</button>
          </div>
        </>
      }
    >
      <div className="hdr__start">
        <a href="./index.html" className="hdr__back" aria-label="Перші Київські Курси">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span>Курси</span>
        </a>
        {" "}
        <a href="#top" className="hdr__brand" aria-label="Paddington — на початок">
          <span className="hdr__name hdr__name--serif">Paddington</span>
        </a>
      </div>
      <nav className="hdr__nav" aria-label="Навігація садочка" data-nav="">
        <a href="#directions">Заняття</a>
        <a href="#ages">Групи</a>
        <a href="#day">Наш день</a>
        <a href="#price">Вартість</a>
        <a href="#contact">Контакти</a>
      </nav>
      <div className="hdr__actions">
        <button className="hdr__cta" onClick={openModal("Записатися на екскурсію", "Екскурсія")} data-magnetic="">Екскурсія</button>
      </div>
    </HeaderShell>
  );
}
