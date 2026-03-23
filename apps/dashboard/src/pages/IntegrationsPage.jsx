import { useState, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// ─────────────────────────────────────────────
// DOT GRID SHADER
// ─────────────────────────────────────────────
const DotMatrix = ({ colors = [[0,0,0]], opacities = [0.04,0.04,0.04,0.04,0.04,0.08,0.08,0.08,0.08,0.14], totalSize = 20, dotSize = 2 }) => {
  const uniforms = useMemo(() => ({
    u_colors: { value: [colors[0],colors[0],colors[0],colors[0],colors[0],colors[0]].map(c => [c[0]/255, c[1]/255, c[2]/255]), type: 'uniform3fv' },
    u_opacities: { value: opacities, type: 'uniform1fv' },
    u_total_size: { value: totalSize, type: 'uniform1f' },
    u_dot_size: { value: dotSize, type: 'uniform1f' },
  }), [])
  return <ShaderCanvas source={`
    precision mediump float;
    in vec2 fragCoord;
    uniform float u_time;
    uniform float u_opacities[10];
    uniform vec3 u_colors[6];
    uniform float u_total_size;
    uniform float u_dot_size;
    uniform vec2 u_resolution;
    out vec4 fragColor;
    float PHI = 1.61803398874989484820459;
    float random(vec2 xy){ return fract(tan(distance(xy*PHI,xy)*0.5)*xy.x); }
    void main(){
      vec2 st = fragCoord.xy;
      st.x -= abs(floor((mod(u_resolution.x, u_total_size) - u_dot_size) * 0.5));
      st.y -= abs(floor((mod(u_resolution.y, u_total_size) - u_dot_size) * 0.5));
      float opacity = step(0.0, st.x) * step(0.0, st.y);
      vec2 st2 = vec2(int(st.x/u_total_size), int(st.y/u_total_size));
      float show_offset = random(st2);
      float rand = random(st2 * floor((u_time/5.0) + show_offset + 5.0));
      opacity *= u_opacities[int(rand*10.0)];
      opacity *= 1.0 - step(u_dot_size/u_total_size, fract(st.x/u_total_size));
      opacity *= 1.0 - step(u_dot_size/u_total_size, fract(st.y/u_total_size));
      vec3 color = u_colors[int(show_offset*6.0)];
      opacity *= step(distance(u_resolution/2.0/u_total_size, st2)*0.01 + random(st2)*0.15, u_time*0.5);
      fragColor = vec4(color, opacity);
      fragColor.rgb *= fragColor.a;
    }`} uniforms={uniforms} />
}
const ShaderMesh = ({ source, uniforms }) => {
  const { size } = useThree()
  const ref = useRef()
  useFrame(({ clock }) => { if (ref.current) ref.current.material.uniforms.u_time.value = clock.getElapsedTime() })
  const material = useMemo(() => {
    const prepared = {}
    for (const k in uniforms) {
      const u = uniforms[k]
      if (u.type === 'uniform1f') prepared[k] = { value: u.value }
      else if (u.type === 'uniform1fv') prepared[k] = { value: u.value }
      else if (u.type === 'uniform3fv') prepared[k] = { value: u.value.map(v => new THREE.Vector3().fromArray(v)) }
    }
    prepared['u_time'] = { value: 0 }
    prepared['u_resolution'] = { value: new THREE.Vector2(size.width*2, size.height*2) }
    return new THREE.ShaderMaterial({
      vertexShader: `precision mediump float; uniform vec2 u_resolution; out vec2 fragCoord; void main(){ gl_Position=vec4(position.xy,0.0,1.0); fragCoord=(position.xy+vec2(1.0))*0.5*u_resolution; fragCoord.y=u_resolution.y-fragCoord.y; }`,
      fragmentShader: source, uniforms: prepared, glslVersion: THREE.GLSL3,
      blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
    })
  }, [size.width, size.height, source])
  return <mesh ref={ref}><planeGeometry args={[2,2]} /><primitive object={material} attach="material" /></mesh>
}
const ShaderCanvas = ({ source, uniforms }) => (
  <Canvas className="absolute inset-0 h-full w-full">
    <ShaderMesh source={source} uniforms={uniforms} />
  </Canvas>
)

// ─────────────────────────────────────────────
// REAL SVG LOGOS
// ─────────────────────────────────────────────
const GmailLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path fill="#EA4335" d="M6 36V18l18 11L42 18v18H6z"/>
    <path fill="#FBBC05" d="M6 18l18 11 18-11V12l-18 11L6 12v6z"/>
    <path fill="#34A853" d="M6 12v6l18 11 18-11v-6H6z" opacity=".1"/>
    <path fill="#4285F4" d="M42 12H6l18 11z" opacity=".2"/>
    <path fill="#EA4335" d="M6 12h36v24H6z" opacity="0"/>
    <path fill="none" stroke="#EA4335" strokeWidth="2" d="M6 12h36v24H6z"/>
    <path fill="#EA4335" d="M6 12l18 13 18-13"/>
    <rect x="6" y="12" width="36" height="24" rx="2" fill="none" stroke="#ddd" strokeWidth=".5"/>
    <path d="M6 12l18 13L42 12" fill="none" stroke="#EA4335" strokeWidth="2.5"/>
    <path d="M6 12v24h36V12" fill="white" opacity=".9"/>
    <path d="M6 12l18 13L42 12" fill="none" stroke="#EA4335" strokeWidth="2.5"/>
    <path d="M6 12v24" fill="none" stroke="#34A853" strokeWidth="2"/>
    <path d="M42 12v24" fill="none" stroke="#FBBC05" strokeWidth="2"/>
    <path d="M6 36l12-12m18 12L24 24" fill="none" stroke="#EA4335" strokeWidth="2"/>
  </svg>
)

const OutlookLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <rect x="4" y="8" width="24" height="32" rx="2" fill="#0078D4"/>
    <rect x="22" y="14" width="22" height="20" rx="1.5" fill="#28A8E8"/>
    <circle cx="16" cy="24" r="6" fill="white"/>
    <circle cx="16" cy="24" r="4.2" fill="#0078D4"/>
    <rect x="26" y="18" width="14" height="2" rx="1" fill="white" opacity=".9"/>
    <rect x="26" y="23" width="14" height="2" rx="1" fill="white" opacity=".9"/>
    <rect x="26" y="28" width="10" height="2" rx="1" fill="white" opacity=".9"/>
  </svg>
)

const WhatsAppLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <circle cx="24" cy="24" r="22" fill="#25D366"/>
    <path fill="white" d="M33.6 14.4C31 11.7 27.6 10.2 24 10.2c-7.6 0-13.8 6.2-13.8 13.8 0 2.4.6 4.8 1.8 6.9L10 38l7.3-2c2 1.1 4.3 1.7 6.7 1.7 7.6 0 13.8-6.2 13.8-13.8 0-3.7-1.4-7.1-4.2-9.5zm-9.6 21.2c-2.1 0-4.1-.6-5.9-1.6l-.4-.2-4.5 1.2 1.2-4.4-.3-.5c-1.1-1.8-1.7-3.9-1.7-6 0-6.3 5.1-11.4 11.4-11.4 3 0 5.9 1.2 8 3.3 2.1 2.1 3.3 5 3.3 8 .1 6.3-5 11.6-11.1 11.6zm6.3-8.6c-.3-.2-2-1-2.3-1.1-.3-.1-.6-.2-.8.2-.2.4-.9 1.1-1.1 1.4-.2.2-.4.3-.7.1-2-1-3.4-1.8-4.8-4.2-.4-.6.3-.6 1-2 .1-.2 0-.4-.1-.6-.1-.2-.8-2-.1-2.8.3-.4.6-.5.8-.5h.7c.2 0 .5.1.8.6.3.5 1.1 2.3 1.2 2.5.1.2.2.5 0 .7-.1.2-.3.5-.5.7-.2.2-.4.4-.2.8.2.4 1 1.6 2.2 2.6 1.5 1.3 2.7 1.7 3.1 1.9.4.2.6.1.8-.1l1.2-1.4c.2-.3.5-.2.8-.1l2.5 1.2c.3.2.5.3.6.5.1.4.1 1.2-.2 2-.3.8-1.7 1.5-2.4 1.6-.6.1-1.4.1-2.2-.2-.5-.1-1.1-.4-1.9-.7l-.6-.3z"/>
  </svg>
)

const TelegramLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <circle cx="24" cy="24" r="22" fill="#2AABEE"/>
    <path fill="white" d="M10.4 23.7l24.1-9.3c1.1-.4 2.1.3 1.7 1.8l-4.1 19.4c-.3 1.3-1.1 1.6-2.2 1l-6.2-4.6-3 2.9c-.3.3-.6.6-1.3.6l.5-6.5 11.7-10.6c.5-.4-.1-.7-.8-.2L14.7 27.5l-5.1-1.6c-1.1-.3-1.1-1.1.8-1.8v.6z"/>
  </svg>
)

const GoogleCalLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <rect x="6" y="10" width="36" height="32" rx="3" fill="white"/>
    <rect x="6" y="10" width="36" height="11" rx="3" fill="#4285F4"/>
    <rect x="6" y="17" width="36" height="4" fill="#4285F4"/>
    <rect x="14" y="5" width="4" height="10" rx="2" fill="#4285F4"/>
    <rect x="30" y="5" width="4" height="10" rx="2" fill="#4285F4"/>
    <text x="24" y="35" textAnchor="middle" fontSize="13" fontWeight="800" fill="#4285F4" fontFamily="Arial">31</text>
  </svg>
)

const OutlookCalLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <rect x="6" y="10" width="36" height="32" rx="3" fill="white"/>
    <rect x="6" y="10" width="36" height="11" rx="3" fill="#0078D4"/>
    <rect x="6" y="17" width="36" height="4" fill="#0078D4"/>
    <rect x="14" y="5" width="4" height="10" rx="2" fill="#0078D4"/>
    <rect x="30" y="5" width="4" height="10" rx="2" fill="#0078D4"/>
    <text x="24" y="35" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0078D4" fontFamily="Arial">31</text>
  </svg>
)

const NotionLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <rect x="7" y="5" width="34" height="38" rx="4" fill="#fff"/>
    <path fill="#1a1a1a" d="M14 11.5c-1 0-1.5.8-1.5 1.5v23c0 .8.5 1.5 1.5 1.5h20c1 0 1.5-.7 1.5-1.5v-18L28 11.5H14zm12.5 1.5l5.5 5.5H27c-.3 0-.5-.2-.5-.5V13zm-12 3h9v2h-9v-2zm0 4h14v2H14.5v-2zm0 4h14v2H14.5v-2zm0 4h10v2h-10v-2z"/>
  </svg>
)

const LinkedInLogo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <rect width="48" height="48" rx="8" fill="#0A66C2"/>
    <rect x="10" y="18" width="7" height="20" rx="1.5" fill="white"/>
    <circle cx="13.5" cy="13" r="4.5" fill="white"/>
    <path fill="white" d="M23 18h6v2.5s1.5-2.5 5.5-2.5c5 0 6 3.5 6 7.5V38h-7V27c0-2-.5-4-3-4s-3.5 2-3.5 4v11H23V18z"/>
  </svg>
)

const logoMap = {
  'Gmail': GmailLogo,
  'Outlook': OutlookLogo,
  'WhatsApp': WhatsAppLogo,
  'Telegram': TelegramLogo,
  'Google Calendar': GoogleCalLogo,
  'Outlook Calendar': OutlookCalLogo,
  'Notion': NotionLogo,
  'LinkedIn': LinkedInLogo,
}

// ─────────────────────────────────────────────
// FLOATING ORBIT
// ─────────────────────────────────────────────
const FloatingOrbit = () => {
  const innerLogos = [
    { name: 'Gmail', color: '#EA4335' },
    { name: 'Outlook', color: '#0078D4' },
    { name: 'WhatsApp', color: '#25D366' },
    { name: 'Telegram', color: '#2AABEE' },
  ]
  const outerLogos = [
    { name: 'Google Calendar', color: '#4285F4' },
    { name: 'LinkedIn', color: '#0A66C2' },
    { name: 'Notion', color: '#e2e2e2' },
    { name: 'Outlook Calendar', color: '#0078D4' },
  ]

  return (
    <div className="relative w-72 h-72 mx-auto select-none">
      <style>{`
        @keyframes orbitCW  { from{transform:rotate(0deg)}   to{transform:rotate(360deg)} }
        @keyframes orbitCCW { from{transform:rotate(0deg)}   to{transform:rotate(-360deg)} }
        @keyframes counterCW  { from{transform:translate(-50%,-50%) rotate(0deg)}    to{transform:translate(-50%,-50%) rotate(-360deg)} }
        @keyframes counterCCW { from{transform:translate(-50%,-50%) rotate(0deg)}    to{transform:translate(-50%,-50%) rotate(360deg)} }
      `}</style>

      {/* outer ring border */}
      <div className="absolute rounded-full border border-white/[0.06]" style={{inset:'-16%'}} />
      {/* inner ring border */}
      <div className="absolute inset-[15%] rounded-full border border-white/[0.05]" />

      {/* inner orbit CW */}
      <div className="absolute inset-0" style={{animation:'orbitCW 14s linear infinite'}}>
        {innerLogos.map((logo, i) => {
          const angle = (i / innerLogos.length) * 2 * Math.PI
          const r = 36
          const x = 50 + r * Math.cos(angle)
          const y = 50 + r * Math.sin(angle)
          const Logo = logoMap[logo.name]
          return (
            <div key={logo.name} className="absolute" style={{left:`${x}%`,top:`${y}%`,animation:'counterCW 14s linear infinite'}}>
              <motion.div
                whileHover={{scale:1.15}}
                className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{
                  background:`${logo.color}18`,
                  border:`1px solid ${logo.color}40`,
                  boxShadow:`0 0 18px ${logo.color}25`,
                  transform:'translate(-50%,-50%)',
                  animation:'counterCW 14s linear infinite',
                }}
              >
                {Logo && <Logo size={24}/>}
              </motion.div>
            </div>
          )
        })}
      </div>

      {/* outer orbit CCW */}
      <div className="absolute" style={{inset:'-16%', animation:'orbitCCW 20s linear infinite'}}>
        {outerLogos.map((logo, i) => {
          const angle = (i / outerLogos.length) * 2 * Math.PI + Math.PI/4
          const r = 36
          const x = 50 + r * Math.cos(angle)
          const y = 50 + r * Math.sin(angle)
          const Logo = logoMap[logo.name]
          return (
            <div key={logo.name} className="absolute" style={{left:`${x}%`,top:`${y}%`}}>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center opacity-65"
                style={{
                  background:`${logo.color}12`,
                  border:`1px solid ${logo.color}28`,
                  transform:'translate(-50%,-50%)',
                  animation:'counterCCW 20s linear infinite',
                }}
              >
                {Logo && <Logo size={20}/>}
              </div>
            </div>
          )
        })}
      </div>

      {/* center */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={{
            scale:[1,1.06,1],
            boxShadow:['0 0 24px rgba(37,99,235,0.25)','0 0 44px rgba(37,99,235,0.45)','0 0 24px rgba(37,99,235,0.25)'],
          }}
          transition={{duration:3, repeat:Infinity, ease:'easeInOut'}}
          className="w-16 h-16 rounded-2xl flex items-center justify-center bg-[#0a0a0a] border border-white/10"
        >
          <div className="flex items-center leading-none">
            <span className="text-white font-black text-lg tracking-tight">sny</span>
            <span className="text-[#2563eb] font-black text-lg tracking-tight">co</span>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// NAVBAR
// ─────────────────────────────────────────────
const Navbar = () => {
  const links = [
    { label: 'Features', href: '#' },
    { label: 'Integrations', href: '/integrations' },
    { label: 'Dashboard', href: '/dashboard' },
  ]
  return (
    <header className="fixed top-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-x-8 pl-6 pr-4 py-3 backdrop-blur-sm rounded-full border border-[#333] bg-[#1f1f1f57]">
      <div className="flex items-center gap-0.5">
        <span className="text-white font-extrabold text-base tracking-tight">sny</span>
        <span className="text-[#2563eb] font-extrabold text-base tracking-tight">co</span>
      </div>
      <nav className="hidden sm:flex items-center space-x-6">
        {links.map(l => (
          <a key={l.label} href={l.href} className="group inline-flex overflow-hidden h-5 items-center text-sm">
            <div className="flex flex-col transition-transform duration-300 group-hover:-translate-y-1/2">
              <span className="text-gray-400">{l.label}</span>
              <span className="text-white">{l.label}</span>
            </div>
          </a>
        ))}
      </nav>
      <a href="/" className="px-4 py-1.5 text-xs font-semibold text-black bg-white rounded-full hover:bg-gray-200 transition-colors">
        Connect →
      </a>
    </header>
  )
}

// ─────────────────────────────────────────────
// INTEGRATION DATA
// ─────────────────────────────────────────────
const integrations = [
  {
    category: 'Email',
    items: [
      { name: 'Gmail', desc: 'Read, summarize and AI-draft replies for your Gmail inbox.', status: 'live', color: '#EA4335' },
      { name: 'Outlook', desc: 'Connect Microsoft Outlook for AI-powered email management.', status: 'live', color: '#0078D4' },
    ]
  },
  {
    category: 'Messaging',
    items: [
      { name: 'WhatsApp', desc: 'Manage and respond to WhatsApp messages with AI.', status: 'soon', color: '#25D366' },
      { name: 'Telegram', desc: 'Automate replies and summarize Telegram conversations.', status: 'soon', color: '#2AABEE' },
    ]
  },
  {
    category: 'Calendar',
    items: [
      { name: 'Google Calendar', desc: 'Sync events, set reminders and auto-schedule meetings.', status: 'soon', color: '#4285F4' },
      { name: 'Outlook Calendar', desc: 'Manage Microsoft calendar and meeting invites with AI.', status: 'soon', color: '#0078D4' },
    ]
  },
  {
    category: 'Productivity',
    items: [
      { name: 'Notion', desc: 'Auto-sync email summaries and action items to Notion pages.', status: 'soon', color: '#e2e2e2' },
      { name: 'LinkedIn', desc: 'Draft professional LinkedIn messages and outreach with AI.', status: 'soon', color: '#0A66C2' },
    ]
  },
]

// ─────────────────────────────────────────────
// CARD
// ─────────────────────────────────────────────
const IntegrationCard = ({ name, desc, status, color, index }) => {
  const isLive = status === 'live'
  const cardRef = useRef(null)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)
  const Logo = logoMap[name]

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const r = cardRef.current.getBoundingClientRect()
    setMouse({ x: e.clientX - r.left, y: e.clientY - r.top })
  }

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.21, 0.47, 0.32, 0.98] }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={isLive ? { y: -4, transition: { duration: 0.2 } } : {}}
      className={`relative overflow-hidden rounded-2xl border p-5 flex flex-col gap-4 transition-colors duration-300
        ${isLive ? 'border-white/10 bg-white/[0.03] cursor-pointer' : 'border-white/[0.05] bg-white/[0.015] opacity-45'}`}
    >
      {/* mouse-follow glow */}
      {isLive && hovered && (
        <div className="absolute inset-0 pointer-events-none rounded-2xl"
          style={{ background: `radial-gradient(180px circle at ${mouse.x}px ${mouse.y}px, ${color}18, transparent 70%)` }}
        />
      )}

      {/* top beam sweep */}
      {isLive && (
        <div className="absolute top-0 left-0 right-0 h-px overflow-hidden rounded-t-2xl">
          <motion.div
            initial={{ x: '-100%' }}
            animate={hovered ? { x: '200%' } : { x: '-100%' }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
            className="absolute inset-0 h-px"
            style={{ background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)` }}
          />
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18 }}
            className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-shadow duration-300"
            style={{
              background: `${color}14`,
              border: `1px solid ${color}30`,
              boxShadow: hovered ? `0 0 22px ${color}30` : 'none',
            }}
          >
            {Logo && <Logo size={28} />}
          </motion.div>

          <div className="min-w-0">
            <h3 className="text-white font-semibold text-sm truncate">{name}</h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              {isLive ? (
                <>
                  <motion.span
                    animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                    className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block flex-shrink-0"
                  />
                  <span className="text-[10px] text-green-400 font-bold tracking-wider">LIVE</span>
                </>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-white/15 inline-block flex-shrink-0" />
                  <span className="text-[10px] text-white/25 tracking-widest">COMING SOON</span>
                </>
              )}
            </div>
          </div>
        </div>

        {isLive && (
          <motion.a
            href="/"
            initial={{ opacity: 0, x: 6 }}
            animate={hovered ? { opacity: 1, x: 0 } : { opacity: 0, x: 6 }}
            transition={{ duration: 0.18 }}
            className="text-xs text-white/50 hover:text-white border border-white/10 hover:border-white/30 px-3 py-1.5 rounded-full flex-shrink-0 whitespace-nowrap"
            style={{ pointerEvents: hovered ? 'auto' : 'none' }}
          >
            Connect →
          </motion.a>
        )}
      </div>

      <p className="text-xs text-white/35 leading-relaxed">{desc}</p>

      {/* bottom accent line */}
      {isLive && (
        <div className="absolute bottom-0 left-1/4 right-1/4 h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${color}25, transparent)` }} />
      )}
    </motion.div>
  )
}

// ─────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────
const IntegrationsPage = () => {
  const [filter, setFilter] = useState('All')
  const categories = ['All', 'Email', 'Messaging', 'Calendar', 'Productivity']
  const filtered = filter === 'All' ? integrations : integrations.filter(g => g.category === filter)
  const allItems = integrations.flatMap(g => g.items)
  const liveCount = allItems.filter(i => i.status === 'live').length
  const soonCount = allItems.filter(i => i.status === 'soon').length

  return (
    <div className="min-h-screen bg-black relative overflow-x-hidden">

      {/* background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <DotMatrix colors={[[255,255,255]]} dotSize={3} opacities={[0.02,0.03,0.03,0.04,0.04,0.05,0.05,0.05,0.07,0.09]} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-5%,rgba(37,99,235,0.07),transparent)]" />
        <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-b from-black to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black to-transparent" />
      </div>

      <Navbar />

      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-32 pb-24">

        {/* HERO */}
        <div className="flex flex-col lg:flex-row items-center gap-12 mb-20">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.21,0.47,0.32,0.98] }}
            className="flex-1"
          >
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-white/50 mb-6"
            >
              <motion.span
                animate={{ scale:[1,1.6,1], opacity:[1,0.4,1] }}
                transition={{ duration:2, repeat:Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-[#2563eb] inline-block"
              />
              {liveCount} live · {soonCount} coming soon
            </motion.div>

            <h1 className="text-5xl sm:text-6xl font-black text-white tracking-tight leading-[1.05] mb-5">
              All your tools,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563eb] via-[#60a5fa] to-[#a78bfa]">
                one place.
              </span>
            </h1>
            <p className="text-white/40 text-base max-w-md leading-relaxed mb-8">
              SNYCO plugs into the apps you live in — so your AI assistant has full context to act, reply, and schedule on your behalf.
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              <a href="/" className="px-5 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold rounded-full transition-colors">
                Connect accounts →
              </a>
              <a href="/dashboard" className="px-5 py-2.5 border border-white/10 hover:border-white/25 text-white/50 hover:text-white text-sm rounded-full transition-all">
                Go to dashboard
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.21,0.47,0.32,0.98] }}
            className="flex-shrink-0"
          >
            <FloatingOrbit />
          </motion.div>
        </div>

        {/* filter */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-2 flex-wrap mb-10"
        >
          {categories.map(cat => (
            <motion.button
              key={cat}
              onClick={() => setFilter(cat)}
              whileTap={{ scale: 0.94 }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200
                ${filter === cat ? 'bg-white text-black' : 'border border-white/10 text-white/40 hover:text-white hover:border-white/25'}`}
            >
              {cat}
            </motion.button>
          ))}
        </motion.div>

        {/* cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-10"
          >
            {filtered.map((group) => (
              <div key={group.category}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-[11px] font-bold text-white/20 tracking-widest uppercase">{group.category}</span>
                  <div className="h-px flex-1 bg-white/[0.05]" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {group.items.map((item, i) => <IntegrationCard key={item.name} {...item} index={i} />)}
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-20"
        >
          <div className="relative rounded-3xl border border-white/10 bg-white/[0.02] px-10 py-10 text-center overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_100%,rgba(37,99,235,0.07),transparent)] pointer-events-none" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-px bg-gradient-to-r from-transparent via-[#2563eb]/40 to-transparent" />
            <p className="text-white/30 text-sm mb-1 relative z-10">Missing something?</p>
            <h3 className="text-white font-bold text-2xl mb-3 relative z-10">Request an integration</h3>
            <p className="text-white/30 text-sm mb-6 max-w-xs mx-auto relative z-10">
              We're constantly expanding. Tell us what you'd like to connect next.
            </p>
            <a href="mailto:hello@snyco.ai"
              className="relative z-10 inline-flex items-center gap-2 px-6 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold rounded-full transition-colors">
              Send a request →
            </a>
          </div>
        </motion.div>

      </div>
    </div>
  )
}

export default IntegrationsPage
