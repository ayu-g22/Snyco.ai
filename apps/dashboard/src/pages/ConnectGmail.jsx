"use client";

import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const DotMatrix = ({ colors = [[0,0,0]], opacities = [0.04,0.04,0.04,0.04,0.04,0.08,0.08,0.08,0.08,0.14], totalSize = 20, dotSize = 2, shader = '', center = ['x','y'] }) => {
  const uniforms = useMemo(() => {
    let colorsArray = [colors[0],colors[0],colors[0],colors[0],colors[0],colors[0]]
    if (colors.length === 2) colorsArray = [colors[0],colors[0],colors[0],colors[1],colors[1],colors[1]]
    else if (colors.length === 3) colorsArray = [colors[0],colors[0],colors[1],colors[1],colors[2],colors[2]]
    return {
      u_colors: { value: colorsArray.map(c => [c[0]/255, c[1]/255, c[2]/255]), type: 'uniform3fv' },
      u_opacities: { value: opacities, type: 'uniform1fv' },
      u_total_size: { value: totalSize, type: 'uniform1f' },
      u_dot_size: { value: dotSize, type: 'uniform1f' },
      u_reverse: { value: shader.includes('u_reverse_active') ? 1 : 0, type: 'uniform1i' },
    }
  }, [colors, opacities, totalSize, dotSize, shader])
  return <ShaderCanvas source={`
    precision mediump float;
    in vec2 fragCoord;
    uniform float u_time;
    uniform float u_opacities[10];
    uniform vec3 u_colors[6];
    uniform float u_total_size;
    uniform float u_dot_size;
    uniform vec2 u_resolution;
    uniform int u_reverse;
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
      float animation_speed_factor = 0.5;
      vec2 center_grid = u_resolution/2.0/u_total_size;
      float dist_from_center = distance(center_grid, st2);
      float timing_offset_intro = dist_from_center*0.01 + random(st2)*0.15;
      float max_grid_dist = distance(center_grid, vec2(0.0,0.0));
      float timing_offset_outro = (max_grid_dist - dist_from_center)*0.02 + random(st2+42.0)*0.2;
      if(u_reverse == 1){
        opacity *= 1.0 - step(timing_offset_outro, u_time*animation_speed_factor);
        opacity *= clamp(step(timing_offset_outro+0.1, u_time*animation_speed_factor)*1.25, 1.0, 1.25);
      } else {
        opacity *= step(timing_offset_intro, u_time*animation_speed_factor);
        opacity *= clamp((1.0 - step(timing_offset_intro+0.1, u_time*animation_speed_factor))*1.25, 1.0, 1.25);
      }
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
      else if (u.type === 'uniform1i') prepared[k] = { value: u.value }
      else if (u.type === 'uniform1fv') prepared[k] = { value: u.value }
      else if (u.type === 'uniform3fv') prepared[k] = { value: u.value.map(v => new THREE.Vector3().fromArray(v)) }
    }
    prepared['u_time'] = { value: 0 }
    prepared['u_resolution'] = { value: new THREE.Vector2(size.width*2, size.height*2) }
    return new THREE.ShaderMaterial({
      vertexShader: `precision mediump float; uniform vec2 u_resolution; out vec2 fragCoord; void main(){ gl_Position=vec4(position.xy,0.0,1.0); fragCoord=(position.xy+vec2(1.0))*0.5*u_resolution; fragCoord.y=u_resolution.y-fragCoord.y; }`,
      fragmentShader: source,
      uniforms: prepared,
      glslVersion: THREE.GLSL3,
      blending: THREE.CustomBlending,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneFactor,
    })
  }, [size.width, size.height, source])
  return <mesh ref={ref}><planeGeometry args={[2,2]} /><primitive object={material} attach="material" /></mesh>
}

const ShaderCanvas = ({ source, uniforms }) => (
  <Canvas className="absolute inset-0 h-full w-full">
    <ShaderMesh source={source} uniforms={uniforms} />
  </Canvas>
)

const CanvasRevealEffect = ({ animationSpeed=10, colors=[[0,255,255]], dotSize, reverse=false, containerClassName }) => (
  <div className={`h-full relative w-full ${containerClassName||''}`}>
    <div className="h-full w-full">
      <DotMatrix colors={colors} dotSize={dotSize??3} opacities={[0.3,0.3,0.3,0.5,0.5,0.5,0.8,0.8,0.8,1]}
        shader={`${reverse?'u_reverse_active':'false'}_; animation_speed_factor_${animationSpeed.toFixed(1)}_;`} center={['x','y']} />
    </div>
    <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
  </div>
)

const AnimatedNavLink = ({ href, children }) => (
  <a href={href} className="group relative inline-flex overflow-hidden h-5 items-center text-sm">
    <div className="flex flex-col transition-transform duration-300 ease-out group-hover:-translate-y-1/2">
      <span className="text-gray-400">{children}</span>
      <span className="text-white">{children}</span>
    </div>
  </a>
)

const MiniNavbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [shapeClass, setShapeClass] = useState('rounded-full')
  const timerRef = useRef(null)
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (isOpen) { setShapeClass('rounded-xl') }
    else { timerRef.current = setTimeout(() => setShapeClass('rounded-full'), 300) }
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [isOpen])

  const Logo = (
    <div className="flex items-center">
      <span className="text-white font-extrabold text-xl tracking-tight leading-none">sny</span>
      <span className="text-[#3B82F6] font-extrabold text-xl tracking-tight leading-none">co</span>
    </div>
  )

  const links = [
    { label: 'Integrations', href: '/integrations' },
    { label: 'How it works', href: '#' },
    { label: 'Security', href: '#' },
  ]

  return (
    <header className={`fixed top-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pl-6 pr-4 py-3 backdrop-blur-sm ${shapeClass} border border-[#333] bg-[#1f1f1f57] w-[calc(100%-2rem)] sm:w-auto transition-[border-radius] duration-0`}>
      <div className="flex items-center justify-between w-full gap-x-6 sm:gap-x-8">
        {Logo}
        <nav className="hidden sm:flex items-center space-x-6 text-sm">
          {links.map(l => <AnimatedNavLink key={l.label} href={l.href}>{l.label}</AnimatedNavLink>)}
        </nav>
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-green-500/20 bg-green-500/5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-green-400 font-medium">All systems operational</span>
        </div>
        <button className="sm:hidden w-8 h-8 flex items-center justify-center text-gray-300" onClick={() => setIsOpen(!isOpen)}>
          {isOpen
            ? <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
          }
        </button>
      </div>
      <div className={`sm:hidden flex flex-col items-center w-full transition-all duration-300 overflow-hidden ${isOpen ? 'max-h-[500px] opacity-100 pt-4' : 'max-h-0 opacity-0 pointer-events-none'}`}>
        <nav className="flex flex-col items-center space-y-4 w-full">
          {links.map(l => <a key={l.label} href={l.href} className="text-gray-300 hover:text-white transition-colors w-full text-center">{l.label}</a>)}
        </nav>
      </div>
    </header>
  )
}

const ConnectGmail = () => {
  const navigate = useNavigate()
  const [isConnecting, setIsConnecting] = useState(false)
  const [tokenClient, setTokenClient] = useState(null)
  const [isConnectingOutlook, setIsConnectingOutlook] = useState(false)
  const [initialCanvasVisible, setInitialCanvasVisible] = useState(true)
  const [reverseCanvasVisible, setReverseCanvasVisible] = useState(false)
  const connectingTimeoutRef = useRef(null)

  // ── FIX: reset connecting if user comes back to tab without completing auth ──
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isConnecting) {
        // User came back — wait 2s then reset if still stuck
        connectingTimeoutRef.current = setTimeout(() => {
          setIsConnecting(false)
          setReverseCanvasVisible(false)
          setInitialCanvasVisible(true)
        }, 2000)
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (connectingTimeoutRef.current) clearTimeout(connectingTimeoutRef.current)
    }
  }, [isConnecting])

  const resetConnecting = () => {
    setIsConnecting(false)
    setReverseCanvasVisible(false)
    setInitialCanvasVisible(true)
  }

  useEffect(() => {
    if (window.google) {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify email profile openid',
        hint: '',
        prompt: 'select_account',
        error_callback: () => resetConnecting(),
        callback: async (response) => {
          if (response.access_token) {
            localStorage.setItem('google_access_token', response.access_token)
            try {
              const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${response.access_token}` } })
              const userData = await userRes.json()
              if (userData.email) {
                localStorage.setItem('user_email', userData.email)
                localStorage.setItem('user_name', userData.name || 'User')
                localStorage.setItem('google_user_id', userData.sub)
              }
            } catch (err) { console.error('Failed to fetch user info', err) }
            setIsConnecting(false)
            navigate('/gmail/success')
          } else {
            resetConnecting()
          }
        },
      })
      setTokenClient(client)
    }
  }, [navigate])

  const handleGmailConnect = () => {
    if (tokenClient) {
      setIsConnecting(true)
      setReverseCanvasVisible(true)
      setTimeout(() => setInitialCanvasVisible(false), 50)
      tokenClient.requestAccessToken({ prompt: 'select_account' })
    }
  }

  const handleOutlookConnect = () => {
    setIsConnectingOutlook(true)
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
    window.location.href = `${apiUrl}/auth/outlook/auth`
  }

  const Spinner = () => (
    <svg className="animate-spin w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
    </svg>
  )

  return (
    <div className="flex w-full flex-col min-h-screen bg-black relative">
      <div className="absolute inset-0 z-0">
        {initialCanvasVisible && (
          <div className="absolute inset-0">
            <CanvasRevealEffect animationSpeed={3} containerClassName="bg-black" colors={[[255,255,255],[255,255,255]]} dotSize={6} reverse={false} />
          </div>
        )}
        {reverseCanvasVisible && (
          <div className="absolute inset-0">
            <CanvasRevealEffect animationSpeed={4} containerClassName="bg-black" colors={[[255,255,255],[255,255,255]]} dotSize={6} reverse={true} />
          </div>
        )}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,0,0,1)_0%,_transparent_100%)]" />
        <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-black to-transparent" />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
        <MiniNavbar />
        <div className="flex flex-1 flex-col justify-center items-center">
          <div className="w-full mt-[150px] max-w-sm px-4">
            <AnimatePresence mode="wait">
              <motion.div key="connect-step" initial={{ opacity: 0, x: -100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -100 }} transition={{ duration: 0.4, ease: 'easeOut' }} className="space-y-6 text-center">

                <div className="space-y-1">
                  <h1 className="text-[2.5rem] font-bold leading-[1.1] tracking-tight">
                    <span className="text-white">Connect </span>
                    <span className="text-white">sny</span><span className="text-[#3B82F6]">co</span>
                  </h1>
                  <p className="text-[1.8rem] text-white/70 font-light">to your accounts</p>
                </div>

                <div className="space-y-3">

                  {/* Gmail */}
                  <button onClick={handleGmailConnect} disabled={isConnecting}
                    className="backdrop-blur-[2px] w-full flex items-center gap-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full py-3 px-4 transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                    {isConnecting ? <Spinner /> : (
                      <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                    )}
                    <span className="flex-1 text-left">{isConnecting ? 'Connecting...' : 'Connect Gmail Account'}</span>
                  </button>

                  {/* Outlook */}
                  <button onClick={handleOutlookConnect} disabled={isConnectingOutlook}
                    className="backdrop-blur-[2px] w-full flex items-center gap-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full py-3 px-4 transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                    {isConnectingOutlook ? <Spinner /> : (
                      <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                        <path d="M11 11H2V2h9v9z" fill="#F25022"/>
                        <path d="M22 11h-9V2h9v9z" fill="#7FBA00"/>
                        <path d="M11 22H2v-9h9v9z" fill="#00A4EF"/>
                        <path d="M22 22h-9v-9h9v9z" fill="#FFB900"/>
                      </svg>
                    )}
                    <span className="flex-1 text-left">{isConnectingOutlook ? 'Connecting...' : 'Connect Outlook Account'}</span>
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-4 py-1">
                    <div className="h-px bg-white/10 flex-1" />
                    <span className="text-white/40 text-xs tracking-widest uppercase">Coming Soon</span>
                    <div className="h-px bg-white/10 flex-1" />
                  </div>

                  {/* WhatsApp */}
                  <button disabled className="backdrop-blur-[2px] w-full flex items-center gap-3 bg-white/[0.03] text-white/30 border border-white/[0.06] rounded-full py-3 px-4 cursor-not-allowed">
                    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    <span className="flex-1 text-left">Connect WhatsApp</span>
                    <span className="text-[10px] border border-white/10 px-2 py-0.5 rounded-full text-white/20 tracking-widest">SOON</span>
                  </button>

                  {/* Telegram */}
                  <button disabled className="backdrop-blur-[2px] w-full flex items-center gap-3 bg-white/[0.03] text-white/30 border border-white/[0.06] rounded-full py-3 px-4 cursor-not-allowed">
                    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                    </svg>
                    <span className="flex-1 text-left">Connect Telegram</span>
                    <span className="text-[10px] border border-white/10 px-2 py-0.5 rounded-full text-white/20 tracking-widest">SOON</span>
                  </button>

                  {/* Calendar */}
                  <button disabled className="backdrop-blur-[2px] w-full flex items-center gap-3 bg-white/[0.03] text-white/30 border border-white/[0.06] rounded-full py-3 px-4 cursor-not-allowed">
                    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                      <line x1="16" y1="2" x2="16" y2="6"/>
                      <line x1="8" y1="2" x2="8" y2="6"/>
                      <line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                    <span className="flex-1 text-left">Connect Calendar (Google & Outlook)</span>
                    <span className="text-[10px] border border-white/10 px-2 py-0.5 rounded-full text-white/20 tracking-widest">SOON</span>
                  </button>

                  {/* LinkedIn */}
                  <button disabled className="backdrop-blur-[2px] w-full flex items-center gap-3 bg-white/[0.03] text-white/30 border border-white/[0.06] rounded-full py-3 px-4 cursor-not-allowed">
                    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                    <span className="flex-1 text-left">Connect LinkedIn</span>
                    <span className="text-[10px] border border-white/10 px-2 py-0.5 rounded-full text-white/20 tracking-widest">SOON</span>
                  </button>

                  {/* Notion */}
                  <button disabled className="backdrop-blur-[2px] w-full flex items-center gap-3 bg-white/[0.03] text-white/30 border border-white/[0.06] rounded-full py-3 px-4 cursor-not-allowed">
                    <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z"/>
                    </svg>
                    <span className="flex-1 text-left">Connect Notion</span>
                    <span className="text-[10px] border border-white/10 px-2 py-0.5 rounded-full text-white/20 tracking-widest">SOON</span>
                  </button>

                </div>

                <p className="text-xs text-white/40 pt-4">
                  By connecting, you agree to the{' '}
                  <a href="#" className="underline hover:text-white/60 transition-colors">MSA</a>,{' '}
                  <a href="#" className="underline hover:text-white/60 transition-colors">Product Terms</a>,{' '}
                  <a href="#" className="underline hover:text-white/60 transition-colors">Policies</a>,{' '}
                  <a href="#" className="underline hover:text-white/60 transition-colors">Privacy Notice</a>, and{' '}
                  <a href="#" className="underline hover:text-white/60 transition-colors">Cookie Notice</a>.
                </p>

              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConnectGmail
