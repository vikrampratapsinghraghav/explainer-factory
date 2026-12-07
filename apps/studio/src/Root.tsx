import { Composition } from 'remotion';
import { BrandAvatar, HighlightCover, type HighlightCoverProps } from './brand/BrandAssets';
import { Episode, episodeDuration, type EpisodeProps } from './Episode';
import { sampleEpisode } from './fixtures/sampleEpisode';
import { KitDiagram, KitSheet } from './kit/KitSheet';
import { tokens } from './theme/tokens';

const { width, height, fps } = tokens.video;

export const Root = () => (
  <>
    <Composition
      id="Episode"
      component={Episode}
      width={width}
      height={height}
      fps={fps}
      durationInFrames={episodeDuration(sampleEpisode)}
      defaultProps={sampleEpisode}
      calculateMetadata={({ props }: { props: EpisodeProps }) => ({
        durationInFrames: episodeDuration(props),
      })}
    />
    <Composition
      id="KitSheet"
      component={KitSheet}
      width={width}
      height={height}
      fps={fps}
      durationInFrames={1}
    />
    <Composition
      id="KitDiagram"
      component={KitDiagram}
      width={width}
      height={height}
      fps={fps}
      durationInFrames={90}
    />
    <Composition
      id="BrandAvatar"
      component={BrandAvatar}
      width={1080}
      height={1080}
      fps={fps}
      durationInFrames={1}
    />
    <Composition
      id="HighlightCover"
      component={HighlightCover}
      width={width}
      height={height}
      fps={fps}
      durationInFrames={1}
      defaultProps={{ kind: 'phone' } satisfies HighlightCoverProps}
    />
  </>
);
