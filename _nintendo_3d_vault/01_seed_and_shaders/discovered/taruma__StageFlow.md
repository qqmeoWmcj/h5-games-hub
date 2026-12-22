# taruma/StageFlow

- **来源类型**: 扩展检索 (diorama_miniature)
- **仓库 URL**: https://github.com/taruma/StageFlow
- **在线 Demo**: https://stageflow.taruma.my.id
- **Stars**: 63
- **最近更新**: 2026-11-27T17:56:16Z
- **License**: MIT
- **所属维度**: 光影
- **核心视觉亮点**: 箱庭微缩景观构图
- **推荐复用方式**: 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用
- **美学过滤评分**: 3 (美学评分 3 (>=2))
- **仓库描述**: An Interactive 3D Blueprint Stage & Code-First Choreography Sketchbook
- **Topics**: camera-blocking, choreography, cinematography, diorama, filmmaking, previs, previsualization, react, react-three-fiber, threejs, typescript, vite, webgl, yaml
- **本地预览图**: `../previews/taruma__StageFlow.png`
- **技术特征标签**: `OrbitControls`

## 预览图

![taruma/StageFlow preview](../previews/taruma__StageFlow.png)

## 自动技术要点摘要

- 相机与后处理：OrbitControls

## README 摘要

An Interactive 3D Blueprint Stage & Code-First Choreography Sketchbook An interactive diorama to explore, dissect, and understand camera blocking and scene choreography. 🌐 Live Studio • 📖 YAML Guide • 📐 Script Specification • 🎬 Score Catalog • 📹 Recorder CLI

## 核心源码片段（共提取 10 个文件）

### 1. `src/ui/tokens/ui.ts`

- **原文件链接**: [src/ui/tokens/ui.ts](https://github.com/taruma/StageFlow/blob/main/src/ui/tokens/ui.ts) | **筛选评分**: 22 | **显示行数**: 107/107

```ts
/**
 * Reusable UI Chrome & Design Tokens (SceneFlow Design Parity)
 * Centralized Tailwind class bundles for uniform surfaces, buttons, modals, dropdowns, and segmented pills.
 */

export const UI_TOKENS = {
  // Application layout frames & headers
  layout: {
    appHeader:
      'relative h-12 border-b border-border-main bg-surface flex items-center justify-between px-3 shrink-0 z-30 transition-all text-text-main select-none',
    leftPanelBase: 'flex flex-col bg-surface border-border-main z-10 text-text-main',
    rightPanelBase: 'bg-app flex flex-col overflow-hidden relative',
    sectionTitle: 'text-xs font-black uppercase tracking-[0.2em] text-text-faint',
    sectionTitleMini: 'text-[10px] font-black uppercase tracking-[0.2em] text-text-faint',
  },

  // Modal containers & overlays
  modal: {
    overlay:
      'fixed inset-0 z-[110] flex items-center justify-center p-4 bg-overlay-bg backdrop-blur-sm animate-in fade-in duration-300',
    overlayHeavy:
      'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-overlay-heavy backdrop-blur-sm animate-in fade-in duration-300',
    containerSm:
      'bg-surface w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-border-main text-text-main',
    containerMd:
      'bg-surface w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-border-main text-text-main',
    containerLg:
      'bg-surface w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-border-main text-text-main',
    containerLibrary:
      'relative w-full max-w-6xl h-[94vh] sm:h-[90vh] md:h-[86vh] bg-surface rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-border-main text-text-main',
    containerStaging:
      'relative w-full max-w-2xl max-h-[80vh] bg-surface rounded-xl shadow-2xl overflow-hidden flex flex-col border border-border-main text-text-main',
    header:
      'flex items-center justify-between px-4 py-3.5 md:px-5 md:py-4 border-b border-border-subtle bg-surface-subtle shrink-0 text-text-main',
    headerSubtle:
      'flex items-center justify-between px-6 py-4 border-b border-border-subtle bg-surface-subtle shrink-0 text-text-main',
    footer:
      'px-6 py-3 border-t border-border-subtle bg-surface-subtle flex justify-end shrink-0',
    dialogPad: 'p-8 space-y-6 text-center',
    bodyPad: 'p-6 lg:p-8 space-y-6',
    title: 'text-lg font-bold text-text-main',
    description: 'text-sm text-text-muted mt-2',
  },

  // Dropdown menus
  dropdown: {
    menu: 'absolute top-full left-0 mt-2 w-48 bg-surface rounded-xl shadow-xl border border-border-main overflow-hidden z-50 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 text-text-main divide-y divide-border-subtle',
    menuRight:
      'absolute top-full right-0 mt-2 w-48 bg-surface rounded-xl shadow-xl border border-border-main overflow-hidden z-50 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 text-text-main divide-y divide-border-subtle',
    menuWide:
      'absolute top-full right-0 mt-2 w-56 bg-surface rounded-xl shadow-xl border border-border-main overflow-hidden z-50 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200 text-text-main divide-y divide-border-subtle',
    header:
      'p-2 bg-surface-subtle border-b border-border-subtle flex items-center justify-between',
    headerText: 'text-[9px] font-black text-text-faint uppercase tracking-widest',
    item: 'w-full text-left px-3 py-2 text-xs font-semibold hover:bg-surface-subtle flex items-center justify-between transition-colors text-text-body hover:text-text-main cursor-pointer',
    itemActive:
      'w-full text-left px-3 py-2 text-xs font-semibold bg-surface-subtle text-text-main flex items-center justify-between transition-colors cursor-pointer',
  },

  // Button styles
  button: {
    primary:
      'px-6 py-2.5 bg-btn-primary-bg text-btn-primary-text rounded-xl font-bold hover:bg-btn-primary-hover transition-all active:scale-95 shadow-md cursor-pointer',
    secondary:
      'px-5 py-2.5 bg-btn-secondary-bg text-btn-secondary-text rounded-xl font-bold hover:bg-btn-secondary-hover transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer',
    danger:
      'px-5 py-2.5 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all active:scale-95 shadow-md shadow-red-500/20 cursor-pointer',
    actionPill:
      'flex items-center gap-2 px-3 py-1.5 bg-surface hover:bg-surface-subtle text-text-body rounded-lg text-[9px] font-black uppercase tracking-widest transition-all active:scale-95 border border-border-main shadow-xs cursor-pointer',
    actionPillActive:
      'flex items-center gap-2 px-3 py-1.5 bg-btn-primary-bg text-btn-primary-text rounded-lg text-[9px] font-black uppercase tracking-widest transition-all active:scale-95 border border-btn-primary-bg shadow-xs cursor-pointer',
    filePill:
      'flex items-center gap-1.5 px-2.5 py-1.5 bg-surface hover:bg-surface-subtle text-text-body hover:text-text-main rounded-xl text-xs font-bold transition-all active:scale-95 border border-border-main shadow-2xs cursor-pointer',
    filePillActive:
      'flex items-center gap-1.5 px-2.5 py-1.5 bg-surface-muted text-text-main rounded-xl text-xs font-bold transition-all active:scale-95 border border-border-main shadow-inner cursor-pointer',
    libraryPop:
      'flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 border shadow-xs bg-surface hover:bg-surface-hover text-text-main border-border-main cursor-pointer',
    libraryPopActive:
      'flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 border bg-btn-primary-bg text-btn-primary-text border-btn-primary-bg shadow-md cursor-pointer',
    settingsPill:
      'flex items-center gap-1.5 px-2.5 py-1.5 bg-surface hover:bg-surface-subtle text-text-body hover:text-text-main rounded-xl text-xs font-bold transition-all active:scale-95 border border-border-main shadow-xs cursor-pointer',
    settingsPillActive:
      'flex items-center gap-1.5 px-2.5 py-1.5 bg-surface-muted text-text-main rounded-xl text-xs font-bold transition-all active:scale-95 border border-border-main shadow-inner cursor-pointer',
    segmentedGroup:
      'flex items-center bg-surface-muted p-0.5 rounded-xl border border-border-main shadow-xs',
    segmentedItem:
      'flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] lg:text-xs font-semibold text-text-muted hover:text-text-main hover:bg-surface/60 transition-all active:scale-95 cursor-pointer',
    segmentedItemActive:
      'flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] lg:text-xs font-semibold bg-surface text-text-main shadow-xs transition-all cursor-pointer',
    headerControl:
      'px-3 py-1.5 bg-surface-muted hover:bg-surface-hover text-text-body rounded-xl text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 flex items-center gap-2 border border-border-subtle-trans shadow-xs cursor-pointer',
    iconClose:
      'p-2 hover:bg-surface-muted rounded-full transition-colors active:scale-90 text-text-faint hover:text-text-main cursor-pointer',
  },

  // Form controls & inputs
  input: {
    search:
      'w-full pl-9 pr-8 py-2 bg-surface-muted hover:bg-surface-subtle focus:bg-surface text-xs text-text-body placeholder-text-placeholder rounded-xl border border-transparent focus:border-border-main shadow-inner focus:shadow-none transition-all outline-none',
    numberBox:
      'w-full bg-surface border border-border-main text-text-main rounded-xl px-2 py-1.5 text-[10px] font-mono focus:outline-none focus:ring-2 focus:ring-surface-dark/5',
    label:
      'text-[10px] font-black uppercase tracking-[0.2em] text-text-faint ml-1',
    labelMini: 'text-[8px] font-black uppercase tracking-widest text-text-faint',
  },
} as const;
```

### 2. `src/ui/CameraModeSwitcher.tsx`

- **原文件链接**: [src/ui/CameraModeSwitcher.tsx](https://github.com/taruma/StageFlow/blob/main/src/ui/CameraModeSwitcher.tsx) | **筛选评分**: 16 | **显示行数**: 73/73

```tsx
/**
 * Floating 3-Way Camera POV Mode Switcher.
 * Mounts at top-center of the 3D Diorama Viewport.
 * Allows instant cuts between:
 *   - Scripted Observer (Timeline-driven while playing, releases to Free Orbit on pause)
 *   - Free Orbit (OrbitControls unlocked at all times)
 *   - Stage Cam POV (Looking directly through the active 3D camera lens with optical viewfinder)
 */

import React from 'react';
import { Eye, Orbit, Camera } from 'lucide-react';
import type { CameraViewMode } from '../core/types';

export interface CameraModeSwitcherProps {
  cameraMode: CameraViewMode;
  onSetCameraMode: (mode: CameraViewMode) => void;
  className?: string;
}

export const CameraModeSwitcher: React.FC<CameraModeSwitcherProps> = ({
  cameraMode,
  onSetCameraMode,
  className = '',
}) => {
  return (
    <div
      className={`flex items-center bg-surface/90 backdrop-blur-md p-0.5 rounded-full border border-border-main text-[11px] font-mono shadow-md select-none pointer-events-auto z-20 ${className}`}
    >
      <button
        type="button"
        onClick={() => onSetCameraMode('scripted')}
        className={`px-3 py-1 rounded-full flex items-center gap-1.5 border transition-colors duration-100 cursor-pointer focus:outline-none ${
          cameraMode === 'scripted'
            ? 'bg-surface text-text-main font-semibold shadow-xs border-border-subtle'
            : 'border-transparent text-text-muted hover:text-text-main hover:bg-surface-subtle/50'
        }`}
        title="Scripted Observer View (Driven by timeline while playing; releases to Free Orbit when paused)"
      >
        <Eye className="w-3.5 h-3.5 text-sky-500" />
        <span>Scripted</span>
      </button>

      <button
        type="button"
        onClick={() => onSetCameraMode('free')}
        className={`px-3 py-1 rounded-full flex items-center gap-1.5 border transition-colors duration-100 cursor-pointer focus:outline-none ${
          cameraMode === 'free'
            ? 'bg-surface text-text-main font-semibold shadow-xs border-border-subtle'
            : 'border-transparent text-text-muted hover:text-text-main hover:bg-surface-subtle/50'
        }`}
        title="Free Orbit View (Unlocks OrbitControls even during playback)"
      >
        <Orbit className="w-3.5 h-3.5 text-emerald-500" />
        <span>Free Orbit</span>
      </button>

      <button
        type="button"
        onClick={() => onSetCameraMode('stage-pov')}
        className={`px-3 py-1 rounded-full flex items-center gap-1.5 border transition-colors duration-100 cursor-pointer focus:outline-none ${
          cameraMode === 'stage-pov'
            ? 'bg-surface text-text-main font-semibold shadow-xs border-border-subtle'
            : 'border-transparent text-text-muted hover:text-text-main hover:bg-surface-subtle/50'
        }`}
        title="Stage Camera POV (Instant cut to look directly through the 3D Stage Camera lens)"
      >
        <Camera className="w-3.5 h-3.5 text-amber-500" />
        <span>Stage Cam</span>
      </button>
    </div>
  );
};
```

### 3. `src/ui/CameraPresetControls.tsx`

- **原文件链接**: [src/ui/CameraPresetControls.tsx](https://github.com/taruma/StageFlow/blob/main/src/ui/CameraPresetControls.tsx) | **筛选评分**: 16 | **显示行数**: 117/117

```tsx
/**
 * Directorial Camera Presets Floating Control.
 * Mounts in the bottom-left camera dock of the 3D Diorama Viewport.
 * Provides 1-click angle snaps with intuitive 3D ViewCube SVG icons:
 *   - Top (Plan View): Isometric cube with top face illuminated (84° pitch)
 *   - Iso (Three-Quarter): 3D isometric wireframe cube (35.3° pitch, 45° yaw)
 *   - Front (Proscenium): Isometric cube with front face illuminated (12° pitch)
 *   - Side (Profile): Isometric cube with side face illuminated (15° pitch, 90° yaw)
 *   - Reset: Re-snaps to active shot's scripted observer transform
 */

import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DIORAMA_CAMERA_PRESETS,
  type CameraPresetType,
} from '../stage/cameraPresets';

export interface CameraPresetControlsProps {
  onSelectPreset: (preset: CameraPresetType) => void;
  className?: string;
}

/**
 * Bespoke 3D ViewCube SVG Icons.
 * Renders an isometric cube with specific projection faces highlighted.
 */
const ViewCubeIcon: React.FC<{
  face: 'top' | 'iso' | 'front' | 'side';
  className?: string;
}> = ({ face, className = 'w-3.5 h-3.5' }) => {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Top Face */}
      <polygon
        points="8,2.5 13,5.25 8,8 3,5.25"
        stroke="currentColor"
        strokeWidth="1"
        fill={face === 'top' ? 'currentColor' : face === 'iso' ? 'currentColor' : 'none'}
        fillOpacity={face === 'top' ? 0.9 : face === 'iso' ? 0.35 : 0}
        strokeOpacity={face === 'top' ? 1 : 0.6}
      />
      {/* Front Face (Left projection) */}
      <polygon
        points="3,5.25 8,8 8,13.5 3,10.75"
        stroke="currentColor"
        strokeWidth="1"
        fill={face === 'front' ? 'currentColor' : 'none'}
        fillOpacity={face === 'front' ? 0.9 : 0}
        strokeOpacity={face === 'front' ? 1 : 0.6}
      />
      {/* Side Face (Right projection) */}
      <polygon
        points="8,8 13,5.25 13,10.75 8,13.5"
        stroke="currentColor"
        strokeWidth="1"
        fill={face === 'side' ? 'currentColor' : 'none'}
        fillOpacity={face === 'side' ? 0.9 : 0}
        strokeOpacity={face === 'side' ? 1 : 0.6}
      />
    </svg>
  );
};

export const CameraPresetControls: React.FC<CameraPresetControlsProps> = ({
  onSelectPreset,
  className = '',
}) => {
  const presetKeys: Array<Exclude<CameraPresetType, 'reset'>> = [
    'top',
    'iso',
    'front',
    'side',
  ];

  return (
    <div
      className={`flex items-center gap-0.5 bg-surface/90 backdrop-blur-md p-1 rounded-xl border border-border-main text-[11px] font-mono shadow-md select-none pointer-events-auto ${className}`}
    >
      {presetKeys.map((key) => {
        const item = DIORAMA_CAMERA_PRESETS[key];
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelectPreset(key)}
            className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-subtle transition-colors duration-100 cursor-pointer flex items-center justify-center focus:outline-none"
            title={item.description}
            aria-label={item.label}
          >
            <ViewCubeIcon face={key} className="w-3.5 h-3.5" />
          </button>
        );
      })}

      <div className="w-[1px] h-3 bg-border-subtle mx-0.5" />

      <button
        type="button"
        onClick={() => onSelectPreset('reset')}
        className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-subtle transition-colors duration-100 cursor-pointer flex items-center justify-center focus:outline-none"
        title="Reset camera to active shot's scripted observer angle"
        aria-label="Reset to scripted observer angle"
      >
        <RotateCcw className="w-3.5 h-3.5 text-text-faint hover:text-text-main" />
      </button>
    </div>
  );
};
```

### 4. `src/ui/CameraTelemetryCapsule.tsx`

- **原文件链接**: [src/ui/CameraTelemetryCapsule.tsx](https://github.com/taruma/StageFlow/blob/main/src/ui/CameraTelemetryCapsule.tsx) | **筛选评分**: 16 | **显示行数**: 220/270（已截断）

```tsx
/**
 * Floating Telemetry Capsule + 1-Click YAML Snippet Copy (Taruma-Film Pattern).
 * Displays live human degrees and metric meters for either the Observer Camera
 * or the active Shot's Stage Camera with an integrated [ OBS | CAM ] segmented switch,
 * and copies a ready-to-paste scoped YAML camera block to clipboard on click.
 * Styled with SceneFlow tactile pill design tokens.
 * Layer 5 UI Component.
 */

import React, { useState, useEffect, memo } from 'react';
import { Camera, Check, Copy, Eye } from 'lucide-react';
import type {
  CameraViewMode,
  EvaluatedCameraRigState,
  SphericalPose,
  StageFrame,
} from '../core/types';
import { radToDeg } from '../core/sphericalMath';
import {
  formatTelemetryYamlSnippet,
  type TelemetryCameraSource,
} from './telemetryYamlFormatter';
import { CameraTelemetryHoverCard } from './CameraTelemetryHoverCard';

export interface CameraTelemetryCapsuleProps {
  observerPose?: SphericalPose;
  stageCamera?: StageFrame['stageCamera'];
  observerRig?: EvaluatedCameraRigState;
  cameraMode?: CameraViewMode;
  dioramaWidth?: number;
  /** Legacy fallbacks for backwards compatibility */
  pose?: SphericalPose;
  activeRig?: EvaluatedCameraRigState;
}

const PillStat: React.FC<{
  label: string;
  value: string;
  copied: boolean;
  valueClass?: string;
  title?: string;
}> = ({ label, value, copied, valueClass, title }) => (
  <span className="flex items-center gap-0.5" title={title}>
    <span className="text-[9px] text-text-faint font-mono">{label}</span>
    <span
      className={
        copied
          ? 'text-emerald-600 dark:text-emerald-300 font-bold'
          : (valueClass ?? 'font-bold text-text-main')
      }
    >
      {value}
    </span>
  </span>
);

export const CameraTelemetryCapsule: React.FC<CameraTelemetryCapsuleProps> =
  memo(
    ({
      observerPose,
      stageCamera,
      observerRig,
      cameraMode,
      dioramaWidth,
      pose,
      activeRig: legacyActiveRig,
    }) => {
      const [selectedSource, setSelectedSource] =
        useState<TelemetryCameraSource>(
          cameraMode === 'stage-pov' ? 'stage' : 'observer'
        );
      const [copied, setCopied] = useState(false);
      const [isHovered, setIsHovered] = useState(false);

      // Auto-sync with viewport camera mode changes (with manual override retained)
      useEffect(() => {
        if (cameraMode === 'stage-pov') {
          setSelectedSource('stage');
        } else if (cameraMode === 'scripted' || cameraMode === 'free') {
          setSelectedSource('observer');
        }
      }, [cameraMode]);

      // Resolve active telemetry based on user's selected source
      const isStage = selectedSource === 'stage' && !!stageCamera;
      const activePose = isStage
        ? stageCamera.transform.pose
        : (observerPose ?? pose ?? stageCamera?.transform.pose);

      if (!activePose) return null;

      const currentRig = isStage
        ? stageCamera.rig
        : (observerRig ?? legacyActiveRig);
      const dof = isStage ? stageCamera.dof : undefined;
      const maneuver = isStage ? stageCamera.maneuver : undefined;

      const showTargetCoords =
        dioramaWidth === undefined || dioramaWidth >= 920;

      const pitchDeg = radToDeg(activePose.pitch).toFixed(1);
      const yawDeg = radToDeg(activePose.yaw).toFixed(1);
      const rollVal = radToDeg(activePose.roll);
      const rollDeg = rollVal.toFixed(1);
      const hasNonZeroRoll = Math.abs(rollVal) >= 0.05;
      const distMeters = activePose.distance.toFixed(2);
      const tx = activePose.target.x.toFixed(2);
      const ty = activePose.target.y.toFixed(2);
      const tz = activePose.target.z.toFixed(2);
      const lensMm = Math.round(activePose.focalLengthMm);

      const handleCopyYaml = (e: React.MouseEvent) => {
        e.stopPropagation();

        const yamlSnippet = formatTelemetryYamlSnippet({
          source: selectedSource,
          pose: activePose,
          activeRig: currentRig,
          dof,
          maneuver,
        });

        navigator.clipboard.writeText(yamlSnippet);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      };

      return (
        <div
          className="absolute bottom-3 right-3 select-none z-20 flex items-center"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Unified Tactile Capsule Container */}
          <div
            className={`flex items-center p-1 rounded-xl border text-[11px] font-mono transition-all shadow-md ${
              copied
                ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-600 dark:text-emerald-300'
                : 'bg-surface border-border-main text-text-body'
            }`}
          >
            {/* Integrated [ OBS | CAM ] Segmented Switcher */}
            {stageCamera && (
              <div className="flex items-center bg-surface-subtle/90 p-0.5 rounded-lg border border-border-subtle shrink-0 mr-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSource('observer');
                  }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono transition-colors cursor-pointer ${
                    selectedSource === 'observer'
                      ? 'bg-surface text-amber-600 dark:text-amber-400 font-bold shadow-2xs border border-border-subtle'
                      : 'text-text-muted hover:text-text-main'
                  }`}
                  title="Inspect & copy Observer Camera telemetry"
                >
                  <Eye className="w-3 h-3" />
                  <span>OBS</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSource('stage');
                  }}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono transition-colors cursor-pointer ${
                    selectedSource === 'stage'
                      ? 'bg-surface text-amber-600 dark:text-amber-400 font-bold shadow-2xs border border-border-subtle'
                      : 'text-text-muted hover:text-text-main'
                  }`}
                  title="Inspect & copy Stage Camera telemetry"
                >
                  <Camera className="w-3 h-3" />
                  <span>CAM</span>
                </button>
              </div>
            )}

            {/* Clickable 1-Click Copy Telemetry Button */}
            <button
              type="button"
              onClick={handleCopyYaml}
              className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-lg transition-colors cursor-pointer hover:bg-surface-hover/80 group"
              title={`Click to copy YAML ${
                selectedSource === 'stage' ? 'camera' : 'observer_camera'
              } block to clipboard`}
            >
              {copied && <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}

              <PillStat label="P" value={`${pitchDeg}°`} copied={copied} />
              <span className="text-border-main">·</span>
              <PillStat label="Y" value={`${yawDeg}°`} copied={copied} />

              {hasNonZeroRoll && (
                <>
                  <span className="text-border-main">·</span>
                  <PillStat
                    label="R"
                    value={`${rollDeg}°`}
                    copied={copied}
                    valueClass="font-bold text-violet-600 dark:text-violet-300"
                    title="Camera Roll (Dutch Angle)"
                  />
                </>
              )}

              <span className="text-border-main">·</span>
              <PillStat
                label="D"
                value={`${distMeters}m`}
                copied={copied}
                valueClass="font-bold text-amber-600 dark:text-amber-400"
              />

              {showTargetCoords && (
                <>
                  <span className="text-border-main hidden sm:inline">·</span>
                  <span className="hidden sm:flex items-center gap-0.5 text-text-muted">
```

### 5. `src/ui/CameraTelemetryHoverCard.tsx`

- **原文件链接**: [src/ui/CameraTelemetryHoverCard.tsx](https://github.com/taruma/StageFlow/blob/main/src/ui/CameraTelemetryHoverCard.tsx) | **筛选评分**: 16 | **显示行数**: 185/185

```tsx
/**
 * Precision Hover Telemetry Card for CameraTelemetryCapsule.
 * Displays detailed degrees, radians, metric meters, optical focus, aperture,
 * maneuver, and rig mount specifications for the inspected camera.
 * Layer 5 UI Component.
 */

import React from 'react';
import { Camera, Copy, Eye } from 'lucide-react';
import type {
  CameraManeuver,
  EvaluatedCameraRigState,
  EvaluatedDofState,
  SphericalPose,
} from '../core/types';
import { formatApertureFStop } from '../core/opticsMath';
import type { TelemetryCameraSource } from './telemetryYamlFormatter';

export interface CameraTelemetryHoverCardProps {
  source: TelemetryCameraSource;
  pose: SphericalPose;
  pitchDeg: string;
  yawDeg: string;
  rollDeg: string;
  hasNonZeroRoll: boolean;
  distMeters: string;
  tx: string;
  ty: string;
  tz: string;
  lensMm: number;
  currentRig?: EvaluatedCameraRigState;
  dof?: EvaluatedDofState;
  maneuver?: CameraManeuver;
}

export const CameraTelemetryHoverCard: React.FC<CameraTelemetryHoverCardProps> = ({
  source,
  pose,
  pitchDeg,
  yawDeg,
  rollDeg,
  hasNonZeroRoll,
  distMeters,
  tx,
  ty,
  tz,
  lensMm,
  currentRig,
  dof,
  maneuver,
}) => {
  return (
    <div className="absolute bottom-full mb-2 right-0 w-72 bg-surface border border-border-main rounded-2xl p-3.5 shadow-2xl text-[10.5px] z-50 flex flex-col gap-1.5 pointer-events-none animate-in fade-in zoom-in-95 duration-150 text-text-main">
      {/* Directorial Header */}
      <div className="flex items-center justify-between pb-1.5 border-b border-border-subtle">
        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-text-main font-sans text-[10px]">
          {source === 'stage' ? (
            <>
              <Camera className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Stage Camera</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Observer Camera</span>
            </>
          )}
        </div>
        <span className="px-1.5 py-0.5 rounded bg-surface-subtle border border-border-subtle text-[8.5px] font-mono font-bold text-text-muted uppercase">
          YAML
        </span>
      </div>

      <div className="flex justify-between items-center text-text-body font-mono">
        <span className="text-text-muted font-sans">Pitch:</span>
        <span>
          <strong className="text-text-main">{pitchDeg}°</strong>{' '}
          <span className="text-text-faint text-[9.5px]">
            ({pose.pitch.toFixed(3)} rad)
          </span>
        </span>
      </div>

      <div className="flex justify-between items-center text-text-body font-mono">
        <span className="text-text-muted font-sans">Yaw:</span>
        <span>
          <strong className="text-text-main">{yawDeg}°</strong>{' '}
          <span className="text-text-faint text-[9.5px]">
            ({pose.yaw.toFixed(3)} rad)
          </span>
        </span>
      </div>

      <div className="flex justify-between items-center text-text-body font-mono">
        <span className="text-text-muted font-sans">Roll:</span>
        <span>
          <strong
            className={
              hasNonZeroRoll
                ? 'text-violet-600 dark:text-violet-300'
                : 'text-text-muted'
            }
          >
            {rollDeg}°
          </strong>{' '}
          <span className="text-text-faint text-[9.5px]">
            ({pose.roll.toFixed(3)} rad)
          </span>
        </span>
      </div>

      <div className="flex justify-between items-center text-text-body font-mono">
        <span className="text-text-muted font-sans">Distance:</span>
        <span>
          <strong className="text-amber-600 dark:text-amber-400">
            {distMeters}
          </strong>{' '}
          <span className="text-text-faint text-[9.5px]">meters</span>
        </span>
      </div>

      <div className="flex justify-between items-center text-text-body font-mono">
        <span className="text-text-muted font-sans">Target (X,Y,Z):</span>
        <span className="text-text-main">
          [{tx}, {ty}, {tz}]
        </span>
      </div>

      <div className="flex justify-between items-center text-text-body font-mono pt-1 border-t border-border-subtle">
        <span className="text-text-muted font-sans">Equivalent Lens:</span>
        <span className="text-amber-600 dark:text-amber-400 font-semibold">
          {lensMm}mm
        </span>
      </div>

      {source === 'stage' && (
        <>
          {maneuver && (
            <div className="flex justify-between items-center text-text-body font-mono">
              <span className="text-text-muted font-sans">Maneuver:</span>
              <span className="text-amber-600 dark:text-amber-400 font-semibold uppercase">
                {maneuver}
              </span>
            </div>
          )}

          {(dof?.hasExplicitFocus || dof?.enabled) && (
            <div className="flex justify-between items-center text-text-body font-mono">
              <span className="text-text-muted font-sans">Focus Distance:</span>
              <span className="text-emerald-500 font-semibold">
                {dof.focusDistanceM.toFixed(2)}m
              </span>
            </div>
          )}

          {dof?.enabled && (
            <div className="flex justify-between items-center text-text-body font-mono">
              <span className="text-text-muted font-sans">Aperture:</span>
              <span className="text-text-main font-semibold">
                {formatApertureFStop(dof.apertureFStop)}
              </span>
            </div>
          )}
        </>
      )}

      {currentRig && (
        <div className="flex justify-between items-center text-text-body font-mono">
          <span className="text-text-muted font-sans">Rig Mount:</span>
          <span className="text-amber-600 dark:text-amber-400 font-semibold uppercase">
            {currentRig.type.replace('_', ' ')}
          </span>
        </div>
      )}

      {/* Subtle 1-Click Copy Helper Footer */}
      <div className="flex items-center justify-center gap-1.5 pt-2 mt-0.5 border-t border-border-subtle text-[9.5px] font-mono text-text-muted">
        <Copy className="w-3 h-3 text-text-faint" />
        <span>Click capsule to copy YAML block</span>
      </div>
    </div>
  );
};
```

### 6. `src/ui/editor/index.ts`

- **原文件链接**: [src/ui/editor/index.ts](https://github.com/taruma/StageFlow/blob/main/src/ui/editor/index.ts) | **筛选评分**: 14 | **显示行数**: 8/8

```ts
export { YamlStudioPanel, type YamlStudioPanelProps } from './YamlStudioPanel';
export { YamlEditorHeader, type YamlEditorHeaderProps } from './YamlEditorHeader';
export { YamlActionBar, type YamlActionBarProps } from './YamlActionBar';
export { YamlDiagnosticsBanner, type YamlDiagnosticsBannerProps } from './YamlDiagnosticsBanner';
export { YamlEditorCanvas, type YamlEditorCanvasProps, type YamlEditorHandle } from './YamlEditorCanvas';
export { useYamlEditor } from './useYamlEditor';
export { createStageflowCodeMirrorTheme, useCodeMirrorTheme } from './useCodeMirrorTheme';
```

### 7. `src/ui/guide/index.ts`

- **原文件链接**: [src/ui/guide/index.ts](https://github.com/taruma/StageFlow/blob/main/src/ui/guide/index.ts) | **筛选评分**: 14 | **显示行数**: 4/4

```ts
export { ScoreAuthoringGuideView } from './ScoreAuthoringGuideView';
export * from './guideUtils';
export * from './guideMarkdownComponents';
```

### 8. `src/core/cameraCueParser.ts`

- **原文件链接**: [src/core/cameraCueParser.ts](https://github.com/taruma/StageFlow/blob/main/src/core/cameraCueParser.ts) | **筛选评分**: 12 | **显示行数**: 220/529（已截断）

```ts
/**
 * Camera pose, shot cue specification, waypoint, and observer timeline parsers.
 * Pure Layer 1 module with zero React or DOM dependencies.
 */

import type {
  CameraCueSpec,
  CameraWaypointSpec,
  ObserverShotCue,
  SceneEntityDef,
  SphericalPose,
  StageCameraCueSpec,
} from './types';
import { BLUEPRINT_PALETTE } from './constants';
import { clampSphericalPose } from './sphericalMath';
import {
  getEntityDefLookAnchor,
  resolveTargetPoint3DWithAdapter,
} from './cameraTargetResolver';
import { parseCameraRigSpec } from './cameraRigEvaluator';
import {
  normalizeCameraEasing,
  normalizeCameraManeuver,
  parseAngleToRad,
  parseApertureFStop,
  parseDofPreset,
  parseFocusTargetOrDistance,
  parseLensFocalLengthMm,
  parseMetricDistanceM,
  parseOptionalVec3,
  parseTargetOrVec3,
  parseVec3,
} from './scorePrimitives';

function isStringTargetAnchor(rawTarget: unknown): rawTarget is string | string[] {
  return (
    typeof rawTarget === 'string' ||
    (Array.isArray(rawTarget) &&
      rawTarget.length > 0 &&
      rawTarget.every((item) => typeof item === 'string'))
  );
}

export function parseBaseSphericalPose(
  raw: unknown,
  fallback: SphericalPose
): SphericalPose {
  if (!raw || typeof raw !== 'object') {
    return { ...fallback, target: { ...fallback.target } };
  }
  const obj = raw as Record<string, unknown>;
  const rawTarget = obj.target
    ? parseVec3(obj.target, fallback.target)
    : { ...fallback.target };
  const offset = parseOptionalVec3(obj.target_offset ?? obj.targetOffset);
  const target =
    offset && !isStringTargetAnchor(obj.target)
      ? {
          x: rawTarget.x + offset.x,
          y: rawTarget.y + offset.y,
          z: rawTarget.z + offset.z,
        }
      : rawTarget;
  const distance =
    typeof obj.distance === 'number' && Number.isFinite(obj.distance)
      ? obj.distance
      : fallback.distance;
  const pitch = parseAngleToRad(obj.pitch, fallback.pitch) ?? fallback.pitch;
  const yaw = parseAngleToRad(obj.yaw, fallback.yaw) ?? fallback.yaw;
  const roll =
    parseAngleToRad(obj.roll ?? obj.dutch ?? obj.tilt_roll, fallback.roll) ??
    fallback.roll;
  const focalLengthMm = parseLensFocalLengthMm(
    obj.lens ?? obj.focal_length ?? obj.focalLengthMm,
    fallback.focalLengthMm
  );

  return clampSphericalPose({
    target,
    distance,
    pitch,
    yaw,
    roll,
    focalLengthMm,
  });
}

export function resolveStageCamEntityTarget(
  rawCam: unknown,
  pose: SphericalPose,
  entities: SceneEntityDef[]
): void {
  if (!rawCam || typeof rawCam !== 'object') return;
  const camObj = rawCam as Record<string, unknown>;
  if (!isStringTargetAnchor(camObj.target)) return;

  const offset = parseOptionalVec3(
    camObj.target_offset ?? camObj.targetOffset
  );
  pose.target = resolveTargetPoint3DWithAdapter(
    camObj.target,
    {
      items: entities,
      getId: (e) => e.id,
      getLabel: (e) => e.label,
      getAnchor: getEntityDefLookAnchor,
    },
    pose.target,
    offset
  );
}

export function parseCameraCueSpec(
  raw: unknown,
  defaultLensMm: number
): CameraCueSpec | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;

  const maneuver = normalizeCameraManeuver(obj.maneuver ?? obj.style ?? 'dolly');
  const easing = normalizeCameraEasing(obj.easing);
  const rawDir =
    typeof obj.direction === 'string' ? obj.direction.trim().toLowerCase() : '';
  const cleanDir = rawDir.replace(/[-_\s]/g, '');
  const hasExplicitDirection =
    cleanDir === 'cw' ||
    cleanDir === 'clockwise' ||
    cleanDir === 'ccw' ||
    cleanDir === 'counterclockwise';
  const direction =
    cleanDir === 'ccw' || cleanDir === 'counterclockwise' ? 'ccw' : 'cw';

  const defaultBreathe =
    maneuver === 'arc' || maneuver === 'swoop'
      ? 1.12
      : maneuver === 'recoil'
      ? 1.25
      : 1.0;
  const breathe =
    typeof obj.breathe === 'number' && Number.isFinite(obj.breathe)
      ? obj.breathe
      : defaultBreathe;

  let yawDeltaRad = parseAngleToRad(obj.yaw_delta ?? obj.yawDelta);
  let yawRad = parseAngleToRad(obj.yaw);
  if (typeof obj.yaw === 'string') {
    const trimmed = obj.yaw.trim();
    if (trimmed.startsWith('+') || trimmed.startsWith('-')) {
      // If yaw is written as relative string "+45" without yaw_start, still parse as angle
      yawRad = parseAngleToRad(trimmed);
    }
  }

  const rollDeltaRad = parseAngleToRad(obj.roll_delta ?? obj.rollDelta);
  const rollRad = parseAngleToRad(obj.roll ?? obj.dutch);
  const rollStartRad = parseAngleToRad(obj.roll_start ?? obj.rollStart);
  const rollEndRad = parseAngleToRad(obj.roll_end ?? obj.rollEnd);

  const targetOffset = parseOptionalVec3(
    obj.target_offset ?? obj.targetOffset
  );
  const targetOffsetStart = parseOptionalVec3(
    obj.target_offset_start ?? obj.targetOffsetStart
  );
  const targetOffsetEnd = parseOptionalVec3(
    obj.target_offset_end ?? obj.targetOffsetEnd
  );

  let waypoints: CameraWaypointSpec[] | undefined;
  if (Array.isArray(obj.waypoints)) {
    waypoints = obj.waypoints
      .filter((w) => w && typeof w === 'object')
      .map((w) => {
        const wp = w as Record<string, unknown>;
        const wpFocus = parseFocusTargetOrDistance(
          wp.focus ?? wp.focus_target ?? wp.focusTarget
        );
        const wpFocusDistanceM =
          parseMetricDistanceM(
            wp.focus_distance ?? wp.focusDistance ?? wp.focus_dist
          ) ?? wpFocus.distanceM;
        const wpDofRaw = wp.dof ?? wp.depth_of_field ?? wp.depthOfField;
        const wpApertureRaw =
          wp.aperture ?? wp.f_stop ?? wp.fStop ?? wp.t_stop ?? wpDofRaw;
        return {
          target: parseTargetOrVec3(wp.target),
          targetOffset: parseOptionalVec3(
            wp.target_offset ?? wp.targetOffset
          ),
          distance:
            typeof wp.distance === 'number' && Number.isFinite(wp.distance)
              ? wp.distance
              : undefined,
          pitchRad: parseAngleToRad(wp.pitch),
          yawRad: parseAngleToRad(wp.yaw),
          rollRad: parseAngleToRad(wp.roll ?? wp.dutch),
          focalLengthMm:
            wp.lens !== undefined || wp.focal_length !== undefined
              ? parseLensFocalLengthMm(wp.lens ?? wp.focal_length, defaultLensMm)
              : undefined,
          ...(wpFocus.target !== undefined ? { focus: wpFocus.target } : {}),
          ...(wpFocusDistanceM !== undefined
            ? { focusDistanceM: wpFocusDistanceM }
            : {}),
          ...(parseDofPreset(wpDofRaw) !== undefined
            ? { dof: parseDofPreset(wpDofRaw) }
            : {}),
          ...(parseApertureFStop(wpApertureRaw) !== undefined
            ? { apertureFStop: parseApertureFStop(wpApertureRaw) }
            : {}),
          at:
            typeof wp.at === 'number' && Number.isFinite(wp.at)
              ? wp.at
              : undefined,
        };
      });
  }

  const parsedFocus = parseFocusTargetOrDistance(
    obj.focus ?? obj.focus_target ?? obj.focusTarget
```

### 9. `src/core/cameraRigEvaluator.ts`

- **原文件链接**: [src/core/cameraRigEvaluator.ts](https://github.com/taruma/StageFlow/blob/main/src/core/cameraRigEvaluator.ts) | **筛选评分**: 12 | **显示行数**: 220/245（已截断）

```ts
/**
 * Camera rig mount parser, 3D eye position kinematics, rail path sampling,
 * and inverse look-at pose evaluation (Tripod, Linear Track, and Spline Track).
 * Pure Layer 1 module with zero React or DOM dependencies.
 */

import type {
  CameraCueSpec, CameraRigSpec, CameraRigType,
  EvaluatedEntityState, SphericalPose, Vec3,
} from './types';
import { parseOptionalVec3 } from './scorePrimitives';
import {
  cartesianToSpherical, clampSphericalPose, shortestAngleDiff, sphericalToCartesian,
} from './sphericalMath';
import { catmullRomScalar, interpolateRoll } from './maneuvers';
import {
  ZERO_OFFSET, resolveShotDestOffset, resolveShotDestRoll, resolveTargetPoint3D,
} from './cameraTargetResolver';

/**
 * Parses an optional `rig:` block from a camera cue.
 */
export function parseCameraRigSpec(raw: unknown): CameraRigSpec | undefined {
  if (!raw || typeof raw !== 'object') {
    return undefined;
  }
  const obj = raw as Record<string, unknown>;
  const rawType = String(obj.type ?? obj.kind ?? obj.mode ?? '').trim().toLowerCase();

  let type: CameraRigType = 'tripod';
  if (
    ['track', 'dolly', 'rail', 'slider', 'linear'].includes(rawType) ||
    (rawType === '' && (obj.from !== undefined || obj.to !== undefined))
  ) {
    type = 'track';
  } else if (
    ['spline_track', 'spline-track', 'curved_track', 'curved-track', 'spline'].includes(rawType) ||
    Array.isArray(obj.points ?? obj.waypoints)
  ) {
    type = 'spline_track';
  }

  const position = parseOptionalVec3(obj.position ?? obj.pos ?? obj.at ?? obj.eye);
  const from = parseOptionalVec3(obj.from ?? obj.start);
  const to = parseOptionalVec3(obj.to ?? obj.end);

  const rawPoints = obj.points ?? obj.waypoints;
  const points: Vec3[] | undefined = Array.isArray(rawPoints)
    ? rawPoints.map((p) => parseOptionalVec3(p)).filter((p): p is Vec3 => Boolean(p))
    : undefined;

  return {
    type,
    ...(position ? { position } : {}),
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
    ...(points && points.length > 0 ? { points } : {}),
  };
}

/**
 * Evaluates the 3D world-space camera nodal position on a rig at eased progress u in [0, 1].
 */
export function evaluateRigEyePosition(
  rig: CameraRigSpec,
  u: number,
  fallbackEye: Vec3
): Vec3 {
  const t = Math.max(0, Math.min(1, u));

  if (rig.type === 'tripod') {
    return rig.position ? { ...rig.position } : { ...fallbackEye };
  }

  if (rig.type === 'track') {
    const start = rig.from ?? fallbackEye;
    const end = rig.to ?? start;
    return {
      x: start.x + t * (end.x - start.x),
      y: start.y + t * (end.y - start.y),
      z: start.z + t * (end.z - start.z),
    };
  }

  // 'spline_track': Catmull-Rom interpolation across control points
  const rawPts = rig.points ?? [];
  const pts: Vec3[] =
    rawPts.length >= 2
      ? rawPts.map((p) => ({ ...p }))
      : rawPts.length === 1
      ? [{ ...fallbackEye }, { ...rawPts[0] }]
      : [{ ...fallbackEye }, { ...fallbackEye }];

  const numSegments = pts.length - 1;
  const scaledT = t * numSegments;
  const segIdx = Math.min(numSegments - 1, Math.floor(scaledT));
  const segFrac = scaledT - segIdx;

  const p0 = pts[Math.max(0, segIdx - 1)];
  const p1 = pts[segIdx];
  const p2 = pts[Math.min(pts.length - 1, segIdx + 1)];
  const p3 = pts[Math.min(pts.length - 1, segIdx + 2)];

  return {
    x: catmullRomScalar(p0.x, p1.x, p2.x, p3.x, segFrac),
    y: catmullRomScalar(p0.y, p1.y, p2.y, p3.y, segFrac),
    z: catmullRomScalar(p0.z, p1.z, p2.z, p3.z, segFrac),
  };
}

/**
 * Samples physical 3D rail coordinates for rendering in the 3D diorama.
 * Returns empty array for tripod; returns line endpoints or sampled spline points for tracks.
 */
export function sampleRigRailPoints(
  rig: CameraRigSpec,
  fallbackEye: Vec3,
  samples = 32
): Vec3[] {
  if (rig.type === 'tripod') {
    return [];
  }
  if (rig.type === 'track') {
    const start = rig.from ?? fallbackEye;
    const end = rig.to ?? start;
    return [
      { ...start },
      { ...end },
    ];
  }
  // 'spline_track'
  const points: Vec3[] = [];
  for (let i = 0; i <= samples; i++) {
    points.push(evaluateRigEyePosition(rig, i / samples, fallbackEye));
  }
  return points;
}

/**
 * Evaluates the full SphericalPose for a camera mounted on a rig.
 */
export function evaluateRigCameraPose(
  P0: SphericalPose,
  spec: CameraCueSpec,
  u: number,
  entitiesById: Map<string, EvaluatedEntityState>,
  baselinePose?: SphericalPose,
  startOffset: Vec3 = ZERO_OFFSET,
  destOffset?: Vec3,
  isContinuous = false,
  fallbackEyeOverride?: Vec3
): SphericalPose {
  const rig = spec.rig!;
  const startEye =
    isContinuous && fallbackEyeOverride
      ? fallbackEyeOverride
      : sphericalToCartesian(P0).position;
  const eye = evaluateRigEyePosition(rig, u, startEye);

  const endOffset =
    destOffset ?? resolveShotDestOffset(spec, startOffset, isContinuous);
  const effectiveBaseline = baselinePose ?? { ...P0, roll: 0 };
  const destRoll = resolveShotDestRoll(P0, spec, effectiveBaseline, isContinuous);

  const destFocalLength =
    spec.focalLengthEndMm ?? spec.focalLengthMm ?? P0.focalLengthMm;
  const focalLengthMm = P0.focalLengthMm + u * (destFocalLength - P0.focalLengthMm);

  const P1_proto: SphericalPose = {
    ...P0,
    roll: destRoll,
    focalLengthMm: destFocalLength,
  };
  const roll = interpolateRoll(P0, P1_proto, spec, u);

  // Branch A: Target-Tracking Mode
  if (spec.target !== undefined || spec.from !== undefined) {
    const destTarget =
      spec.target !== undefined
        ? resolveTargetPoint3D(spec.target, entitiesById, P0.target, endOffset)
        : {
            x: P0.target.x + (endOffset.x - startOffset.x),
            y: P0.target.y + (endOffset.y - startOffset.y),
            z: P0.target.z + (endOffset.z - startOffset.z),
          };

    const startTarget =
      spec.from !== undefined
        ? resolveTargetPoint3D(spec.from, entitiesById, P0.target, startOffset)
        : {
            x: destTarget.x - (endOffset.x - startOffset.x),
            y: destTarget.y - (endOffset.y - startOffset.y),
            z: destTarget.z - (endOffset.z - startOffset.z),
          };

    const currentTarget: Vec3 = {
      x: startTarget.x + u * (destTarget.x - startTarget.x),
      y: startTarget.y + u * (destTarget.y - startTarget.y),
      z: startTarget.z + u * (destTarget.z - startTarget.z),
    };

    return cartesianToSpherical(eye, currentTarget, focalLengthMm, roll);
  }

  // Branch B: Fixed or Animated Gaze Mode (No Target Lock)
  let destYaw = P0.yaw;
  if (spec.yawEndRad !== undefined) {
    destYaw = spec.yawEndRad;
  } else if (spec.yawRad !== undefined) {
    destYaw = spec.yawRad;
  } else if (spec.yawDeltaRad !== undefined) {
    destYaw = P0.yaw + spec.yawDeltaRad;
  }

  const destPitch =
    spec.pitchEndRad ?? spec.pitchRad ?? P0.pitch;
  const currentPitch = P0.pitch + u * (destPitch - P0.pitch);
  const currentYaw = P0.yaw + u * shortestAngleDiff(destYaw, P0.yaw);

  const refDist = Math.max(
```

### 10. `src/core/cameraTargetResolver.ts`

- **原文件链接**: [src/core/cameraTargetResolver.ts](https://github.com/taruma/StageFlow/blob/main/src/core/cameraTargetResolver.ts) | **筛选评分**: 12 | **显示行数**: 220/484（已截断）

```ts
/**
 * Camera target anchor resolution and shot-boundary roll/offset reset semantics.
 * Pure Layer 1 module with zero React or DOM dependencies.
 */

import type {
  CameraCueSpec,
  EntityKind,
  EntityShape,
  EvaluatedEntityState,
  SceneEntityDef,
  SphericalPose,
  TargetAnchor,
  Vec3,
} from './types';
import { ENTITY_DEFAULTS } from './constants';
import { rotateVec3YXZ } from './sphericalMath';

export interface EntitySubAnchorRatio {
  xRatio: number;
  yRatio: number;
}

/**
 * Normalized local body-space sub-anchor ratios (relative to live entity width & height).
 * Facing +Z (yaw = 0): anatomical left is +X, anatomical right is -X.
 */
export const ENTITY_SUB_ANCHORS: Readonly<Record<string, EntitySubAnchorRatio>> = {
  head: { xRatio: 0, yRatio: 0.9 },
  eyes: { xRatio: 0, yRatio: 0.9 },
  eye: { xRatio: 0, yRatio: 0.9 },
  shoulder: { xRatio: 0, yRatio: 0.75 },
  chest: { xRatio: 0, yRatio: 0.75 },
  shoulder_l: { xRatio: 0.4, yRatio: 0.77 },
  shoulder_r: { xRatio: -0.4, yRatio: 0.77 },
  waist: { xRatio: 0, yRatio: 0.5 },
  center: { xRatio: 0, yRatio: 0.5 },
  feet: { xRatio: 0, yRatio: 0.05 },
  base: { xRatio: 0, yRatio: 0.05 },
  top: { xRatio: 0, yRatio: 1.0 },
};

export interface MatchedEntityTarget<T> {
  item: T;
  part?: string;
  recognizedPart?: string;
}

export const ZERO_OFFSET: Vec3 = { x: 0, y: 0, z: 0 };

/**
 * Resolves starting roll for a shot:
 * - In standard mode (isContinuous = false): Resets to baselinePose.roll (0 rad) unless explicitly specified or continuing a delta/end (Option A).
 * - In continuous mode (isContinuous = true): Preserves prevPose.roll unless explicitly specified, gliding into authored roll.
 */
export function resolveShotStartRoll(
  spec: CameraCueSpec,
  prevPose: SphericalPose,
  baselinePose: SphericalPose,
  isContinuous = false
): number {
  if (spec.rollStartRad !== undefined) {
    return spec.rollStartRad;
  }
  if (spec.rollDeltaRad !== undefined) {
    return spec.rollRad ?? prevPose.roll;
  }
  if (spec.rollEndRad !== undefined) {
    return prevPose.roll;
  }
  if (spec.rollRad !== undefined) {
    return isContinuous ? prevPose.roll : spec.rollRad;
  }
  return isContinuous ? prevPose.roll : baselinePose.roll;
}

export function resolveShotDestRoll(
  P0: SphericalPose,
  spec: CameraCueSpec,
  baselinePose: SphericalPose,
  isContinuous = false
): number {
  if (spec.rollEndRad !== undefined) {
    return spec.rollEndRad;
  }
  if (spec.rollDeltaRad !== undefined) {
    return P0.roll + spec.rollDeltaRad;
  }
  if (spec.rollRad !== undefined) {
    return spec.rollRad;
  }
  return isContinuous ? P0.roll : baselinePose.roll;
}

/**
 * Resolves starting 3D target offset for a shot:
 * - In standard mode (isContinuous = false): Resets to (0, 0, 0) unless explicitly specified or continuing via target_offset_end (Option A).
 * - In continuous mode (isContinuous = true): Preserves prevOffset unless explicitly specified, gliding into authored offset.
 */
export function resolveShotStartOffset(
  spec: CameraCueSpec,
  prevOffset: Vec3 = ZERO_OFFSET,
  isContinuous = false
): Vec3 {
  if (spec.targetOffsetStart !== undefined) {
    return { ...spec.targetOffsetStart };
  }
  if (spec.targetOffsetEnd !== undefined) {
    return spec.targetOffset ? { ...spec.targetOffset } : { ...prevOffset };
  }
  if (spec.targetOffset !== undefined) {
    return isContinuous ? { ...prevOffset } : { ...spec.targetOffset };
  }
  return isContinuous ? { ...prevOffset } : { ...ZERO_OFFSET };
}

export function resolveShotDestOffset(
  spec: CameraCueSpec,
  prevOffset: Vec3 = ZERO_OFFSET,
  isContinuous = false
): Vec3 {
  if (spec.targetOffsetEnd !== undefined) {
    return { ...spec.targetOffsetEnd };
  }
  if (spec.targetOffset !== undefined) {
    return { ...spec.targetOffset };
  }
  return isContinuous ? { ...prevOffset } : { ...ZERO_OFFSET };
}

/**
 * Matches a target string against entity IDs/labels with exact-match-first disambiguation,
 * falling back to final-dot splitting (`<entityKey>.<part>`) for sub-anchor targeting.
 */
export function matchEntityTargetKey<T>(
  rawKey: string,
  items: Iterable<T>,
  getId: (item: T) => string,
  getLabel?: (item: T) => string | undefined
): MatchedEntityTarget<T> | undefined {
  const clean = rawKey.trim().toLowerCase();
  if (!clean) return undefined;

  const itemList = Array.isArray(items) ? items : Array.from(items);
  const findExact = (key: string): T | undefined =>
    itemList.find((item) => {
      if (getId(item).toLowerCase() === key) return true;
      const lbl = getLabel?.(item)?.trim();
      return lbl ? lbl.toLowerCase() === key : false;
    });

  const exact = findExact(clean);
  if (exact) {
    return { item: exact };
  }

  const dotIdx = clean.lastIndexOf('.');
  if (dotIdx <= 0) {
    return undefined;
  }

  const baseKey = clean.slice(0, dotIdx).trim();
  const part = clean.slice(dotIdx + 1).trim();
  if (!baseKey) {
    return undefined;
  }

  const baseMatch = findExact(baseKey);
  if (!baseMatch) {
    return undefined;
  }

  const recognizedPart =
    part && Object.prototype.hasOwnProperty.call(ENTITY_SUB_ANCHORS, part)
      ? part
      : undefined;

  return {
    item: baseMatch,
    ...(part ? { part } : {}),
    ...(recognizedPart ? { recognizedPart } : {}),
  };
}

/**
 * Computes the unrotated entity-local sub-anchor offset vector from live entity dimensions.
 * Unrecognized or omitted sub-anchor suffixes fall back gracefully to the entity's default ratio.
 */
export function getEntitySubAnchorLocalOffset(
  kind: EntityKind,
  width: number,
  height: number,
  part?: string
): Vec3 {
  const defaultYRatio =
    kind === 'character' ? ENTITY_DEFAULTS.CHARACTER_LOOK_ANCHOR_RATIO : 0.5;
  const cleanPart = part?.trim().toLowerCase();
  const ratio =
    cleanPart && Object.prototype.hasOwnProperty.call(ENTITY_SUB_ANCHORS, cleanPart)
      ? ENTITY_SUB_ANCHORS[cleanPart]
      : undefined;

  if (!ratio) {
    return { x: 0, y: height * defaultYRatio, z: 0 };
  }
  return {
    x: width * ratio.xRatio,
    y: height * ratio.yRatio,
    z: 0,
  };
}

/**
 * Computes a world-space entity sub-anchor point from position, live dimensions,
 * intrinsic YXZ orientation, optional sub-anchor part name, and vertical pivot ratio p in [0, 1].
 */
export function computeRotatedSubAnchorPoint(
  position: Vec3,
  kind: EntityKind,
  width: number,
```

