"use client"

import { useState, useEffect } from "react"
import {
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
} from "firebase/auth"
import { doc, setDoc, onSnapshot } from "firebase/firestore"
import { auth, db } from "./firebase"
import SearchBar from "./components/SearchBar"
import WeatherCard from "./components/WeatherCard"
import WeatherDetails from "./components/WeatherDetails"
import ForecastCard from "./components/ForecastCard"
import GoogleSignInButton from "./components/GoogleSignInButton.jsx"
import SignOutButton from "./components/SignOutButton.jsx"
import { X, CloudSun, Heart, Trash2, Loader2, User } from "lucide-react"

const API_KEY = "7bddd4b8245dd3748dbb6a052dc11568"
const provider = new GoogleAuthProvider()




export default function App() {
  const [user, setUser] = useState(null)

  const [weatherList, setWeatherList] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("weatherList")
      return saved ? JSON.parse(saved) : []
    }
    return []
  })

  const [favorites, setFavorites] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("favorites")
      return saved ? JSON.parse(saved) : []
    }
    return []
  })

  const [selectedCity, setSelectedCity] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState("all")
  const [signingIn, setSigningIn] = useState(false)
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    localStorage.setItem("weatherList", JSON.stringify(weatherList))
  }, [weatherList])

  useEffect(() => {
    let unsubscribeSnapshot = null

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)

      if (currentUser) {
        const docRef = doc(db, "users", currentUser.uid)
        unsubscribeSnapshot = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data()
            setFavorites(data.favorites ?? [])
            setWeatherList(data.weatherList ?? [])
          } else {
            setDoc(docRef, { favorites: [], weatherList: [] }, { merge: true })
          }
        })
      }
    })

    return () => {
      unsubscribeAuth()
      if (unsubscribeSnapshot) unsubscribeSnapshot()
    }
  }, [])

  const login = async () => {
    try {
      setSigningIn(true)
      await signInWithPopup(auth, provider)
    } catch (err) {
      console.error("Login failed", err)
    } finally {
      setSigningIn(false)
    }
  }

  const logout = () => {
    setUser(null)
    setSelectedCity(null)
    signOut(auth).catch((err) => console.error("Sign out failed", err))
  }

  const toggleFavorite = (cityName, e) => {
    e.stopPropagation()
    setFavorites((prev) => {
      const updatedFavorites = prev.includes(cityName)
        ? prev.filter((name) => name !== cityName)
        : [cityName, ...prev] // Add to front for latest favorite first

      if (user) {
        const docRef = doc(db, "users", user.uid)
        setDoc(docRef, { favorites: updatedFavorites }, { merge: true })
      }
      return updatedFavorites
    })
  }

  const fetchWeather = async (city) => {
    try {
      setLoading(true)
      setError(null)

      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
      )
      const data = await res.json()
      if (data.cod !== 200) {
        setError("City not found! Please check the spelling.")
        setLoading(false)
        return
      }

      const { coord } = data
      let uvIndex = 0
      try {
        const uvRes = await fetch(
          `https://api.openweathermap.org/data/2.5/uvi?lat=${coord.lat}&lon=${coord.lon}&appid=${API_KEY}`
        )
        const uvData = await uvRes.json()
        uvIndex = uvData.value ?? 0
      } catch {}

      const resForecast = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${coord.lat}&lon=${coord.lon}&units=metric&appid=${API_KEY}`
      )
      const forecastData = await resForecast.json()

      const dailyForecasts = []
      const processedDates = new Set()
      if (forecastData.list) {
        forecastData.list.forEach((item) => {
          const date = new Date(item.dt * 1000).toDateString()
          if (!processedDates.has(date) && dailyForecasts.length < 5) {
            processedDates.add(date)
            dailyForecasts.push({
              dt: item.dt,
              temp: { day: item.main.temp },
              weather: [{ main: item.weather[0].main }],
              humidity: item.main.humidity,
              wind_speed: item.wind.speed,
              pressure: item.main.pressure,
              sunset: null,
            })
          }
        })
      }

      const fullData = {
        name: data.name,
        main: { ...data.main, feels_like: data.main.feels_like ?? data.main.temp },
        weather: data.weather,
        wind: data.wind,
        sys: data.sys,
        rain: data.rain ?? { "1h": 0 },
        uvi: uvIndex,
        forecast: dailyForecasts,
        searchedAt: Date.now(), // Add timestamp for latest search tracking
      }

      setWeatherList((prev) => {
        // Remove existing city if it exists, then add to front
        const filteredList = prev.filter((w) => w.name !== fullData.name)
        const updatedList = [fullData, ...filteredList]

        if (user) {
          const docRef = doc(db, "users", user.uid)
          setDoc(docRef, { weatherList: updatedList }, { merge: true })
        }

        return updatedList
      })

      setLoading(false)
    } catch (err) {
      console.error(err)
      setError("Failed to fetch weather data.")
      setLoading(false)
    }
  }

  const removeCity = (cityName, e) => {
    e.stopPropagation()
    
    // Remove from weather list
    setWeatherList((prev) => {
      const newWeatherList = prev.filter((city) => city.name !== cityName)
      if (user) {
        const docRef = doc(db, "users", user.uid)
        setDoc(docRef, { weatherList: newWeatherList }, { merge: true })
      }
      return newWeatherList
    })
    
    // Remove from favorites and sync to Firebase
    setFavorites((prev) => {
      const newFavorites = prev.filter((name) => name !== cityName)
      if (user) {
        const docRef = doc(db, "users", user.uid)
        setDoc(docRef, { favorites: newFavorites }, { merge: true })
      }
      return newFavorites
    })
    
    // Close details if this city is currently selected
    if (selectedCity?.name === cityName) setSelectedCity(null)
  }

  const clearAllCities = () => {
    setWeatherList([])
    setFavorites([])
    setSelectedCity(null)
    if (user) {
      const docRef = doc(db, "users", user.uid)
      setDoc(docRef, { weatherList: [], favorites: [] }, { merge: true })
    }
  }

  const displayedWeather =
    activeTab === "favorites"
      ? weatherList.filter((city) => favorites.includes(city.name))
      : weatherList

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-400 via-blue-500 to-purple-600 p-4 sm:p-6">
        <div className="bg-white/10 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 shadow-xl border border-white/20 max-w-md w-full flex flex-col items-center space-y-4 sm:space-y-6">
          <div className="text-center">
            <CloudSun className="w-12 h-12 sm:w-14 sm:h-14 text-white mx-auto mb-3" />
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white drop-shadow">
              SkyCast
            </h1>
            <p className="mt-2 text-sm sm:text-base font-medium text-white/80 px-2">
              Sign in with Google to save favorites and sync your weather data.
            </p>
          </div>
          <GoogleSignInButton onClick={login} loading={signingIn} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-purple-600 flex flex-col items-center">
      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-40 w-full bg-white/10 backdrop-blur-xl border-b border-white/20">
        <div className="mx-auto w-full max-w-3xl px-3 sm:px-4 py-2 sm:py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <CloudSun className="w-6 h-6 sm:w-8 sm:h-8 text-white drop-shadow" />
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white drop-shadow tracking-tight">
              SkyCast
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full text-white border border-white/30">
              <User className="w-4 h-4 opacity-90" />
              <span className="truncate max-w-[140px]">{user.displayName}</span>
            </div>
            <div className="flex md:hidden items-center bg-white/20 px-2 py-1 rounded-full text-white border border-white/30">
              <User className="w-3 h-3 opacity-90" />
            </div>
            <SignOutButton onSignedOut={logout} />
          </div>
        </div>
      </header>

      {/* SearchBar */}
      <div className="w-full flex justify-center mt-4 sm:mt-6 md:mt-8 px-4">
        <div className="w-full max-w-md mx-auto">
          <SearchBar onSearch={fetchWeather} />
        </div>
      </div>

      <div className="w-full max-w-3xl px-3 sm:px-4 pt-4 sm:pt-6 pb-4">
        

        {/* Error alert */}
        {error && (
          <div className="mt-4 relative bg-red-500/90 backdrop-blur-sm text-white px-3 sm:px-4 py-3 rounded-xl border border-white/20">
            <p className="pr-8 text-sm sm:text-base">{error}</p>
            <button
              aria-label="Dismiss error"
              onClick={() => setError(null)}
              className="absolute right-2 top-2 p-1 rounded hover:bg-white/20 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tabs */}
        {weatherList.length > 0 && (
          <div className="mt-4 sm:mt-5 bg-white/20 backdrop-blur-xl rounded-2xl p-1 border border-white/20">
            <div className="relative flex">
              <div
                className={`absolute inset-y-1 w-1/2 rounded-xl bg-white shadow-lg transition-transform duration-300 ${
                  activeTab === "favorites" ? "translate-x-full" : "translate-x-0"
                }`}
              />
              <button
                onClick={() => setActiveTab("all")}
                className={`relative z-10 flex-1 py-2 sm:py-2 px-2 sm:px-4 text-xs sm:text-sm font-medium transition ${
                  activeTab === "all" ? "text-blue-600" : "text-white"
                }`}
              >
                All Cities ({weatherList.length})
              </button>
              <button
                onClick={() => setActiveTab("favorites")}
                className={`relative z-10 flex-1 py-2 sm:py-2 px-2 sm:px-4 text-xs sm:text-sm font-medium flex items-center justify-center gap-1 transition ${
                  activeTab === "favorites" ? "text-blue-600" : "text-white"
                }`}
              >
                <Heart className="w-3 h-3 sm:w-4 sm:h-4" /> Favorites ({favorites.length})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <main className="w-full max-w-3xl px-3 sm:px-4 pb-20 sm:pb-24">
        {/* Loading state */}
        {loading && weatherList.length === 0 && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="relative rounded-2xl p-4 bg-white/20 backdrop-blur-xl border border-white/20 animate-pulse"
              >
                <div className="h-6 w-1/2 bg-white/40 rounded mb-4" />
                <div className="h-24 w-full bg-white/30 rounded" />
                <div className="mt-4 h-4 w-2/3 bg-white/30 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && weatherList.length === 0 && (
          <div className="mt-6 text-center text-white/90 px-4">
            <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center mb-4">
              <CloudSun className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <p className="text-base sm:text-lg font-semibold">Search your first city</p>
            <p className="text-white/80 text-sm">
              Try searching for a city to get started.
            </p>
          </div>
        )}

        {/* Cards grid */}
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {displayedWeather.map((city, i) => (
            <div key={i} className="relative group w-full">
              <WeatherCard
                data={city}
                onClick={() => setSelectedCity(city)}
                isFavorite={favorites.includes(city.name)}
                onToggleFavorite={(e) => toggleFavorite(city.name, e)}
              />
              {/* Remove city - only show in "All Cities" tab */}
              {activeTab === "all" && (
                <button
                  aria-label="Remove city"
                  onClick={(e) => removeCity(city.name, e)}
                  className="absolute -top-3 -right-3 bg-white hover:bg-gray-50 text-red-500 hover:text-red-600 rounded-full p-1 shadow-lg border border-gray-200 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 min-h-[28px] min-w-[28px] flex items-center justify-center z-20"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Inline loader when adding more */}
        {loading && weatherList.length > 0 && (
          <div className="flex items-center justify-center gap-2 text-white mt-4">
            <Loader2 className="w-5 h-5 animate-spin" />
            <p className="text-sm sm:text-base">Fetching latest weather...</p>
          </div>
        )}
      </main>

      {/* Details + Forecast */}
      {selectedCity && (
        <div className="w-full max-w-3xl px-3 sm:px-4 mb-6 sm:mb-8">
          <WeatherDetails data={selectedCity} onClose={() => setSelectedCity(null)} />
          <div className="mt-3 sm:mt-4">
            <ForecastCard data={selectedCity.forecast} />
          </div>
        </div>
      )}

      {/* Clear all floating action */}
      {weatherList.length > 0 && (
        <div className="fixed bottom-4 sm:bottom-5 right-4 sm:right-5 z-40">
          <button
            onClick={() => setShowClearConfirm(true)}
            className="flex items-center gap-2 bg-white/20 text-white border border-white/30 hover:bg-white/30 px-3 sm:px-4 py-2 sm:py-2 rounded-full backdrop-blur-xl transition min-h-[48px] text-sm sm:text-base"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear all</span>
          </button>
        </div>
      )}

      {/* Confirm modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-4 sm:p-5 mx-4">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Clear all cities?</h3>
            <p className="mt-1 text-sm text-gray-600">
              This will remove all cities and favorites from your list.
            </p>
            <div className="mt-4 flex flex-col sm:flex-row justify-end gap-2 sm:gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="w-full sm:w-auto px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition min-h-[44px]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  clearAllCities()
                  setShowClearConfirm(false)
                }}
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition min-h-[44px]"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}