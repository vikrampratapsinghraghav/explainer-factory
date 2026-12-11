import { Composition } from 'remotion';
import { BrandAvatar, HighlightCover, type HighlightCoverProps } from './brand/BrandAssets';
import {
  ProfilePreview,
  profilePreviewHeight,
  type ProfilePreviewProps,
} from './brand/ProfilePreview';
import { CoverStill, type CoverProps } from './cover/Cover';
import { CoverGrid, type CoverGridProps } from './cover/CoverGrid';
import { profileGrid } from './cover/coverLayout';
import { Episode, episodeDuration, type EpisodeProps } from './Episode';
import { sampleEpisode } from './fixtures/sampleEpisode';
import { KitDiagram, KitSheet } from './kit/KitSheet';
import { tokens } from './theme/tokens';

const { width, height, fps } = tokens.video;

const sampleCover: CoverProps = {
  title: 'Your phone only listens',
  highlight: 'only listens',
  tag: 'HOW GPS WORKS',
  nodes: ['satellite', 'phone'],
};
const sampleCovers: CoverProps[] = [
  sampleCover,
  { title: 'Your call went underwater', highlight: 'underwater', nodes: ['undersea-cable'] },
];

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
      id="Episode2"
      component={Episode}
      width={width}
      height={height}
      fps={fps}
      durationInFrames={episodeDuration(sampleEpisode)}
      defaultProps={{ ...sampleEpisode, style: 'circuit2' as const }}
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
    <Composition
      id="Cover"
      component={CoverStill}
      width={width}
      height={height}
      fps={fps}
      durationInFrames={1}
      defaultProps={sampleCover}
    />
    <Composition
      id="CoverGrid"
      component={CoverGrid}
      width={width}
      height={profileGrid(sampleCovers.length).height}
      fps={fps}
      durationInFrames={1}
      defaultProps={{ covers: sampleCovers } satisfies CoverGridProps}
      calculateMetadata={({ props }: { props: CoverGridProps }) => ({
        height: profileGrid(props.covers.length).height,
      })}
    />
    <Composition
      id="ProfilePreview"
      component={ProfilePreview}
      width={width}
      height={profilePreviewHeight(sampleCovers.length)}
      fps={fps}
      durationInFrames={1}
      defaultProps={
        {
          covers: sampleCovers,
          highlights: [
            { label: 'Episodes', kind: 'phone' },
            { label: 'How it works', kind: 'ai-chip' },
          ],
        } satisfies ProfilePreviewProps
      }
      calculateMetadata={({ props }: { props: ProfilePreviewProps }) => ({
        height: profilePreviewHeight(props.covers.length),
      })}
    />
  </>
);
