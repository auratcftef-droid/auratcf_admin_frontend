'use client'

import { useState, useEffect } from 'react'
import { Clock, MapPin, Cloud, Sun, CloudRain, Wind, Droplets } from 'lucide-react'

interface WeatherData {
  temp: number
  condition: string
  humidity: number
  windSpeed: number
  location: string
  icon: string
}

interface LocationData {
  city: string
  country: string
  timezone: string
}

export default function SolutionWidget() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [weather, setWeather] = useState<WeatherData>({
    temp: 22,
    condition: 'Partly Cloudy',
    humidity: 65,
    windSpeed: 12,
    location: 'Paris, France',
    icon: 'cloud'
  })
  const [location, setLocation] = useState<LocationData>({
    city: 'Paris',
    country: 'France',
    timezone: 'Europe/Paris'
  })

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          try {
            // Get location name from coordinates (using reverse geocoding)
            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=fr`
            )
            const data = await response.json()
            if (data.city && data.countryName) {
              setLocation({
                city: data.city,
                country: data.countryName,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
              })
              setWeather(prev => ({
                ...prev,
                location: `${data.city}, ${data.countryName}`
              }))

              // Get weather data for this location
              try {
                const weatherResponse = await fetch(
                  `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relativehumidity_2m,windspeed_10m`
                )
                const weatherData = await weatherResponse.json()
                if (weatherData.current_weather) {
                  const temp = Math.round(weatherData.current_weather.temperature)
                  const windSpeed = Math.round(weatherData.current_weather.windspeed)
                  const humidity = weatherData.hourly.relativehumidity_2m[0]
                  
                  let condition = 'Clear'
                  let icon = 'sun'
                  const weatherCode = weatherData.current_weather.weathercode
                  
                  if (weatherCode >= 1 && weatherCode <= 3) {
                    condition = 'Partly Cloudy'
                    icon = 'cloud'
                  } else if (weatherCode >= 45 && weatherCode <= 48) {
                    condition = 'Foggy'
                    icon = 'cloud'
                  } else if (weatherCode >= 51 && weatherCode <= 67) {
                    condition = 'Rainy'
                    icon = 'rain'
                  } else if (weatherCode >= 71 && weatherCode <= 77) {
                    condition = 'Snowy'
                    icon = 'cloud'
                  }

                  setWeather({
                    temp,
                    condition,
                    humidity,
                    windSpeed,
                    location: `${data.city}, ${data.countryName}`,
                    icon
                  })
                }
              } catch (weatherError) {
                console.log('Weather API unavailable, using default data')
              }
            }
          } catch (error) {
            console.log('Location API unavailable, using default data')
          }
        },
        (error) => {
          console.log('Geolocation denied, using default location')
        }
      )
    }

    return () => clearInterval(timer)
  }, [])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    })
  }

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    }
    return date.toLocaleDateString('fr-FR', options)
  }

  const getWeatherIcon = (iconType: string) => {
    switch (iconType) {
      case 'sun':
        return <Sun className="w-5 h-5 text-yellow-500" />
      case 'cloud':
        return <Cloud className="w-5 h-5 text-[hsl(var(--foreground))]0" />
      case 'rain':
        return <CloudRain className="w-5 h-5 text-blue-500" />
      default:
        return <Sun className="w-5 h-5 text-yellow-500" />
    }
  }

  const getBackgroundImage = () => {
    const hour = currentTime.getHours()
    if (hour >= 6 && hour < 12) {
      return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' // Morning
    } else if (hour >= 12 && hour < 18) {
      return 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' // Afternoon
    } else if (hour >= 18 && hour < 21) {
      return 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' // Evening
    } else {
      return 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)' // Night
    }
  }

  return (
    <div 
      className="rounded-xl overflow-hidden shadow-lg mb-6 text-white relative"
      style={{ background: getBackgroundImage() }}
    >
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-[hsl(var(--background))]/20" />
      
      <div className="relative p-6">
        {/* Clock Section */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-white/80" />
            <span className="text-3xl font-light text-white">
              {formatTime(currentTime)}
            </span>
          </div>
        </div>

        {/* Date Section */}
        <div className="text-sm text-white/90 mb-6 capitalize">
          {formatDate(currentTime)}
        </div>

        {/* Weather Section */}
        <div className="bg-[hsl(var(--background))]/10 backdrop-blur-sm rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-white">
                {getWeatherIcon(weather.icon)}
              </div>
              <div>
                <div className="text-2xl font-semibold text-white">
                  {weather.temp}°C
                </div>
                <div className="text-sm text-white/80">
                  {weather.condition}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-sm text-white/80 mb-1">
                <Droplets className="w-3 h-3" />
                {weather.humidity}%
              </div>
              <div className="flex items-center gap-1 text-sm text-white/80">
                <Wind className="w-3 h-3" />
                {weather.windSpeed} km/h
              </div>
            </div>
          </div>
        </div>

        {/* Location Section */}
        <div className="flex items-center gap-2 text-sm text-white/90">
          <MapPin className="w-4 h-4" />
          <span>{weather.location}</span>
        </div>
      </div>
    </div>
  )
}
