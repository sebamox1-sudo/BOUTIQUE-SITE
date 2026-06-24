import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { prefersReducedMotion } from '../../utils/animations'
import './CustomCursor.css'

gsap.registerPlugin(useGSAP)
const HOVER_SELECTOR = 'a, button, [role="button"], [data-cursor="hover"]'

function CursorCore() {
  const dotRef = useRef(null)

  useGSAP(
    () => {
      const dot = dotRef.current
      gsap.set(dot, { xPercent: -50, yPercent: -50, opacity: 0 })

      // Solo il movimento del punto, velocissimo e fluido
      const xDot = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3' })
      const yDot = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3' })
      const scaleDot = gsap.quickTo(dot, 'scale', { duration: 0.3, ease: 'power3' })
      const fadeDot = gsap.quickTo(dot, 'opacity', { duration: 0.3, ease: 'power2' })

      const state = { hovering: false, inside: false, seen: false }

      const render = () => {
        const visible = state.inside && state.seen
        fadeDot(visible ? 1 : 0)
        // Quando fai hover su un link, il puntino si ingrandisce (es. 4 volte)
        scaleDot(!visible ? 0 : state.hovering ? 4 : 1) 
        dot.classList.toggle('cursor__dot--hover', visible && state.hovering)
      }

      const onMove = (e) => {
        if (!state.seen) {
          state.seen = true
          state.inside = true
          gsap.set(dot, { x: e.clientX, y: e.clientY })
          render()
        }
        xDot(e.clientX)
        yDot(e.clientY)
      }

      const onOver = (e) => {
        if (e.target.closest(HOVER_SELECTOR) && !state.hovering) {
          state.hovering = true; render()
        }
      }
      const onOut = (e) => {
        if (!e.target.closest(HOVER_SELECTOR) || !state.hovering) return
        const to = e.relatedTarget
        if (to && to.closest && to.closest(HOVER_SELECTOR)) return
        state.hovering = false; render()
      }
      const onWindowLeave = () => { state.inside = false; render() }
      const onWindowEnter = (e) => {
        state.inside = true; state.seen = true
        gsap.set(dot, { x: e.clientX, y: e.clientY }); render()
      }

      window.addEventListener('mousemove', onMove)
      document.addEventListener('mouseover', onOver)
      document.addEventListener('mouseout', onOut)
      document.addEventListener('mouseleave', onWindowLeave)
      document.addEventListener('mouseenter', onWindowEnter)

      return () => {
        window.removeEventListener('mousemove', onMove)
        document.removeEventListener('mouseover', onOver)
        document.removeEventListener('mouseout', onOut)
        document.removeEventListener('mouseleave', onWindowLeave)
        document.removeEventListener('mouseenter', onWindowEnter)
      }
    },
    { scope: dotRef },
  )

  return <div className="cursor__dot" ref={dotRef} aria-hidden="true" />
}

export default function CustomCursor() {
  const enabled =
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !prefersReducedMotion()

  if (!enabled) return null
  return <CursorCore />
}