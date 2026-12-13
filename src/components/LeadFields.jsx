import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";

const fail = (message) => ({ type: "error", message });

export default function LeadFields({ form, nameLabel = "Ваше ім'я", childLabel, interests, submit }) {
  const { values, errors, sending, failed, set } = form;
  const phone = location.pathname.includes("paddington") ? ["+380688829988", "(068) 88 299 88"] : ["+380673816438", "(067) 38 164 38"];
  return (
    <div className="lead-fields">
      <TextInput
        label={nameLabel}
        htmlName="name"
        value={values.name}
        onChange={set("name")}
        autoComplete="name"
        autoCapitalize="words"
        size="lg"
        width="100%"
        isRequired
        status={errors.name ? fail("Напишіть, як до вас звертатися") : undefined}
      />
      {childLabel && (
        <TextInput label={childLabel} htmlName="child" value={values.child} onChange={set("child")} size="lg" width="100%" />
      )}
      <TextInput
        label="Телефон"
        type="tel"
        htmlName="phone"
        value={values.phone}
        onChange={set("phone")}
        autoComplete="tel"
        size="lg"
        width="100%"
        isRequired
        status={errors.phone ? fail("Введіть номер повністю: +380 і ще 9 цифр") : undefined}
      />
      {interests ? (
        <Selector label="Що вас цікавить" htmlName="interest" options={interests} value={values.interest} onChange={set("interest")} size="lg" width="100%" />
      ) : (
        <input type="hidden" name="interest" value={values.interest} readOnly />
      )}
      <CheckboxInput
        label="Я даю згоду на обробку персональних даних"
        value={values.consent}
        onChange={set("consent")}
        status={errors.consent ? fail("Без згоди ми не зможемо зателефонувати") : undefined}
      />
      <input className="lead-fields__trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <Button label={submit} type="submit" variant="primary" size="lg" width="100%" isLoading={sending} />
      <p className="lead-fields__fail" role="alert">
        {failed && (
          <>
            Заявку не надіслано. Спробуйте ще раз або зателефонуйте: <a href={`tel:${phone[0]}`}>{phone[1]}</a>
          </>
        )}
      </p>
    </div>
  );
}
