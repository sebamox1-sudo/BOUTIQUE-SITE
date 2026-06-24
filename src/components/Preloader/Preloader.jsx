import { useRef, useMemo } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import './Preloader.css'

gsap.registerPlugin(useGSAP)

/* ── SVG canvas ────────────────────────────────────────────────────────── *
 *  A square proportion (300x300) perfectly frames a single Monogram.
 * ─────────────────────────────────────────────────────────────────────── */
const W = 300
const H = 300

export default function Preloader({
  progress = 0,
  isComplete = false,
  failedCount = 0,
  onExited,
}) {
  const root = useRef(null)
  const markRef = useRef(null)
  const maskRectRef = useRef(null)
  const breathRef = useRef(null)
  const reducedMotion = useRef(false)

  const uid = useMemo(() => Math.random().toString(36).slice(2, 10), [])
  const filterId = `silk-edge-${uid}`
  const maskId = `silk-mask-${uid}`

  useGSAP(
    () => {
      reducedMotion.current =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (reducedMotion.current) {
        gsap.set(maskRectRef.current, { attr: { y: 0, height: H } })
      }
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (reducedMotion.current) return
      breathRef.current = gsap.to(markRef.current, {
        scale: 1.02,
        duration: 4,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        transformOrigin: 'center center',
      })
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (reducedMotion.current) return
      const p = Math.min(progress, 1)
      gsap.to(maskRectRef.current, {
        attr: {
          y: H * (1 - p),
          height: Math.max(H * p, 0.5),
        },
        duration: 0.9,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    },
    { dependencies: [progress], scope: root },
  )

  useGSAP(
    () => {
      if (!isComplete) return

      if (reducedMotion.current) {
        gsap.set(root.current, { autoAlpha: 0 })
        onExited?.()
        return
      }

      breathRef.current?.kill()

      const tl = gsap.timeline({
        defaults: { ease: 'expo.inOut' },
        onComplete: () => onExited?.(),
      })

      tl.to(maskRectRef.current, {
        attr: { y: 0, height: H },
        duration: 0.6,
        ease: 'power2.out',
      })
      .to({}, { duration: 0.3 })
      /* Bloom: Slower, more cinematic dissolve for a fashion editorial */
      .to(
        markRef.current,
        {
          scale: 3.5,
          filter: 'blur(30px) brightness(1.8)',
          autoAlpha: 0,
          duration: 1.8,
          transformOrigin: 'center center',
        },
        '-=0.1',
      )
      .to(root.current, { autoAlpha: 0, duration: 1.2 }, '<0.4')
    },
    { dependencies: [isComplete], scope: root },
  )

  return (
    <div
      className="preloader"
      ref={root}
      role="status"
      aria-live="polite"
      aria-label="Caricamento"
    >
      <div className="preloader__fog preloader__fog--a" aria-hidden="true" />
      <div className="preloader__fog preloader__fog--b" aria-hidden="true" />
      <div className="preloader__fog preloader__fog--c" aria-hidden="true" />

      <div className="preloader__mark" ref={markRef}>
        <svg
          className="preloader__svg"
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <filter
              id={filterId}
              x="-20%"
              y="-5%"
              width="140%"
              height="110%"
            >
              {/* Reduced frequency and scale to mimic a smooth silk fabric wave instead of jagged ink */}
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.015 0.02"
                numOctaves={2}
                seed={12}
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale={6}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>

            <mask id={maskId}>
              <rect x="0" y="0" width={W} height={H} fill="black" />
              <rect
                ref={maskRectRef}
                x={-W}
                y={H}
                width={W * 3}
                height={0}
                fill="white"
                filter={`url(#${filterId})`}
              />
            </mask>
          </defs>

          {/* ── Monogram ────────────────────────────────────────────── */}
          <text
            className="preloader__monogram"
            x={W / 2}
            y={H / 2}
            textAnchor="middle"
            dominantBaseline="central"
            mask={`url(#${maskId})`}
          >
            M
          </text>
        </svg>
      </div>

      <div className="preloader__debug" aria-hidden="true">
        {Math.round(Math.min(progress, 1) * 100)}%
        {failedCount > 0 && (
          <span className="preloader__debug-warn">
            {' '}· ⚠ {failedCount} asset mancante/i
          </span>
        )}
      </div>
    </div>
  )
}