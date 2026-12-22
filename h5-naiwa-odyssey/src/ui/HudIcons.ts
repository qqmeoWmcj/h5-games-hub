import type { CopyAbility, HeroId } from '../types';

export interface AbilityUiMeta {
  label: string;
  color: string;
  shadow: string;
  svg: string;
}

const INK = '#4A2B16';

/**
 * 《星之奶比 · 阳光奶酪湾》标题立体 SVG 艺术字徽标
 * 纯手工卡通厚涂风：无渐变 ID 冲突、无英文黑药丸，适配多种圆体回退宽度
 */
export const TITLE_LOGO_SVG = `
<svg class="title-logo-svg" viewBox="0 0 640 236" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="星之奶比：阳光奶酪湾">
  <!-- 背后阳光奶酪云朵底托 -->
  <path d="M108 140 C86 140 72 124 76 104 C64 88 74 64 98 62 C110 38 142 32 164 48 C184 26 226 24 252 44 C282 20 356 20 386 44 C412 24 454 26 474 48 C496 32 528 38 540 62 C564 64 574 88 562 104 C566 124 552 140 530 140 Z"
        fill="#FFF8E2" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
  <!-- 云朵下方暖橘阴影层 -->
  <path d="M114 140 L524 140 C542 140 554 128 552 114 C536 128 516 130 492 128 L146 128 C122 130 102 128 86 114 C84 128 96 140 114 140 Z"
        fill="#FFE5A3"/>

  <!-- 融化奶酪波浪装饰条 -->
  <path d="M138 112 Q164 128 188 112 T238 112 T288 112 T338 112 T388 112 T438 112 T488 112"
        stroke="#FFB608" stroke-width="10" stroke-linecap="round" opacity="0.55"/>

  <!-- 左上角俏皮大金星 -->
  <g transform="translate(86, 56) rotate(-14)">
    <path d="M0 -24 L7 -8 L24 -6 L11 6 L15 23 L0 14 L-15 23 L-11 6 L-24 -6 L-7 -8 Z"
          fill="#FFE24A" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="-5" cy="-4" r="3.5" fill="#FFFDF4"/>
  </g>

  <!-- 右上角糖果小星星与闪光点 -->
  <g transform="translate(550, 52) rotate(16)">
    <path d="M0 -20 L6 -6 L20 -5 L9 5 L12 19 L0 12 L-12 19 L-9 5 L-20 -5 L-6 -6 Z"
          fill="#FF9F2E" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
    <circle cx="-3" cy="-3" r="3" fill="#FFFDF4"/>
  </g>
  <circle cx="516" cy="30" r="6" fill="#2CD888" stroke="${INK}" stroke-width="4"/>
  <circle cx="132" cy="28" r="5" fill="#35C6FF" stroke="${INK}" stroke-width="3.5"/>

  <!-- 主标题立体阴影底层 -->
  <text x="320" y="116" text-anchor="middle" class="svg-logo-main svg-logo-shadow">星之奶比</text>
  <!-- 主标题可可棕粗描边 + 奶酪渐变感双层填色 -->
  <text x="320" y="109" text-anchor="middle" class="svg-logo-main svg-logo-fill">星之奶比</text>

  <!-- 下方微翘薄荷×奶橙游园丝带 -->
  <g transform="translate(320, 178) rotate(-1.5)">
    <!-- 丝带左右燕尾折角 -->
    <path d="M-196 -14 L-156 -20 L-156 26 L-198 18 L-184 2 Z" fill="#18A866" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M196 -14 L156 -20 L156 26 L198 18 L184 2 Z" fill="#18A866" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <!-- 丝带立体下边 -->
    <rect x="-166" y="-22" width="332" height="54" rx="26" fill="#14965A" stroke="${INK}" stroke-width="6.5"/>
    <!-- 丝带主体正面 -->
    <rect x="-166" y="-27" width="332" height="52" rx="25" fill="#2CD888" stroke="${INK}" stroke-width="6.5"/>
    <!-- 顶部软糖亮条 -->
    <rect x="-136" y="-20" width="272" height="10" rx="5" fill="#7BF2B7" opacity="0.85"/>
    <!-- 丝带两颗金钉 -->
    <circle cx="-142" cy="-1" r="6" fill="#FFE24A" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="142" cy="-1" r="6" fill="#FFE24A" stroke="${INK}" stroke-width="3.5"/>
    <text x="0" y="9" text-anchor="middle" class="svg-logo-sub">阳光奶酪湾</text>
  </g>
</svg>
`;

/**
 * 定制动态奶比头像（卡比式左下角状态簇）
 * 严格遵照：暖黄哑光 #FFB608、宽眼距绿虹膜 #1BC173 + 黑瞳零眼白、无龙角长尾
 */
export function renderAvatarSvg(heroId: HeroId, mood: 'happy' | 'hurt' | 'power'): string {
  // 不同奶科角色头部小特征（背面底层装饰）
  let backEars = '';
  let topFeature = '';

  switch (heroId) {
    case 'naitun':
      // 奶豚：扁圆麻薯脸 + 天灵盖标志性灰白棋盘格 + 1KB 小圆环
      topFeature = `
        <rect x="27" y="9" width="10" height="6" rx="2" fill="#E4E7EC" stroke="${INK}" stroke-width="2.2"/>
        <rect x="27" y="9" width="5" height="3" fill="#B8C0CC"/>
        <rect x="32" y="12" width="5" height="3" fill="#B8C0CC"/>
        <circle cx="32" cy="7" r="4.2" fill="none" stroke="#35C6FF" stroke-width="2.6"/>
        <circle cx="32" cy="7" r="4.2" fill="none" stroke="${INK}" stroke-width="1"/>
      `;
      break;
    case 'naigou':
      // 奶狗：两侧可爱垂耳
      backEars = `
        <ellipse cx="10" cy="34" rx="6.5" ry="12" transform="rotate(14 10 34)" fill="#F39C08" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="54" cy="34" rx="6.5" ry="12" transform="rotate(-14 54 34)" fill="#F39C08" stroke="${INK}" stroke-width="3"/>
      `;
      break;
    case 'naiji':
      // 奶鸡：头顶三瓣小红鸡冠
      topFeature = `
        <path d="M25 14 C24 6 29 5 31 10 C33 4 38 6 37 11 C40 8 43 11 40 15 Z"
              fill="#FF5376" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      `;
      break;
    case 'naishu':
      // 奶鼠：一对圆圆大耳朵
      backEars = `
        <circle cx="15" cy="18" r="8" fill="#FFB608" stroke="${INK}" stroke-width="3"/>
        <circle cx="15" cy="18" r="4.2" fill="#FFE08A"/>
        <circle cx="49" cy="18" r="8" fill="#FFB608" stroke="${INK}" stroke-width="3"/>
        <circle cx="49" cy="18" r="4.2" fill="#FFE08A"/>
      `;
      break;
    case 'naidan':
      // 奶蛋：头顶俏皮蛋壳冠
      topFeature = `
        <path d="M18 22 L23 11 L29 17 L34 9 L40 17 L46 12 L48 22 Q33 17 18 22 Z"
              fill="#FFFDF6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      `;
      break;
    case 'naikang':
      // 奶康：头顶软糖小呆毛
      topFeature = `
        <path d="M31 14 C28 5 39 3 41 11 C38 11 35 12 34 15"
              fill="#FFB608" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      `;
      break;
    default:
      // 奶蛙默认：圆润双腮高光
      topFeature = `
        <ellipse cx="26" cy="18" rx="7" ry="2.6" fill="#FFE87A" opacity="0.85"/>
      `;
      break;
  }

  // 根据状态切换表情
  let face = '';
  if (mood === 'hurt') {
    face = `
      <!-- > < 委屈闭眼 -->
      <path d="M18 30 L24 34 L18 38" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M46 30 L40 34 L46 38" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- 波形小委屈嘴 -->
      <path d="M27 42 Q30 39 32 42 Q34 45 37 42" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <!-- 额头蓝色小汗滴 -->
      <path d="M49 17 C51 21 53 23 51 26 C49 28 46 27 46 24 C46 22 48 20 49 17 Z"
            fill="#5BE2FF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    `;
  } else if (mood === 'power') {
    face = `
      <!-- 宽眼距绿虹膜黑瞳 + 闪亮星眼 -->
      <circle cx="21" cy="34" r="4.6" fill="#1BC173" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="21" cy="34" r="2.7" fill="#18120E"/>
      <circle cx="19.6" cy="32.2" r="1.5" fill="#FFFFFF"/>
      <circle cx="43" cy="34" r="4.6" fill="#1BC173" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="43" cy="34" r="2.7" fill="#18120E"/>
      <circle cx="41.6" cy="32.2" r="1.5" fill="#FFFFFF"/>
      <!-- 元气张嘴笑 -->
      <path d="M26 40 Q32 48 38 40 Z" fill="#FF5376" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="14.5" cy="40" rx="3.4" ry="2.2" fill="#FF7B93" opacity="0.8"/>
      <ellipse cx="49.5" cy="40" rx="3.4" ry="2.2" fill="#FF7B93" opacity="0.8"/>
    `;
  } else {
    face = `
      <!-- 经典奶系生物基因：宽眼距绿虹膜 + 黑瞳 + 零眼白 + 水平小嘴缝 -->
      <circle cx="21" cy="34" r="4.5" fill="#1BC173" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="21" cy="34" r="2.6" fill="#18120E"/>
      <circle cx="19.8" cy="32.4" r="1.2" fill="#FFFFFF"/>
      <circle cx="43" cy="34" r="4.5" fill="#1BC173" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="43" cy="34" r="2.6" fill="#18120E"/>
      <circle cx="41.8" cy="32.4" r="1.2" fill="#FFFFFF"/>
      <!-- 标志水平小嘴缝 + 腮红 -->
      <path d="M27.5 41.5 Q32 43.2 36.5 41.5" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="14.5" cy="39.5" rx="3.2" ry="2" fill="#FF8599" opacity="0.68"/>
      <ellipse cx="49.5" cy="39.5" rx="3.2" ry="2" fill="#FF8599" opacity="0.68"/>
    `;
  }

  const headRx = heroId === 'naitun' ? 23.5 : 21.5;
  const headRy = heroId === 'naitun' ? 18 : 19.5;
  const headCy = heroId === 'naitun' ? 35 : 34;

  return `
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    ${backEars}
    <!-- 麻薯暖黄头部主体 -->
    <ellipse cx="32" cy="${headCy}" rx="${headRx}" ry="${headRy}" fill="#FFB608" stroke="${INK}" stroke-width="3.2"/>
    <!-- 底部暖橙阴影 -->
    <path d="M13 ${headCy + 6} Q32 ${headCy + headRy + 4} 51 ${headCy + 6} Q32 ${headCy + headRy - 2} 13 ${headCy + 6} Z" fill="#F08F00" opacity="0.55"/>
    <!-- 顶部软胶高光 -->
    <ellipse cx="26" cy="${headCy - 11}" rx="8" ry="3.2" transform="rotate(-12 26 ${headCy - 11})" fill="#FFE478" opacity="0.85"/>
    <!-- 奶油小下巴兜 -->
    <ellipse cx="32" cy="${headCy + 11}" rx="11" ry="5.5" fill="#FFF7DE"/>
    ${topFeature}
    ${face}
  </svg>
  `;
}

export function renderHeartSvg(filled: boolean): string {
  if (!filled) {
    return `
    <svg viewBox="0 0 28 26" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M14 23.5 C14 23.5 3.2 16.4 3.2 9.2 C3.2 5.4 6.2 2.8 9.6 2.8 C11.8 2.8 13.3 4 14 5.4 C14.7 4 16.2 2.8 18.4 2.8 C21.8 2.8 24.8 5.4 24.8 9.2 C24.8 16.4 14 23.5 14 23.5 Z"
            fill="#6E4932" fill-opacity="0.45" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    </svg>`;
  }
  return `
  <svg viewBox="0 0 28 26" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M14 23.5 C14 23.5 3.2 16.4 3.2 9.2 C3.2 5.4 6.2 2.8 9.6 2.8 C11.8 2.8 13.3 4 14 5.4 C14.7 4 16.2 2.8 18.4 2.8 C21.8 2.8 24.8 5.4 24.8 9.2 C24.8 16.4 14 23.5 14 23.5 Z"
          fill="#FF4A71" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M14 21.8 C18.5 18.4 23.4 13.8 23.4 9.5 C23.4 13.5 18 17.8 14 20.6 Z" fill="#D4224D"/>
    <ellipse cx="8.8" cy="7.5" rx="2.8" ry="1.6" transform="rotate(-25 8.8 7.5)" fill="#FFC4D2"/>
  </svg>`;
}

export const COIN_SVG = `
<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="16" cy="17" r="12.5" fill="#E07D00" stroke="${INK}" stroke-width="2.8"/>
  <circle cx="16" cy="15.5" r="12.2" fill="#FFE042" stroke="${INK}" stroke-width="2.8"/>
  <circle cx="16" cy="15.5" r="8.2" fill="#FFB814" stroke="#E07D00" stroke-width="1.6"/>
  <rect x="14.2" y="10.2" width="3.6" height="10.6" rx="1.8" fill="#FFF7BE"/>
  <ellipse cx="11.5" cy="9" rx="3.4" ry="1.5" transform="rotate(-28 11.5 9)" fill="#FFFFFF" opacity="0.85"/>
</svg>
`;

export function renderStarSlotSvg(filled: boolean): string {
  if (!filled) {
    return `
    <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M16 3.5 L19.8 11.4 L28.5 12.6 L22.1 18.7 L23.7 27.4 L16 23.2 L8.3 27.4 L9.9 18.7 L3.5 12.6 L12.2 11.4 Z"
            fill="#3B2314" fill-opacity="0.32" stroke="#FFF9E6" stroke-width="2.4" stroke-linejoin="round"/>
    </svg>`;
  }
  return `
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M16 3.5 L19.8 11.4 L28.5 12.6 L22.1 18.7 L23.7 27.4 L16 23.2 L8.3 27.4 L9.9 18.7 L3.5 12.6 L12.2 11.4 Z"
          fill="#FFD93B" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M16 14 L23.7 27.4 L16 23.2 L8.3 27.4 Z" fill="#F59E00" opacity="0.45"/>
    <circle cx="13.5" cy="11.5" r="2.1" fill="#FFFDF5"/>
    <circle cx="13.8" cy="15.5" r="1.3" fill="${INK}"/>
    <circle cx="18.2" cy="15.5" r="1.3" fill="${INK}"/>
  </svg>`;
}

export function renderAllySlotSvg(filled: boolean): string {
  if (!filled) {
    return `
    <svg viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="15" cy="15" r="11.5" fill="#3B2314" fill-opacity="0.32" stroke="#FFF9E6" stroke-width="2.2" stroke-dasharray="3.5 2.5"/>
      <circle cx="11.5" cy="14" r="1.4" fill="#FFF9E6" opacity="0.65"/>
      <circle cx="18.5" cy="14" r="1.4" fill="#FFF9E6" opacity="0.65"/>
    </svg>`;
  }
  return `
  <svg viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="15" cy="15" r="11.8" fill="#FFB608" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="15" cy="20" rx="6.2" ry="3.4" fill="#FFF7DE"/>
    <circle cx="10.8" cy="14" r="2.3" fill="#1BC173"/>
    <circle cx="10.8" cy="14" r="1.2" fill="#18120E"/>
    <circle cx="19.2" cy="14" r="2.3" fill="#1BC173"/>
    <circle cx="19.2" cy="14" r="1.2" fill="#18120E"/>
    <path d="M12.5 18.2 H17.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

export const ABILITY_META: Record<CopyAbility, AbilityUiMeta> = {
  none: {
    label: '嗷呜吸入',
    color: '#FFF6D6',
    shadow: '#E6B84C',
    svg: `
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M23 14 C23 19 19 23 14 23 C9 23 5 19 5 14 C5 9.5 8.5 6 13 6 C17 6 19.8 8.8 19.8 12.5 C19.8 15.6 17.4 18 14.4 18 C11.8 18 10 16.2 10 13.8 C10 11.8 11.5 10.5 13.4 10.5"
            stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="13.5" cy="13.5" r="2.2" fill="#FF7396"/>
    </svg>`,
  },
  fire: {
    label: '爆竹火蛙',
    color: '#FF7034',
    shadow: '#C73B0B',
    svg: `
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M14.5 3 C15.2 7 19.5 9.5 19.5 15.2 C19.5 19.5 16.6 24 12.5 24 C8.2 24 6 20.5 6 16.5 C6 12.2 9.4 9.5 10.2 6.8 C11.5 8.4 12.6 9 13.2 8.2 C13.8 6.8 13.8 4.8 14.5 3 Z"
            fill="#FFE24A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M13 13.5 C15.5 15.4 16 18.5 13.6 21 C11.4 21 10 18.8 10.4 16.4 C10.8 15 11.8 14.2 13 13.5 Z" fill="#FF4D2E"/>
    </svg>`,
  },
  bubble: {
    label: '啵啵水泡',
    color: '#35C6FF',
    shadow: '#0E8AD4',
    svg: `
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12.5" cy="15.5" r="8.2" fill="#8AEFFF" stroke="${INK}" stroke-width="2.4"/>
      <ellipse cx="9.8" cy="12.5" rx="2.6" ry="1.5" transform="rotate(-30 9.8 12.5)" fill="#FFFFFF"/>
      <circle cx="21.5" cy="8.2" r="4.2" fill="#BDF6FF" stroke="${INK}" stroke-width="2.2"/>
      <circle cx="20.2" cy="7" r="1.2" fill="#FFFFFF"/>
    </svg>`,
  },
  star: {
    label: '星光巨掌',
    color: '#FFD93B',
    shadow: '#DB8A00',
    svg: `
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M15.5 2.5 L8.2 15 H14 L12 25.5 L20.8 12.5 H14.8 Z"
            fill="#FFE84F" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    </svg>`,
  },
  vending: {
    label: '塞满嘴贩卖机',
    color: '#2CD888',
    shadow: '#129A5C',
    svg: `
    <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="6" y="3.5" width="16" height="21" rx="4" fill="#37B8FF" stroke="${INK}" stroke-width="2.4"/>
      <rect x="9" y="6.8" width="10" height="7" rx="1.8" fill="#FFFDF4" stroke="${INK}" stroke-width="1.6"/>
      <rect x="9" y="16.2" width="10" height="4.5" rx="1.4" fill="#231E16"/>
      <circle cx="11.5" cy="10.2" r="1.3" fill="#FF5376"/>
      <circle cx="14.2" cy="10.2" r="1.3" fill="#FFE24A"/>
      <circle cx="16.8" cy="10.2" r="1.3" fill="#2CD888"/>
    </svg>`,
  },
};

export const MEME_BADGE_SVG = {
  lychee: `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="13" r="8" fill="#FF4466" stroke="${INK}" stroke-width="2.2"/>
      <path d="M12 5 L15 2 M12 5 L9 2.5" stroke="#2CD888" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="9.5" cy="11" r="1.1" fill="#FFD1DB"/>
      <circle cx="14.5" cy="12.5" r="1.1" fill="#FFD1DB"/>
      <circle cx="11.5" cy="16" r="1.1" fill="#FFD1DB"/>
    </svg>`,
  gentleman: `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="6.5" y="5" width="11" height="11" rx="2" fill="#2D3247" stroke="${INK}" stroke-width="2.2"/>
      <rect x="6.5" y="12.5" width="11" height="3" fill="#FF5376"/>
      <path d="M3 16.5 H21" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`,
  frogmilk: `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M7 8 L12 4 L17 8 V20 H7 Z" fill="#FFFDF4" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="7" y="11" width="10" height="5.5" fill="#2CD888"/>
      <circle cx="12" cy="13.8" r="2" fill="#FFB608" stroke="${INK}" stroke-width="1.2"/>
    </svg>`,
};

export const PIXEL_ICON_SVG = `
<svg viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="4" y="4" width="6" height="6" rx="1" fill="#FF5376" stroke="${INK}" stroke-width="1.8"/>
  <rect x="10" y="4" width="6" height="6" rx="1" fill="#FFE24A" stroke="${INK}" stroke-width="1.8"/>
  <rect x="16" y="4" width="6" height="6" rx="1" fill="#2CD888" stroke="${INK}" stroke-width="1.8"/>
  <rect x="4" y="10" width="6" height="6" rx="1" fill="#35C6FF" stroke="${INK}" stroke-width="1.8"/>
  <rect x="10" y="10" width="6" height="6" rx="1" fill="#FFFDF4" stroke="${INK}" stroke-width="1.8"/>
  <rect x="16" y="10" width="6" height="6" rx="1" fill="#FF8C24" stroke="${INK}" stroke-width="1.8"/>
  <rect x="4" y="16" width="6" height="6" rx="1" fill="#9B4DFF" stroke="${INK}" stroke-width="1.8"/>
  <rect x="10" y="16" width="6" height="6" rx="1" fill="#35C6FF" stroke="${INK}" stroke-width="1.8"/>
  <rect x="16" y="16" width="6" height="6" rx="1" fill="#FFE24A" stroke="${INK}" stroke-width="1.8"/>
</svg>
`;

export function renderSoundIconSvg(muted: boolean): string {
  if (muted) {
    return `
    <svg viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5 10 H9 L14.5 5.5 V20.5 L9 16 H5 Z" fill="#C9B7A2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M18 9.5 L23 16.5 M23 9.5 L18 16.5" stroke="#FF4466" stroke-width="2.8" stroke-linecap="round"/>
    </svg>`;
  }
  return `
  <svg viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M5 10 H9 L14.5 5.5 V20.5 L9 16 H5 Z" fill="#FFE24A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M17.8 9.4 C19.5 11.2 19.5 14.8 17.8 16.6" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M20.8 6.8 C23.6 10.2 23.6 15.8 20.8 19.2" stroke="#18A866" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;
}

export const HELP_ICON_SVG = `
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M9.2 9.2 C9.2 7.2 10.6 6 12.4 6 C14.3 6 15.6 7.1 15.6 8.8 C15.6 10.4 14.4 11.1 13.1 11.9 C12.3 12.4 12 13 12 14"
        stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="12" cy="17.8" r="1.7" fill="${INK}"/>
</svg>
`;

export const BOSS_EMBLEM_SVG = `
<svg viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- 爆炸头紫红轮廓 -->
  <circle cx="19" cy="16" r="12" fill="#9B4DFF" stroke="${INK}" stroke-width="2.6"/>
  <circle cx="11" cy="13" r="6" fill="#B575FF"/>
  <circle cx="27" cy="13" r="6" fill="#7B2CE8"/>
  <!-- 雷霆金脸 -->
  <rect x="11" y="16" width="16" height="14" rx="6" fill="#FFB608" stroke="${INK}" stroke-width="2.4"/>
  <!-- 炫酷黑墨镜 -->
  <rect x="10" y="18.5" width="8" height="4.8" rx="1.4" fill="#181826" stroke="#FFE24A" stroke-width="1.2"/>
  <rect x="20" y="18.5" width="8" height="4.8" rx="1.4" fill="#181826" stroke="#FFE24A" stroke-width="1.2"/>
  <path d="M18 20.5 H20" stroke="#FFE24A" stroke-width="1.4"/>
  <!-- 酷笑小嘴 -->
  <path d="M15.5 26 Q19 28 22.5 25.2" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  <!-- 小闪电 -->
  <path d="M31 4 L27 11 H30.5 L29 17 L34.5 9.5 H31 Z" fill="#FFE24A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
</svg>
`;
