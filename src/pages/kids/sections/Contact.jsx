import LeadForm from "../../../components/LeadForm.jsx";
import { celebrate } from "../../../components/Confetti.jsx";

export default function Contact() {
  return (
    <section className="contact" id="contact">
      <div className="container">
        <div className="contact__card lg">
          <div className="contact__text" data-mist="">
            <div className="ptag" aria-hidden="true">
              <span className="ptag__hole" />
              <b>Please look after this little one.</b>
              <span>Thank you.</span>
              <small>— і ми подбаємо 💙</small>
            </div>
            <h2>Приходьте знайомитися!</h2>
            <p>Залиште номер — зателефонуємо, розповімо про вільні місця й запросимо на екскурсію.</p>
            <div className="contact__lines">
              <a href="tel:+380688829988">(068) 88 299 88</a>
              {" "}
              <a href="tel:+380673816438">(067) 38 164 38</a>
              {" "}
              <a href="https://www.instagram.com/padington_by_1kyivcourses" target="_blank" rel="noopener">@padington_by_1kyivcourses ↗</a>
            </div>
            <p className="contact__addr">Локації в Кам'янці-Подільському: вул. Симона Петлюри, 16 · вул. Героїв Маріуполя, 4-м · вул. Данила Галицького, 3-А</p>
          </div>
          <LeadForm
            className="contact__form plate"
            okClass="contact__ok"
            ok="Ура! 🎉 Ми зателефонуємо найближчим часом."
            onSuccess={celebrate}
            interest="Paddington"
            fields={{ nameLabel: "Ім'я мами чи тата", childLabel: "Вік малюка", submit: "Хочу на екскурсію" }}
          />
        </div>
      </div>
    </section>
  );
}
