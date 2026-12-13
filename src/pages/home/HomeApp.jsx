import Shell from "../../components/Shell.jsx";
import Modal from "../../components/Modal.jsx";
import Scene from "../../components/scene/Scene.jsx";
import scene from "../../components/scene/home.js";
import Fly, { SkyGap } from "../../components/Fly.jsx";
import Preloader from "./sections/Preloader.jsx";
import Header from "./sections/Header.jsx";
import Hero from "./sections/Hero.jsx";
import Marquee from "./sections/Marquee.jsx";
import Stats from "./sections/Stats.jsx";
import Programs from "./sections/Programs.jsx";
import Path from "./sections/Path.jsx";
import Languages from "./sections/Languages.jsx";
import Why from "./sections/Why.jsx";
import Life from "./sections/Life.jsx";
import Team from "./sections/Team.jsx";
import Pricing from "./sections/Pricing.jsx";
import Steps from "./sections/Steps.jsx";
import Paddington from "./sections/Paddington.jsx";
import Reviews from "./sections/Reviews.jsx";
import Faq from "./sections/Faq.jsx";
import Contacts from "./sections/Contacts.jsx";
import Footer from "./sections/Footer.jsx";

export default function HomeApp() {
  return (
    <Shell theme="sky">
      <Scene scene={scene} />
      <Preloader />
      <Header />
      <main id="top">
        <Hero />
        <Fly from="center"><Marquee /></Fly>
        <Fly from="right"><Stats /></Fly>
        <SkyGap station="bridge" />
        <Fly from="left"><Programs /></Fly>
        <Fly from="right"><Path /></Fly>
        <SkyGap station="eye" />
        <Languages />
        <Fly from="left"><Why /></Fly>
        <Fly from="right"><Life /></Fly>
        <SkyGap station="gate" />
        <Fly from="left"><Team /></Fly>
        <Fly from="right"><Pricing /></Fly>
        <SkyGap station="tower" />
        <Fly from="left"><Steps /></Fly>
        <Fly from="right"><Paddington /></Fly>
        <SkyGap station="mills" />
        <Fly from="left"><Reviews /></Fly>
        <Fly from="right"><Faq /></Fly>
        <SkyGap station="palace" />
        <Fly from="left" exit={false}><Contacts /></Fly>
      </main>
      <Footer />
      <Modal
        prefix="m"
        eyebrow="Безкоштовно · 15 хвилин"
        defaultTitle="Записатися на консультацію"
        text="Залиште контакти — менеджер зателефонує, відповість на питання та підбере зручний час."
        btnText="Надіслати заявку"
        doneTitle="Дякуємо!"
        doneText={
          <>
            Заявку прийнято. Ми зателефонуємо найближчим часом, а поки — загляньте в наш{" "}
            <a href="https://www.instagram.com/1kyivcourses" target="_blank" rel="noopener"><u>Instagram</u></a>.
          </>
        }
      />
    </Shell>
  );
}
