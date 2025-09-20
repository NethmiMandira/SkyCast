import { Calendar, Droplets, Wind, Gauge, Sun } from "lucide-react"

export default function ForecastCard({ data }) {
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
    }
    return iconMap[condition.toLowerCase()] || "🌤️"
  }

  const getTemperatureColor = (temp) => {
    if (temp >= 30) return "text-red-500"
    if (temp >= 20) return "text-orange-500"
    if (temp >= 10) return "text-yellow-500"
    if (temp >= 0) return "text-blue-500"
    return "text-blue-700"
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate() + 1)

    if (date.toDateString() === today.toDateString()) {
      return "Today"
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow"
    } else {
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No forecast data available</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center space-x-2 mb-6">
        <Calendar className="w-6 h-6 text-blue-500" />
        <h3 className="text-xl font-bold text-gray-800">5-Day Forecast</h3>
      </div>

      {/* Forecast Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {data.map((day, i) => (
          <div
            key={i}
            className="bg-white/90 backdrop-blur-sm shadow-lg rounded-xl p-4 border border-white/20 hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
          >
            {/* Date Header */}
            <div className="text-center mb-3">
              <p className="font-bold text-gray-800 text-lg">{formatDate(day.dt)}</p>
              <p className="text-xs text-gray-500">
                {new Date(day.dt * 1000).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>

            {/* Weather Icon & Temperature */}
            <div className="text-center mb-4">
              <div className="text-3xl mb-2">{getWeatherIcon(day.weather[0].main)}</div>
              <p className={`text-2xl font-bold ${getTemperatureColor(day.temp.day)} mb-1`}>
                {Math.round(day.temp.day)}°C
              </p>
              <p className="text-sm text-gray-600 capitalize font-medium">{day.weather[0].main}</p>
            </div>

            {/* Weather Details */}
            <div className="space-y-2">
              <div className="flex items-center justify-between bg-blue-50 rounded-lg p-2">
                <div className="flex items-center space-x-2">
                  <Droplets className="w-4 h-4 text-blue-500" />
                  <span className="text-xs text-gray-600">Humidity</span>
                </div>
                <span className="text-sm font-semibold text-gray-800">{day.humidity}%</span>
              </div>

              <div className="flex items-center justify-between bg-green-50 rounded-lg p-2">
                <div className="flex items-center space-x-2">
                  <Wind className="w-4 h-4 text-green-500" />
                  <span className="text-xs text-gray-600">Wind</span>
                </div>
                <span className="text-sm font-semibold text-gray-800">{day.wind_speed.toFixed(1)} m/s</span>
              </div>

              <div className="flex items-center justify-between bg-purple-50 rounded-lg p-2">
                <div className="flex items-center space-x-2">
                  <Gauge className="w-4 h-4 text-purple-500" />
                  <span className="text-xs text-gray-600">Pressure</span>
                </div>
                <span className="text-sm font-semibold text-gray-800">{day.pressure} hPa</span>
              </div>

              {day.sunset && (
                <div className="flex items-center justify-between bg-orange-50 rounded-lg p-2">
                  <div className="flex items-center space-x-2">
                    <Sun className="w-4 h-4 text-orange-500" />
                    <span className="text-xs text-gray-600">Sunset</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-800">{formatTime(day.sunset)}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
