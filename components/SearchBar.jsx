"use client"

import { useState, useEffect, useRef } from "react"
import { Search, MapPin, Clock, X } from "lucide-react"

export default function SearchBar({ onSearch }) {
  const [city, setCity] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [recentSearches, setRecentSearches] = useState([])
  const inputRef = useRef(null)
  const suggestionsRef = useRef(null)

  useEffect(() => {
    const saved = localStorage.getItem("recentSearches")
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const fetchSuggestions = async (query) => {
    if (query.length < 2) {
      setSuggestions([])
      return
    }

    try {
      const API_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY

      if (!API_KEY || API_KEY === "demo_key") {
        console.warn(
          "[v0] OpenWeatherMap API key is missing. Please add NEXT_PUBLIC_WEATHER_API_KEY to your environment variables.",
        )
        setSuggestions([])
        return
      }

      const response = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`)

      if (!response.ok) {
        console.error("[v0] API Error:", response.statusText || "Failed to fetch suggestions")
        setSuggestions([])
        return
      }

      const data = await response.json()

      if (!Array.isArray(data)) {
        console.error("[v0] API response is not an array:", data)
        setSuggestions([])
        return
      }

      const formattedSuggestions = data.map((item) => ({
        name: item.name,
        country: item.country,
        state: item.state,
        displayName: `${item.name}${item.state ? `, ${item.state}` : ""}, ${item.country}`,
      }))

      setSuggestions(formattedSuggestions)
    } catch (error) {
      console.error("Error fetching suggestions:", error)
      setSuggestions([])
    }
  }

  const handleInputChange = (e) => {
    const value = e.target.value
    setCity(value)
    setShowSuggestions(true)

    // No API suggestions needed
    setSuggestions([])
  }

  const handleSuggestionClick = (suggestion) => {
    setCity(suggestion.displayName)
    setShowSuggestions(false)
    handleSearch(suggestion.displayName)
  }

  const handleRecentSearchClick = (searchTerm) => {
    setCity(searchTerm)
    setShowSuggestions(false)
    handleSearch(searchTerm)
  }

  const removeRecentSearch = (searchTerm, e) => {
    e.stopPropagation()
    const updated = recentSearches.filter((s) => s !== searchTerm)
    setRecentSearches(updated)
    localStorage.setItem("recentSearches", JSON.stringify(updated))
  }

  const handleSearch = async (searchTerm) => {
    const term = searchTerm || city
    if (term.trim()) {
      setIsLoading(true)
      await onSearch(term)

      // Save to recent searches
      const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, 5)
      setRecentSearches(updated)
      localStorage.setItem("recentSearches", JSON.stringify(updated))

      setCity("")
      setShowSuggestions(false)
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await handleSearch()
  }

  const handleInputFocus = () => {
    setShowSuggestions(true)
    if (city.length >= 2) {
      fetchSuggestions(city)
    }
  }

  return (
    <div className="w-full max-w-md mb-4 sm:mb-6 relative" ref={suggestionsRef}>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
          </div>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search for a city..."
            value={city}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            className="w-full pl-9 sm:pl-10 pr-12 sm:pr-14 py-2.5 sm:py-3 bg-white/90 backdrop-blur-sm border border-white/20 rounded-xl shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 text-gray-800 text-sm sm:text-base"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !city.trim()}
            className="absolute inset-y-0 right-0 flex items-center px-2 sm:px-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-r-xl transition-colors duration-200 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white"></div>
            ) : (
              <Search className="h-4 w-4 sm:h-5 sm:w-5" />
            )}
          </button>
        </div>
      </form>

      {showSuggestions && recentSearches.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white/95 backdrop-blur-sm border border-white/20 rounded-xl shadow-lg z-50 max-h-64 sm:max-h-80 overflow-y-auto">
          {/* Recent Searches only */}
          <div className="p-2">
            <div className="text-xs font-semibold text-gray-500 mb-2 px-2">Recent Searches</div>
            {recentSearches.map((search, index) => (
              <div
                key={index}
                className="w-full text-left px-3 py-2.5 sm:py-2 hover:bg-blue-50 rounded-lg flex items-center gap-2 text-gray-700 group min-h-[44px]"
              >
                <button
                  onClick={() => handleRecentSearchClick(search)}
                  className="flex items-center gap-2 flex-1 min-h-[44px]"
                >
                  <Clock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <span className="text-sm sm:text-base truncate">{search}</span>
                </button>
                <button
                  onClick={(e) => removeRecentSearch(search, e)}
                  className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-2 hover:bg-gray-200 rounded transition-opacity min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Remove recent search"
                >
                  <X className="h-3 w-3 text-gray-500" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
