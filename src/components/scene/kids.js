import wideReel from "../../assets/scene/kids-wide.reel?url";
import wideMask from "../../assets/scene/kids-wide-mask.reel?url";
import wideVeil from "../../assets/scene/kids-wide-mask.jpg";
import wideVideo from "../../assets/scene/kids-wide.mp4";
import widePoster from "../../assets/scene/kids-wide.jpg";
import tallReel from "../../assets/scene/kids-tall.reel?url";
import tallMask from "../../assets/scene/kids-tall-mask.reel?url";
import tallVeil from "../../assets/scene/kids-tall-mask.jpg";
import tallVideo from "../../assets/scene/kids-tall.mp4";
import tallPoster from "../../assets/scene/kids-tall.jpg";

export default {
  gate: "comb",
  tint: [1, 0.975, 0.915],
  cover: 0.84,
  stations: {
    hero: [0, 0.1],
    street: [0.14, 0.26],
    corner: [0.38, 0.5],
    door: [0.61, 0.71],
    counter: [0.78, 0.86],
    honey: [0.92, 1],
  },
  wide: { reel: wideReel, video: wideVideo, poster: widePoster, mask: wideMask, veil: wideVeil, gop: 16, aspect: 16 / 9, focus: [0.5, 0.5] },
  tall: { reel: tallReel, video: tallVideo, poster: tallPoster, mask: tallMask, veil: tallVeil, gop: 12, aspect: 0.5, focus: [0.5, 0.6] },
};
