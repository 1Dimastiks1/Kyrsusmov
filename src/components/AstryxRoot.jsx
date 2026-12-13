import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import ukUA from "@astryxdesign/core/locales/uk-UA.generated.js";
import { Theme } from "@astryxdesign/core/theme";
import { themeModes, themes } from "../astryx-themes.js";

export default function AstryxRoot({ theme, children }) {
  return (
    <InternationalizationProvider locale="uk-UA" messages={{ "uk-UA": ukUA }}>
      <Theme theme={themes[theme]} mode={themeModes[theme]}>
        {children}
      </Theme>
    </InternationalizationProvider>
  );
}
