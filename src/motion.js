import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function usePageMotion(scope) {
  useLayoutEffect(() => {
    const media = gsap.matchMedia(scope.current)
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const select = gsap.utils.selector(scope.current)
      const blocks = select('.about-images, .about-text, #menu .section-header, .book-desk, #gallery .section-header, .gallery-item, .quote-content, .visit-intro, .visit-view')
      for (const block of blocks) {
        gsap.from(block, {
          y: 22, opacity: 0.35, duration: 0.65, ease: 'power2.out',
          immediateRender: false, clearProps: 'opacity,transform',
          scrollTrigger: { trigger: block, start: 'top 94%', once: true },
        })
      }

      // Flipping to a longer menu page or dismissing the offer moves the
      // sections below it. Keep their animation start positions in sync.
      let frame = 0
      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => ScrollTrigger.refresh())
      })
      observer.observe(scope.current)
      return () => {
        observer.disconnect()
        cancelAnimationFrame(frame)
      }
    })

    media.add('(min-width: 960px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.visit-photo', { yPercent: -3.5, scale: 1.09 }, {
        yPercent: 3.5, scale: 1.09, ease: 'none',
        scrollTrigger: { trigger: '.visit-view', start: 'top bottom', end: 'bottom top', scrub: true },
      })
    })
    return () => media.revert()
  }, [scope])
}

