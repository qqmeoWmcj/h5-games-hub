export interface GameTuning {
  // 车辆手感
  maxSpeed: number; // 基础最高巡航时速（内部单位 m/s，界面按 km/h 显示）
  acceleration: number; // 油门加速度
  turnSensitivity: number; // 转向灵敏度倍率
  driftSlide: number; // 漂移侧滑角度与横滑惯性
  autoAccelerate: boolean; // 单手轻松模式：自动油门

  // 镜头参数
  cameraDistance: number; // 追尾相机距离
  cameraHeight: number; // 追尾相机高度
  baseFov: number; // 常规视场角

  // 光影与氛围
  bloomStrength: number; // 轻度选择性泛光强度
  fogDensity: number; // 远景层次雾气浓度
  sunIntensity: number; // 暖阳主光亮度
  touchControls: boolean; // 手机/鼠标触屏按钮显示
}

export const DEFAULT_TUNING: GameTuning = {
  maxSpeed: 43,
  acceleration: 34,
  turnSensitivity: 1.05,
  driftSlide: 1.0,
  autoAccelerate: false,

  cameraDistance: 9.2,
  cameraHeight: 4.35,
  baseFov: 60,

  bloomStrength: 0.22,
  fogDensity: 0.00072,
  sunIntensity: 1.68,
  touchControls: false,
};

export interface RacerProfile {
  id: string;
  name: string;
  modelUrl: string;
  color: string;
  isPlayer: boolean;
  skill: number; // AI 速度基础系数
  preferredOffset: number; // AI 偏好车道横向偏移 (-1..1)
}

export const RACER_PROFILES: RacerProfile[] = [
  {
    id: 'kirby',
    name: '粉星卡比',
    modelUrl: './models/kart_kirby.glb',
    color: '#ff5b9d',
    isPlayer: true,
    skill: 1.0,
    preferredOffset: 0,
  },
  {
    id: 'star',
    name: '星耀小皇',
    modelUrl: './models/kart_star.glb',
    color: '#ffbe26',
    isPlayer: false,
    skill: 0.995,
    preferredOffset: -0.28,
  },
  {
    id: 'mint',
    name: '薄荷旋风',
    modelUrl: './models/kart_mint.glb',
    color: '#22c799',
    isPlayer: false,
    skill: 0.97,
    preferredOffset: 0.3,
  },
  {
    id: 'sky',
    name: '晴空星仔',
    modelUrl: './models/kart_sky.glb',
    color: '#2fa8ff',
    isPlayer: false,
    skill: 0.945,
    preferredOffset: -0.45,
  },
  {
    id: 'peach',
    name: '蜜桃冲刺',
    modelUrl: './models/kart_peach.glb',
    color: '#ff7c43',
    isPlayer: false,
    skill: 0.92,
    preferredOffset: 0.45,
  },
];

export const KART_WIDTH = 2.15;
export const TOTAL_LAPS = 3;
