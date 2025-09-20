"use client"

import { Heart } from "lucide-react"

export default function WeatherCard({ data, onClick, isFavorite, onToggleFavorite }) {
  const getWeatherIcon = (condition) => {
    const iconMap = {
      clear: "☀️",
      clouds: "☁️",
      rain: "🌧️",
      drizzle: "🌦️",
      thunderstorm: "⛈️",
      snow: "❄️",
      mist: "🌫️",
      fog: "🌫️",
      haze: "🌫️",
      smoke: "🌫️",
      dust: "🌪️",
      sand: "🌪️",
      ash: "🌋",
      squall: "💨",
      tornado: "🌪️",
      // Additional specific conditions
      "few clouds": "🌤️",
      "scattered clouds": "⛅",
      "broken clouds": "☁️",
      "overcast clouds": "☁️",
      "light rain": "🌦️",
      "moderate rain": "🌧️",
      "heavy rain": "🌧️",
      "freezing rain": "🌨️",
      "light snow": "🌨️",
      "heavy snow": "❄️",
    }

    const mainCondition = condition.toLowerCase()
    const description = data.weather[0].description.toLowerCase()

    return iconMap[description] || iconMap[mainCondition] || "🌤️"
  }

  const getTemperatureColor = (temp) => {
    if (temp >= 30) return "text-red-500"
    if (temp >= 20) return "text-orange-500"
    if (temp >= 10) return "text-yellow-500"
    if (temp >= 0) return "text-blue-500"
    return "text-blue-700"
  }

  return (
    <div
      className={`bg-white/90 backdrop-blur-sm shadow-xl rounded-2xl p-4 sm:p-6 mb-3 sm:mb-4 cursor-pointer hover:scale-[1.02] hover:shadow-2xl transition-all duration-300 w-full max-w-md border ${
        isFavorite ? "border-red-300 ring-2 ring-red-200" : "border-white/20"
      }`}
      onClick={onClick}
    >
      {/* Header with location and weather icon */}
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center gap-2 flex-1 pr-2">
          <h2 className="text-lg sm:text-2xl font-bold text-gray-800 break-words leading-tight">{data.name}</h2>
        </div>
        <div className="flex items-center gap-2">
          {/* Favorite toggle button */}
          <button
            aria-label={isFavorite ? "Remove favorite" : "Add favorite"}
            onClick={onToggleFavorite}
            className={`rounded-full p-1 transition-all duration-200 border min-h-[30px] min-w-[30px] flex items-center justify-center ${
              isFavorite
                ? "bg-red-500 text-white border-red-500"
                : "bg-white/80 text-gray-700 border-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
            }`}
          >
            <Heart
              className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`}
            />
          </button>
          <div className="text-3xl sm:text-5xl flex-shrink-0">{getWeatherIcon(data.weather[0].main)}</div>
        </div>
      </div>

      {/* Main Temperature */}
      <div className="text-center mb-3 sm:mb-4">
        <p className={`text-4xl sm:text-6xl font-bold ${getTemperatureColor(data.main.temp)} mb-1 sm:mb-2`}>
          {Math.round(data.main.temp)}°C
        </p>
        <p className="text-gray-600 capitalize text-base sm:text-xl font-medium truncate">{data.weather[0].description}</p>
      </div>

      {/* Click indicator */}
      <div className="mt-3 sm:mt-4 text-center">
        <p className="text-xs sm:text-sm text-gray-500 bg-gray-100 rounded-full px-3 sm:px-4 py-1.5 sm:py-2">
          <span className="hidden sm:inline">Click for detailed weather information</span>
          <span className="sm:hidden">Tap for details</span>
        </p>
      </div>
    </div>
  )
} 