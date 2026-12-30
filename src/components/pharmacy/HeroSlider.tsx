'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const SLIDES = [
  {
    // slide 1 — replace: female doctor close face
    url: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=1600&h=560&q=85&auto=format&fit=crop&crop=top&focalpoint=0.5,0.1',
    alt: 'Female doctor smiling',
  },
  {
    // slide 2 — replace: doctor talking to patient, faces visible
    url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1600&q=85&auto=format&fit=crop&crop=top',
    alt: 'Doctor talking to patient',
  },
  {
    // slide 3 — medicine/pills close up
    url: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=1600&q=85&auto=format&fit=crop&crop=center',
    alt: 'Medicine close up',
  },
  {
    // slide 4 — keep: doctor consulting patient
    url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1600&q=85&auto=format&fit=crop&crop=top',
    alt: 'Doctor consulting patient',
  },
  {
    // slide 5 — replace: doctor and patient close
    url: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=1600&q=85&auto=format&fit=crop&crop=top',
    alt: 'Doctor with patient',
  },
  {
    // slide 6 — keep: female doctor portrait
    url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=1600&q=85&auto=format&fit=crop&crop=top',
    alt: 'Female doctor portrait',
  },
  {
    // slide 7 — keep: doctor with stethoscope
    url: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=1600&q=85&auto=format&fit=crop&crop=top',
    alt: 'Doctor with stethoscope',
  },
  {
    // slide 8 — replace: doctor face close up
    url: 'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=1600&q=85&auto=format&fit=crop&crop=top',
    alt: 'Doctor close up',
  },
  {
    // slide 9 — replace: doctor patient conversation
    url: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=1600&q=85&auto=format&fit=crop&crop=top',
    alt: 'Doctor patient conversation',
  },
  {
    // slide 10 — keep: medical professional
    url: 'https://images.unsplash.com/photo-1543333995-a78aea2eee50?w=1600&q=85&auto=format&fit=crop&crop=top',
    alt: 'Medical professional',
  },
]

interface HeroSliderProps {
  pharmacyName: string
  storeSlug: string
  themeColor: string
  themeFrom: string
  themeTo: string
}

export function HeroSlider({ pharmacyName, storeSlug, themeColor, themeFrom, themeTo }: HeroSliderProps) {
  const [current, setCurrent] = useState(0)
  const [animating, setAnimating] = useState(false)

  const go = (index: number) => {
    if (animating) return
    setAnimating(true)
    setCurrent((index + SLIDES.length) % SLIDES.length)
    setTimeout(() => setAnimating(false), 600)
  }

  useEffect(() => {
    const timer = setInterval(() => go(current + 1), 4500)
    return () => clearInterval(timer)
  }, [current])

  return (
    <div className="relative w-full h-[520px] md:h-[600px] overflow-hidden bg-slate-900">
      {/* Slides */}
      {SLIDES.map((slide, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: i === current ? 1 : 0 }}
        >
          <img
            src={slide.url}
            alt={slide.alt}
            className="w-full h-full object-cover object-center"
          />
        </div>
      ))}

      {/* Gradient overlay — bottom-heavy so text pops */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
      {/* Theme color tint */}
      <div className="absolute inset-0 opacity-30" style={{ background: `linear-gradient(135deg, ${themeFrom}, ${themeTo})` }} />

      {/* Content — bottom left */}
      <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-1 text-xs text-white/90 font-medium mb-4">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Licensed Pharmacy
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight drop-shadow-lg">
            {pharmacyName}
          </h1>
          <div className="flex flex-wrap gap-3">
            <a href="#products"
              className="rounded-full px-6 py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90 shadow-lg"
              style={{ backgroundColor: themeColor }}>
              Browse Products
            </a>
            <a href="#contact"
              className="rounded-full px-6 py-2.5 text-sm font-semibold text-white bg-white/15 backdrop-blur-sm border border-white/25 hover:bg-white/25 transition-all">
              Contact Us
            </a>
          </div>
        </div>
      </div>

      {/* Prev / Next arrows */}
      <button
        onClick={() => go(current - 1)}
        className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/30 backdrop-blur-sm border border-white/15 flex items-center justify-center text-white hover:bg-black/50 transition-all"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={() => go(current + 1)}
        className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/30 backdrop-blur-sm border border-white/15 flex items-center justify-center text-white hover:bg-black/50 transition-all"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Dot indicators */}
      <div className="absolute bottom-6 right-8 md:right-12 flex gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            className="transition-all duration-300 rounded-full"
            style={{
              width: i === current ? 24 : 8,
              height: 8,
              backgroundColor: i === current ? themeColor : 'rgba(255,255,255,0.4)',
            }}
          />
        ))}
      </div>

      {/* Slide counter */}
      <div className="absolute top-4 right-4 text-xs text-white/60 font-medium tabular-nums">
        {current + 1} / {SLIDES.length}
      </div>
    </div>
  )
}
