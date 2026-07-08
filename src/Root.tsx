import "./index.css";
import { Composition } from "remotion";
import { ExportStory } from "./ExportStory";
import { ExportSplit } from "./ExportStory/SplitVariant";
import { ExportDocs } from "./ExportStory/DocsVariant";
import { ExportSquare } from "./ExportStory/SquareVariant";
import { AnalyticsStory } from "./AnalyticsStory";
import { AnalyticsDrilldown } from "./AnalyticsStory/Drilldown";
import { AnalyticsSession } from "./AnalyticsStory/SessionVariant";
import { AnalyticsHeatmap } from "./AnalyticsStory/HeatmapVariant";
import { AnalyticsWatchTime } from "./AnalyticsStory/WatchTimeVariant";
import { AnalyticsFigma } from "./AnalyticsStory/FigmaVariant";
import { AnalyticsHorizontal, HORIZONTAL_DUR } from "./AnalyticsStory/HorizontalVariant";
import { ShareCollab, SHARE_DUR } from "./ShareStory";
import { AIModelsSplit } from "./AIModels/SplitScreen";
import { AIModelsTransform } from "./AIModels/Transform";
import { KnowledgeCore } from "./Knowledge/CoreVariant";
import { KnowledgeGrounded } from "./Knowledge/GroundedVariant";
import { CollabLiveRoom } from "./Collab/LiveRoom";
import { CollabInvite } from "./Collab/InviteVariant";
import { ProjectsSweep } from "./Projects/SweepVariant";
import { ProjectsFind } from "./Projects/FindVariant";
import { BrandKitUrl } from "./BrandKit/UrlBurst";
import { BrandKitReskin } from "./BrandKit/Reskin";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ExportPresentations"
        component={ExportStory}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ExportPresentations-Split"
        component={ExportSplit}
        durationInFrames={270}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ExportPresentations-Docs"
        component={ExportDocs}
        durationInFrames={285}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Analytics"
        component={AnalyticsStory}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Analytics-Drilldown"
        component={AnalyticsDrilldown}
        durationInFrames={375}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Analytics-Session"
        component={AnalyticsSession}
        durationInFrames={368}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Analytics-Heatmap"
        component={AnalyticsHeatmap}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Analytics-WatchTime"
        component={AnalyticsWatchTime}
        durationInFrames={360}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="Share-Collab"
        component={ShareCollab}
        durationInFrames={SHARE_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Analytics-Horizontal"
        component={AnalyticsHorizontal}
        durationInFrames={HORIZONTAL_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Analytics-Figma"
        component={AnalyticsFigma}
        durationInFrames={400}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="ExportPresentations-Square"
        component={ExportSquare}
        durationInFrames={248}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="AIModels-Split"
        component={AIModelsSplit}
        durationInFrames={320}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="AIModels-Transform"
        component={AIModelsTransform}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Knowledge-Core"
        component={KnowledgeCore}
        durationInFrames={340}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Knowledge-Grounded"
        component={KnowledgeGrounded}
        durationInFrames={270}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Collab-LiveRoom"
        component={CollabLiveRoom}
        durationInFrames={350}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Collab-Invite"
        component={CollabInvite}
        durationInFrames={340}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Projects-Sweep"
        component={ProjectsSweep}
        durationInFrames={310}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Projects-Find"
        component={ProjectsFind}
        durationInFrames={260}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BrandKit-Url"
        component={BrandKitUrl}
        durationInFrames={366}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BrandKit-Reskin"
        component={BrandKitReskin}
        durationInFrames={306}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
