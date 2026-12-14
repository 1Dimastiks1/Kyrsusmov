import Shell from "../../components/Shell.jsx";
import Modal from "../../components/Modal.jsx";
import Scene from "../../components/scene/Scene.jsx";
import scene from "../../components/scene/kids.js";
import Fly, { SkyGap } from "../../components/Fly.jsx";
import Confetti, { celebrate } from "../../components/Confetti.jsx";
import Preloader from "./sections/Preloader.jsx";
import Header from "./sections/Header.jsx";
import Hero from "./sections/Hero.jsx";
import Ticker from "./sections/Ticker.jsx";
import Words from "./sections/Words.jsx";
import Directions from "./sections/Directions.jsx";
import Ages from "./sections/Ages.jsx";
import Day from "./sections/Day.jsx";
import Perks from "./sections/Perks.jsx";
import Gallery from "./sections/Gallery.jsx";
import Join from "./sections/Join.jsx";
import Price from "./sections/Price.jsx";
import Reviews from "./sections/Reviews.jsx";
import Faq from "./sections/Faq.jsx";
import Contact from "./sections/Contact.jsx";
import Footer from "./sections/Footer.jsx";

export default function KidsApp() {
  return (
    <Shell theme="paddington">
      <Scene scene={scene} />
      <Preloader />
      <Confetti />
      <Header />
      <main id="top">
        <Hero />
        <Ticker />
        <Fly from="left"><Words /></Fly>
        <SkyGap station="street" />
        <Directions />
        <SkyGap station="corner" />
        <Fly from="left"><Ages /></Fly>
        <Day />
        <SkyGap station="door" />
        <Fly from="left"><Perks /></Fly>
        <Fly from="right"><Gallery /></Fly>
        <Fly from="left"><Join /></Fly>
        <SkyGap station="counter" />
        <Fly from="right"><Price /></Fly>
        <Fly from="right"><Reviews /></Fly>
        <Fly from="right"><Faq /></Fly>
        <SkyGap station="honey" />
        <Fly from="left" exit={false}><Contact /></Fly>
      </main>
      <Footer />
      <Modal
        prefix="km"
        eyebrow="Paddington · 2–6 років"
        defaultInterest="Екскурсія"
        defaultTitle="Записатися на екскурсію"
        text="Залиште контакти — розповімо про вільні місця та запросимо познайомитися."
        btnText="Надіслати"
        doneTitle="Hooray!"
        doneText="Заявку прийнято — скоро зателефонуємо."
        onSuccess={celebrate}
      />
    </Shell>
  );
}
