import VelocityTrack from "../../../components/VelocityTrack.jsx";

export default function Marquee() {
  return (
    <section className="marquee lg" id="marquee" aria-label="Привітання різними мовами">
      <VelocityTrack className="marquee__track">
        <div className="marquee__group">
          <span>Hello</span>
          <i>✦</i>
          <span className="serif">Guten Tag</span>
          <i>✦</i>
          <span>Dzień dobry</span>
          <i>✦</i>
          <span className="serif">Buongiorno</span>
          <i>✦</i>
          <span>¡Hola!</span>
          <i>✦</i>
          <span className="serif">你好</span>
          <i>✦</i>
          <span>Привіт</span>
          <i>✦</i>
        </div>
        <div className="marquee__group" aria-hidden="true">
          <span>Hello</span>
          <i>✦</i>
          <span className="serif">Guten Tag</span>
          <i>✦</i>
          <span>Dzień dobry</span>
          <i>✦</i>
          <span className="serif">Buongiorno</span>
          <i>✦</i>
          <span>¡Hola!</span>
          <i>✦</i>
          <span className="serif">你好</span>
          <i>✦</i>
          <span>Привіт</span>
          <i>✦</i>
        </div>
      </VelocityTrack>
    </section>
  );
}
