import wideReel from "../../assets/scene/home-wide.reel?url";
import wideMask from "../../assets/scene/home-wide-mask.reel?url";
import wideVeil from "../../assets/scene/home-wide-mask.jpg";
import wideVideo from "../../assets/scene/home-wide.mp4";
import widePoster from "../../assets/scene/home-wide.jpg";
import tallReel from "../../assets/scene/home-tall.reel?url";
import tallMask from "../../assets/scene/home-tall-mask.reel?url";
import tallVeil from "../../assets/scene/home-tall-mask.jpg";
import tallVideo from "../../assets/scene/home-tall.mp4";
import tallPoster from "../../assets/scene/home-tall.jpg";
import widePal from "../../assets/scene/pal-wide.reel?url";
import wideStill from "../../assets/scene/pal-wide.jpg";
import tallPal from "../../assets/scene/pal-tall.reel?url";
import tallStill from "../../assets/scene/pal-tall.jpg";

export default {
  gate: "drop",
  tint: [1, 1, 1],
  cover: 0.9,
  stations: {
    hero: [0, 0.1],
    bridge: [0.13, 0.22],
    eye: [0.3, 0.39],
    gate: [0.47, 0.56],
    tower: [0.63, 0.7],
    mills: [0.75, 0.82],
    palace: [0.88, 1],
  },
  wide: { reel: wideReel, video: wideVideo, poster: widePoster, mask: wideMask, veil: wideVeil, gop: 16, aspect: 16 / 9, focus: [0.5, 0.5], pal: { reel: widePal, still: wideStill, gop: 8 } },
  tall: { reel: tallReel, video: tallVideo, poster: tallPoster, mask: tallMask, veil: tallVeil, gop: 12, aspect: 0.5, focus: [0.5, 0.4], pal: { reel: tallPal, still: tallStill, gop: 8 } },
};
