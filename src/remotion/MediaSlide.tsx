import React from "react";
import { Img, OffthreadVideo } from "remotion";

export const MediaSlide: React.FC<{
  imageUrl?: string;
  videoUrl?: string;
  style?: React.CSSProperties;
}> = ({ imageUrl, videoUrl, style }) => {
  const baseStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    ...style,
  };

  if (videoUrl) {
    return <OffthreadVideo src={videoUrl} style={baseStyle} />;
  }
  if (imageUrl) {
    return <Img src={imageUrl} style={baseStyle} />;
  }
  return null;
};
