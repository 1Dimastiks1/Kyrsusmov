import VelocityTrack from "../../../components/VelocityTrack.jsx";

export default function Ticker() {
  return (
    <section className="ticker lg" aria-label="Англійські слова">
      <VelocityTrack className="ticker__track">
        <div className="ticker__group">
          <span style={{ "--c": "var(--coral)" }}>Hello</span>
          <i>✦</i>
          <span style={{ "--c": "var(--berry)" }}>Please</span>
          <i>✦</i>
          <span style={{ "--c": "var(--sun-d)" }}>Thank you</span>
          <i>✦</i>
          <span style={{ "--c": "var(--sun-d)" }}>Marmalade</span>
          <i>✦</i>
          <span style={{ "--c": "var(--grass)" }}>Tea time</span>
          <i>✦</i>
          <span style={{ "--c": "var(--coral)" }}>Lovely</span>
          <i>✦</i>
          <span style={{ "--c": "var(--berry)" }}>Brilliant</span>
          <i>✦</i>
          <span style={{ "--c": "var(--grass)" }}>Cheerio</span>
          <i>✦</i>
        </div>
        <div className="ticker__group" aria-hidden="true">
          <span style={{ "--c": "var(--coral)" }}>Hello</span>
          <i>✦</i>
          <span style={{ "--c": "var(--berry)" }}>Please</span>
          <i>✦</i>
          <span style={{ "--c": "var(--sun-d)" }}>Thank you</span>
          <i>✦</i>
          <span style={{ "--c": "var(--sun-d)" }}>Marmalade</span>
          <i>✦</i>
          <span style={{ "--c": "var(--grass)" }}>Tea time</span>
          <i>✦</i>
          <span style={{ "--c": "var(--coral)" }}>Lovely</span>
          <i>✦</i>
          <span style={{ "--c": "var(--berry)" }}>Brilliant</span>
          <i>✦</i>
          <span style={{ "--c": "var(--grass)" }}>Cheerio</span>
          <i>✦</i>
        </div>
      </VelocityTrack>
    </section>
  );
}
