# Gaurav2693/ai-office

- **来源类型**: 扩展检索 (miniature_threejs)
- **仓库 URL**: https://github.com/Gaurav2693/ai-office
- **在线 Demo**: http://skill-deploy-qmm7droauc.vercel.app/
- **Stars**: 75
- **最近更新**: 2026-03-31T06:38:39Z
- **License**: MIT
- **所属维度**: 光影
- **核心视觉亮点**: 箱庭微缩景观构图；圆润游戏 UI / 弹跳反馈；高饱和玩具/粘土光滑质感
- **推荐复用方式**: 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用
- **美学过滤评分**: 7 (美学评分 7 (>=2))
- **仓库描述**: A miniature isometric 3D office where 9 AI agents work, walk, talk, and hold meetings. Built with React 19 + Three.js.
- **Topics**: 3d, ai-agents, ai-office, diorama, interactive, isometric, multi-agent, react, ronin, threejs, visualization, voxel, webgl
- **本地预览图**: `../previews/Gaurav2693__ai-office.png`
- **技术特征标签**: 无显著特征标签
- **提取色值常量**: `#0DEEF3` `#448AFF` `#F5A623` `#00E676` `#E040FB` `#FF9100` `#7C4DFF` `#FF5252` `#CCDDEE`

## 预览图

![Gaurav2693/ai-office preview](../previews/Gaurav2693__ai-office.png)

## 自动技术要点摘要

- 色板常量示例：#0DEEF3, #448AFF, #F5A623, #00E676, #E040FB, #FF9100

## README 摘要

AI Office A miniature isometric 3D world where AI agents work, walk, talk, and hold meetings. Built with React 19 + Three.js · Single-page app · No backend · MIT License What if you could watch AI agents work in a tiny office on your screen? 🔗 Live Preview → **Try it live:** ...

## 核心源码片段（共提取 6 个文件）

### 1. `src/components/HUD.jsx`

- **原文件链接**: [src/components/HUD.jsx](https://github.com/Gaurav2693/ai-office/blob/main/src/components/HUD.jsx) | **筛选评分**: 18 | **显示行数**: 44/44

```jsx
import React from 'react'

const s = {
  hud: {
    position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
    display: 'flex', alignItems: 'center', gap: 16, zIndex: 20,
    background: 'rgba(7,24,44,0.75)', backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.06)', borderRadius: 40, padding: '10px 24px',
    opacity: 0, animation: 'fadeUp 1.2s ease 0.8s forwards',
  },
  clock: { fontFamily: "'Orbitron', sans-serif", fontSize: 13, fontWeight: 500, color: '#0DEEF3', minWidth: 48, textAlign: 'center' },
  div: { width: 1, height: 14, background: 'rgba(255,255,255,0.08)' },
  status: { fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', minWidth: 90, textAlign: 'center' },
}

export default function HUD({ time, timeValue, status, cyberpunk, onTimeChange, onCyberpunk }) {
  return (
    <div style={s.hud}>
      <span style={s.clock}>{time}</span>
      <div style={s.div} />
      <input
        type="range" min="0" max="1440" value={timeValue} step="1"
        onChange={e => onTimeChange(parseInt(e.target.value))}
        style={{
          WebkitAppearance: 'none', appearance: 'none', width: 160, height: 2,
          borderRadius: 1, background: 'rgba(255,255,255,0.1)', outline: 'none', cursor: 'pointer',
        }}
      />
      <div style={s.div} />
      <span style={s.status}>{status}</span>
      <div style={s.div} />
      <button onClick={onCyberpunk} style={{
        background: cyberpunk ? 'rgba(13,238,243,0.15)' : 'none',
        border: `1px solid ${cyberpunk ? '#0DEEF3' : 'rgba(255,255,255,0.15)'}`,
        borderRadius: 20, padding: '4px 12px', color: '#0DEEF3',
        fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 2,
        textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.3s',
      }}>
        {cyberpunk ? 'LIGHTS ON' : 'LIGHTS OFF'}
      </button>
    </div>
  )
}
```

### 2. `src/components/Header.jsx`

- **原文件链接**: [src/components/Header.jsx](https://github.com/Gaurav2693/ai-office/blob/main/src/components/Header.jsx) | **筛选评分**: 8 | **显示行数**: 25/25

```jsx
import React from 'react'

export default function Header() {
  return (
    <div style={{
      position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
      textAlign: 'center', zIndex: 20, pointerEvents: 'none',
      opacity: 0, animation: 'fadeUp 1.2s ease 0.3s forwards'
    }}>
      <h1 style={{
        fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18,
        letterSpacing: 5, textTransform: 'uppercase', color: 'rgba(255,255,255,0.85)', margin: 0,
      }}>
        THE <span style={{ background: 'linear-gradient(135deg, #0DEEF3, #448AFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>OFFICE</span>
      </h1>
      <div style={{
        fontFamily: "'DM Mono', monospace", fontSize: 9, fontWeight: 300,
        letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)', marginTop: 4,
      }}>
        where ai agents work
      </div>
    </div>
  )
}
```

### 3. `src/components/InfoPanel.jsx`

- **原文件链接**: [src/components/InfoPanel.jsx](https://github.com/Gaurav2693/ai-office/blob/main/src/components/InfoPanel.jsx) | **筛选评分**: 8 | **显示行数**: 74/74

```jsx
import React from 'react'

const s = {
  panel: (open) => ({
    position: 'fixed', right: 24, bottom: 68, width: 320, zIndex: 25,
    background: 'rgba(7,24,44,0.92)', backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 24,
    opacity: open ? 1 : 0, transform: open ? 'translateY(0)' : 'translateY(10px)',
    transition: 'all 0.3s ease', visibility: open ? 'visible' : 'hidden',
    pointerEvents: open ? 'all' : 'none',
  }),
  label: { fontFamily: "'DM Mono', monospace", fontSize: 7, letterSpacing: 3, textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)', marginBottom: 6 },
  title: { fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 16, color: '#fff', letterSpacing: 1 },
  text: { fontFamily: "'DM Sans', sans-serif", fontSize: 12, lineHeight: 1.6, color: 'rgba(255,255,255,0.55)', marginTop: 4 },
  link: { fontFamily: "'DM Mono', monospace", fontSize: 10, color: '#0DEEF3', textDecoration: 'none', letterSpacing: 1, display: 'block', marginBottom: 6 },
  divider: { height: 1, background: 'rgba(255,255,255,0.06)', margin: '14px 0' },
  badge: {
    display: 'inline-block', fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 1,
    padding: '2px 8px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.35)', marginRight: 4, marginBottom: 4,
  },
}

export default function InfoPanel({ open }) {
  return (
    <div style={s.panel(open)}>
      <div style={{ marginBottom: 16 }}>
        <div style={s.label}>Project</div>
        <div style={s.title}>THE <span style={{ color: '#0DEEF3' }}>OFFICE</span></div>
        <div style={s.text}>
          A miniature isometric 3D office where 9 AI agents work — each with a name, role, animated screen, and personality. They walk around, have conversations, and hold meetings. Built entirely with React + Three.js.
        </div>
      </div>

      <div style={s.divider} />

      <div style={{ marginBottom: 16 }}>
        <div style={s.label}>Part of</div>
        <div style={s.title}><span style={{ color: '#0DEEF3' }}>RONIN</span></div>
        <div style={s.text}>
          An AI operating system that remembers your taste. RONIN is a native macOS command center with a two-seat intelligence model, 8-gate build pipeline, and taste memory as its primary moat. This office depicts what happens inside — agents collaborating, building, deploying.
        </div>
      </div>

      <div style={s.divider} />

      <div style={{ marginBottom: 16 }}>
        <div style={s.label}>Built by</div>
        <div style={s.title}>Gaurav Mishra</div>
        <div style={s.text}>
          Senior Product Designer & Design-Engineer. 5+ years building enterprise products. Currently building RONIN — shipping the OS that every design-engineer deserves.
        </div>
        <div style={{ marginTop: 8 }}>
          {['Product Design', 'Design Systems', 'SwiftUI', 'React', 'Three.js', 'AI/LLM'].map(b => (
            <span key={b} style={s.badge}>{b}</span>
          ))}
        </div>
      </div>

      <div style={s.divider} />

      <div>
        <div style={s.label}>Links</div>
        <div style={{ marginTop: 6 }}>
          <a style={s.link} href="https://gauravmishra.design/rooms" target="_blank" rel="noreferrer">↗ gauravmishra.design</a>
          <a style={s.link} href="https://github.com/Gaurav2693" target="_blank" rel="noreferrer">↗ github.com/Gaurav2693</a>
          <a style={s.link} href="https://linkedin.com/in/imgaurav2693" target="_blank" rel="noreferrer">↗ linkedin.com/in/imgaurav2693</a>
          <a style={s.link} href="https://twitter.com/GauravM2693" target="_blank" rel="noreferrer">↗ @GauravM2693</a>
        </div>
      </div>
    </div>
  )
}
```

### 4. `src/components/Legend.jsx`

- **原文件链接**: [src/components/Legend.jsx](https://github.com/Gaurav2693/ai-office/blob/main/src/components/Legend.jsx) | **筛选评分**: 8 | **显示行数**: 33/33

```jsx
import React from 'react'

const agents = [
  { name: 'RONIN', color: '#0DEEF3' },
  { name: 'SAGE', color: '#F5A623' },
  { name: 'CIPHER', color: '#00E676' },
  { name: 'MUSE', color: '#E040FB' },
  { name: 'ATLAS', color: '#448AFF' },
  { name: 'FORGE', color: '#FF9100' },
  { name: 'ECHO', color: '#7C4DFF' },
  { name: 'SPARK', color: '#FF5252' },
]

export default function Legend() {
  return (
    <div style={{
      position: 'fixed', bottom: 72, left: '50%', transform: 'translateX(-50%)',
      display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14,
      zIndex: 20, pointerEvents: 'none',
      opacity: 0, animation: 'fadeUp 1.2s ease 1.2s forwards',
    }}>
      {agents.map(a => (
        <div key={a.name} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: a.color, boxShadow: `0 0 4px ${a.color}` }} />
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 1.5, textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>
            {a.name}
          </span>
        </div>
      ))}
    </div>
  )
}
```

### 5. `src/components/Ticker.jsx`

- **原文件链接**: [src/components/Ticker.jsx](https://github.com/Gaurav2693/ai-office/blob/main/src/components/Ticker.jsx) | **筛选评分**: 8 | **显示行数**: 44/44

```jsx
import React from 'react'

const messages = [
  { text: 'RONIN deploying to macOS...', color: '#0DEEF3' },
  { text: 'SAGE analyzing Q1 data pipeline', color: '#F5A623' },
  { text: 'CIPHER pushing build #847 to prod', color: '#00E676' },
  { text: 'MUSE generating brand assets', color: '#E040FB' },
  { text: 'ATLAS mapping user journey v3', color: '#448AFF' },
  { text: 'FORGE deploying orchestrator v10.8', color: '#FF9100' },
  { text: 'ECHO indexing research corpus', color: '#7C4DFF' },
  { text: 'SPARK running regression suite', color: '#FF5252' },
  { text: 'NEXUS routing incoming requests', color: '#CCDDEE' },
  { text: 'RONIN — taste memory sync complete', color: '#0DEEF3' },
  { text: 'FORGE — zero downtime deploy ✓', color: '#FF9100' },
  { text: 'CIPHER — 2,285 tests passing', color: '#00E676' },
]

const doubled = [...messages, ...messages]

export default function Ticker() {
  return (
    <div style={{
      position: 'fixed', top: 55, left: 0, right: 0, zIndex: 20, pointerEvents: 'none',
      overflow: 'hidden', height: 20,
      opacity: 0, animation: 'fadeUpR 1.2s ease 2s forwards',
    }}>
      <div style={{
        display: 'flex', gap: 40, whiteSpace: 'nowrap', width: 'max-content',
        animation: 'tickerScroll 30s linear infinite',
      }}>
        {doubled.map((m, i) => (
          <span key={i} style={{
            fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 2,
            textTransform: 'uppercase', color: m.color, marginRight: 40,
          }}>
            ▸ {m.text}
          </span>
        ))}
      </div>
      <style>{`@keyframes tickerScroll { 0% { transform: translateX(0) } 100% { transform: translateX(-50%) } }`}</style>
    </div>
  )
}
```

### 6. `src/App.jsx`

- **原文件链接**: [src/App.jsx](https://github.com/Gaurav2693/ai-office/blob/main/src/App.jsx) | **筛选评分**: 7 | **显示行数**: 143/143

```jsx
import React, { useRef, useEffect, useState, useCallback } from 'react'
import { createOfficeScene } from './scene/OfficeScene'
import HUD from './components/HUD'
import Header from './components/Header'
import InfoPanel from './components/InfoPanel'
import Ticker from './components/Ticker'
import Legend from './components/Legend'

export default function App() {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const [time, setTime] = useState(600)
  const [status, setStatus] = useState('All Agents Online')
  const [inMeeting, setInMeeting] = useState(false)
  const [cyberpunk, setCyberpunk] = useState(false)
  const [showInfo, setShowInfo] = useState(false)

  useEffect(() => {
    if (!canvasRef.current || sceneRef.current) return

    const scene = createOfficeScene(canvasRef.current, {
      onTimeUpdate: (min) => setTime(min),
      onStatusUpdate: (s) => setStatus(s),
      onMeetingChange: (m) => setInMeeting(m),
    })
    sceneRef.current = scene

    return () => {
      if (sceneRef.current) {
        sceneRef.current.destroy()
        sceneRef.current = null
      }
    }
  }, [])

  const handleTimeChange = useCallback((minutes) => {
    setTime(minutes)
    if (sceneRef.current) sceneRef.current.setTime(minutes)
  }, [])

  const handleCyberpunk = useCallback(() => {
    if (sceneRef.current) {
      sceneRef.current.toggleCyberpunk()
      setCyberpunk(prev => !prev)
    }
  }, [])

  const formatTime = (min) => {
    const h = Math.floor(min / 60)
    const m = Math.floor(min % 60)
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  }

  return (
    <>
      {/* Three.js Canvas Container */}
      <div ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: 0 }} />

      {/* Vignette */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 5, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(0,6,16,0.5) 100%)'
      }} />

      {/* UI Layer */}
      <Header />
      <Ticker />
      <Legend />

      {inMeeting && (
        <div style={{
          position: 'fixed', top: 20, left: 24, zIndex: 20, pointerEvents: 'none',
        }}>
          <div style={{
            fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 2,
            textTransform: 'uppercase', color: '#fff',
            background: 'linear-gradient(135deg, #0DEEF3, #448AFF)',
            padding: '4px 12px', borderRadius: 20,
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%', background: '#fff',
              animation: 'pulse 1.5s ease infinite'
            }} />
            Meeting in Progress
          </div>
        </div>
      )}

      {/* Credit */}
      <div style={{
        position: 'fixed', top: 20, right: 24, zIndex: 20, pointerEvents: 'none', textAlign: 'right',
        opacity: 0, animation: 'fadeUpR 1.2s ease 1.5s forwards'
      }}>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 7, letterSpacing: 3, textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)' }}>Built by</div>
        <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 10, letterSpacing: 1, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>Gaurav</div>
      </div>

      {/* Hint */}
      <div style={{
        position: 'fixed', top: 72, left: '50%', transform: 'translateX(-50%)',
        fontFamily: "'DM Mono', monospace", fontSize: 8, letterSpacing: 3,
        textTransform: 'uppercase', color: 'rgba(255,255,255,0.2)',
        zIndex: 20, pointerEvents: 'none',
        opacity: 0, animation: 'fadeUp 1s ease 2.5s forwards, fadeOut 1s ease 7s forwards'
      }}>
        drag to orbit · scroll to zoom · slide to change time
      </div>

      <HUD
        time={formatTime(time)}
        timeValue={time}
        status={status}
        cyberpunk={cyberpunk}
        onTimeChange={handleTimeChange}
        onCyberpunk={handleCyberpunk}
      />

      <button
        onClick={() => setShowInfo(!showInfo)}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 25,
          width: 32, height: 32, borderRadius: '50%',
          background: 'rgba(7,24,44,0.75)', backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.08)',
          color: showInfo ? '#0DEEF3' : 'rgba(255,255,255,0.5)',
          fontFamily: "'DM Mono', monospace", fontSize: 12,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >i</button>

      <InfoPanel open={showInfo} />

      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateX(-50%) translateY(8px) } to { opacity:1; transform:translateX(-50%) translateY(0) } }
        @keyframes fadeUpR { from { opacity:0; transform:translateY(6px) } to { opacity:1; transform:translateY(0) } }
        @keyframes fadeOut { to { opacity:0 } }
        @keyframes pulse { 0%,100% { opacity:1; transform:scale(1) } 50% { opacity:0.4; transform:scale(1.5) } }
      `}</style>
    </>
  )
}
```

