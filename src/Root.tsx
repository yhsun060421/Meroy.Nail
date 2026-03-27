import React from 'react';
import { Composition } from 'remotion';
import MyComposition from './Composition';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MeroyNailPromo"
      component={MyComposition}
      durationInFrames={1020}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

export default RemotionRoot;