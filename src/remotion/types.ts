export type Slide = {
  imageUrl: string;
  text: string;
  durationSec: number;
};

export type TemplateId = "capcut-bold" | "canva-clean" | "news-flash";

export type ShortsProps = {
  slides: Slide[];
  template: TemplateId;
  bgColor: string;
};
