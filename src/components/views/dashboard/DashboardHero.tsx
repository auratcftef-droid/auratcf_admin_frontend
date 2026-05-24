"use client"

import { useAuth } from "@/contexts/AuthContext"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Clock, CalendarDays, Cloud } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const bgImages = [
  "/images/monument2.jpg",
  "/images/monument3.jpg",
  "/images/monument5.jpg",
  "/images/monument6.jpg",
]

/** Open-Meteo current weather (no API key). Default: Yaoundé. */
async function fetchWeather(lat: number, lon: number) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
  const res = await fetch(url)
  if (!res.ok) throw new Error("weather")
  return res.json()
}

function weatherLabel(code: number): string {
  if ([0].includes(code)) return "Dégagé"
  if ([1, 2, 3].includes(code)) return "Partiellement nuageux"
  if ([45, 48].includes(code)) return "Brouillard"
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "Pluvieux"
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Neige"
  return "Nuageux"
}

export function DashboardHero() {
  const { user } = useAuth()
  const [now, setNow] = useState(() => new Date())
  const [weather, setWeather] = useState<{
    temp: number
    humidity: number
    wind: number
    label: string
    city: string
  } | null>(null)

  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || user?.email || "Administrateur"

  const [bgIndex, setBgIndex] = useState(0)
  const autoPlayRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const resetAutoPlay = () => {
    if (autoPlayRef.current) clearTimeout(autoPlayRef.current)
    autoPlayRef.current = setTimeout(() => {
      setBgIndex(p => (p + 1) % bgImages.length)
    }, 8000)
  }

  const prevBg = () => { setBgIndex(p => (p - 1 + bgImages.length) % bgImages.length); resetAutoPlay() }
  const nextBg = () => { setBgIndex(p => (p + 1) % bgImages.length); resetAutoPlay() }

  useEffect(() => {
    resetAutoPlay()
    return () => { if (autoPlayRef.current) clearTimeout(autoPlayRef.current) }
  }, [bgIndex])

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    let cancelled = false
    const lat = 3.848
    const lon = 11.502
    fetchWeather(lat, lon)
      .then((data) => {
        if (cancelled || !data?.current) return
        const c = data.current
        setWeather({
          temp: Math.round(c.temperature_2m),
          humidity: c.relative_humidity_2m,
          wind: Math.round(c.wind_speed_10m),
          label: weatherLabel(c.weather_code),
          city: "Yaoundé, CM",
        })
      })
      .catch(() => {
        if (!cancelled) setWeather(null)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const timeStr = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  const dateStr = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-lg">
      {/* Background image layer */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Image
          key={bgIndex}
          src={bgImages[bgIndex]}
          alt=""
          fill
          className="object-cover opacity-[0.18] transition-opacity duration-1000"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-slate-800/60 to-slate-900/80" />
      </div>
      <div className="relative flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden shrink-0 text-white/70 hover:bg-white/10 hover:text-white md:inline-flex"
            aria-label="Précédent"
            onClick={prevBg}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="min-w-0 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Administration</p>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Bienvenue, {displayName}</h2>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-sm backdrop-blur-sm">
                <Clock className="h-4 w-4 shrink-0 opacity-80" />
                {timeStr}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-sm capitalize backdrop-blur-sm">
                <CalendarDays className="h-4 w-4 shrink-0 opacity-80" />
                {dateStr}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button asChild size="sm" className="bg-white text-slate-900 hover:bg-white/90">
                <Link href="/content">Nouveau contenu</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10">
                <Link href="/analytics">Rapport</Link>
              </Button>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden shrink-0 text-white/70 hover:bg-white/10 hover:text-white md:inline-flex"
            aria-label="Suivant"
            onClick={nextBg}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <div
          className={cn(
            "w-full shrink-0 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md md:w-[280px]",
            !weather && "animate-pulse"
          )}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">Météo</p>
          {weather ? (
            <>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums">{weather.temp}°C</span>
                <Cloud className="h-6 w-6 text-sky-200" aria-hidden />
              </div>
              <p className="text-sm text-white/80">{weather.label}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-white/70">
                <div>
                  <span className="block text-white/45">Humidité</span>
                  {weather.humidity}%
                </div>
                <div>
                  <span className="block text-white/45">Vent</span>
                  {weather.wind} km/h
                </div>
              </div>
              <p className="mt-2 text-xs text-white/50">{weather.city}</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-white/60">Chargement météo…</p>
          )}
        </div>
      </div>
    </section>
  )
}
