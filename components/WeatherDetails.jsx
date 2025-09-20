"use client"

import { X, Droplets, Wind, Gauge, Sunrise, Sunset, Eye, Thermometer } from "lucide-react"
import ForecastCard from "./ForecastCard"

export default function WeatherDetails({ data, onClose }) {
  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getUVLevel = (uvi) => {
    if (uvi <= 2) return { level: "Low", color: "text-green-500", bg: "bg-green-50" }
    if (uvi <= 5) return { level: "Moderate", color: "text-yellow-500", bg: "bg-yellow-50" }
    if (uvi <= 7) return { level: "High", color: "text-orange-500", bg: "bg-orange-50" }
    if (uvi <= 10) return { level: "Very High", color: "text-red-500", bg: "bg-red-50" }
    return { level: "Extreme", color: "text-purple-500", bg: "bg-purple-50" }
  }

  const uvInfo = data.uvi ? getUVLevel(data.uvi) : { level: "N/A", color: "text-gray-500", bg: "bg-gray-50" }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-3xl font-bold text-gray-800 truncate">{data.name}</h2>
            <p className="text-sm sm:text-base text-gray-600 capitalize truncate">{data.weather[0].description}</p>
          </div>
          <button
            onClick={onClose}
            className="bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full p-2 transition-colors duration-200 ml-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Current Temperature */}
        <div className="p-4 sm:p-6 text-center border-b border-gray-200">
          <p className="text-5xl sm:text-7xl font-bold text-blue-500 mb-1 sm:mb-2">{Math.round(data.main.temp)}°C</p>
          <p className="text-base sm:text-xl text-gray-600">Feels like {Math.round(data.main.feels_like || data.main.temp)}°C</p>
        </div>

        {/* Weather Details Grid */}
        <div className="p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Current Conditions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
            {/* UV Index */}
            <div className={`${uvInfo.bg} rounded-lg p-3 sm:p-4 text-center`}>
              <Eye className={`w-5 h-5 sm:w-6 sm:h-6 ${uvInfo.color} mx-auto mb-1 sm:mb-2`} />
              <p className="text-lg sm:text-2xl font-bold text-gray-800">{data.uvi || "N/A"}</p>
              <p className="text-xs sm:text-sm text-gray-600">UV Index</p>
              <p className={`text-xs ${uvInfo.color} font-medium`}>{uvInfo.level}</p>
            </div>

            {/* Feels Like */}
            <div className="bg-orange-50 rounded-lg p-3 sm:p-4 text-center">
              <Thermometer className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-gray-800">{Math.round(data.main.feels_like || data.main.temp)}°C</p>
              <p className="text-xs sm:text-sm text-gray-600">Feels Like</p>
            </div>

            {/* Wind */}
            <div className="bg-green-50 rounded-lg p-3 sm:p-4 text-center">
              <Wind className="w-5 h-5 sm:w-6 sm:h-6 text-green-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-gray-800">{(data.wind.speed * 3.6).toFixed(1)}</p>
              <p className="text-xs sm:text-sm text-gray-600">Wind (km/h)</p>
            </div>

            {/* Rainfall */}
            <div className="bg-blue-50 rounded-lg p-3 sm:p-4 text-center">
              <Droplets className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-gray-800">{data.rain ? data.rain["1h"] || 0 : 0}mm</p>
              <p className="text-xs sm:text-sm text-gray-600">Rainfall (1h)</p>
            </div>

            {/* Humidity */}
            <div className="bg-cyan-50 rounded-lg p-3 sm:p-4 text-center">
              <Droplets className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-gray-800">{data.main.humidity}%</p>
              <p className="text-xs sm:text-sm text-gray-600">Humidity</p>
            </div>

            {/* Pressure */}
            <div className="bg-purple-50 rounded-lg p-3 sm:p-4 text-center">
              <Gauge className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-gray-800">{data.main.pressure}</p>
              <p className="text-xs sm:text-sm text-gray-600">Pressure (hPa)</p>
            </div>

            {/* Sunrise */}
            <div className="bg-yellow-50 rounded-lg p-3 sm:p-4 text-center">
              <Sunrise className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500 mx-auto mb-1 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-gray-800">{formatTime(data.sys.sunrise)}</p>
              <p className="text-xs sm:text-sm text-gray-600">Sunrise</p>
            </div>

            {/* Sunset */}
            <div className="bg-orange-50 rounded-lg p-3 sm:p-4 text-center">
              <Sunset className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600 mx-auto mb-1 sm:mb-2" />
              <p className="text-lg sm:text-2xl font-bold text-gray-800">{formatTime(data.sys.sunset)}</p>
              <p className="text-xs sm:text-sm text-gray-600">Sunset</p>
            </div>
          </div>
        </div>

        {/* 5-Day Forecast */}
        <div className="p-4 sm:p-6 border-t border-gray-200">
          <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">5-Day Forecast</h3>
          <ForecastCard data={data.forecast} />
        </div>
      </div>
    </div>
  )
}
