"use client";

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, ChevronDown, PlusSquare, Stethoscope, TestTube, Pill, Activity } from 'lucide-react';

interface GlobalSearchBarProps {
  placeholder?: string;
  defaultCategory?: string;
  onLocationChange?: (location: string) => void;
}

export default function GlobalSearchBar({ placeholder, defaultCategory, onLocationChange }: GlobalSearchBarProps) {
  const [location, setLocation] = useState('Pune');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ doctors: [], hospitals: [], labs: [], pharmacies: [], radiologies: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationSuggestions, setLocationSuggestions] = useState<any[]>([]);

  const searchRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
      if (locationRef.current && !locationRef.current.contains(event.target as Node)) {
        setShowLocationDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      console.warn("Geolocation is not supported by your browser");
      return;
    }
    
    setIsDetectingLocation(true);
    setLocation('Detecting...');
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}&localityLanguage=en`);
          const data = await res.json();
          const city = data.city || data.locality || data.principalSubdivision || 'Pune';
          setLocation(city.replace(/ City$/, ''));
        } catch (error) {
          console.error("Location error", error);
          setLocation('Pune');
        } finally {
          setIsDetectingLocation(false);
        }
      },
      (error) => {
        setIsDetectingLocation(false);
        setLocation('Pune');
        if (error.code === error.PERMISSION_DENIED) {
          console.warn("Location permission was denied. Please allow location access in your browser or type your city manually.");
        }
      },
      { timeout: 10000 }
    );
  };

  useEffect(() => {
    // detectLocation();
  }, []);

  useEffect(() => {
    if (onLocationChange && location !== 'Detecting...' && location.length >= 2) {
      onLocationChange(location);
    }
  }, [location, onLocationChange]);

  useEffect(() => {
    if (!showLocationDropdown || location === 'Detecting...' || location.length < 2) {
      setLocationSuggestions([]);
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}&limit=5`);
        if (res.ok) {
          setLocationSuggestions(await res.json());
        }
      } catch (error) {
        console.error("Location search error", error);
      }
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [location, showLocationDropdown]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        setIsSearching(true);
        try {
          const res = await fetch(`/api/search?city=${encodeURIComponent(location)}&q=${encodeURIComponent(searchQuery)}`);
          if (res.ok) {
            setSearchResults(await res.json());
            setShowSearchDropdown(true);
          }
        } catch (error) {
          console.error("Search error", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults({ doctors: [], hospitals: [], labs: [], pharmacies: [], radiologies: [] });
        setShowSearchDropdown(false);
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, location]);

  const defaultPlaceholder = `Search doctors, hospitals, labs, pharmacies in ${location}...`;

  return (
    <div className="flex flex-row bg-white dark:bg-slate-900 rounded-full shadow-sm border border-slate-100 dark:border-slate-800 overflow-visible relative w-full text-left md:p-1">
      {/* Location Dropdown */}
      <div ref={locationRef} className="flex items-center px-2.5 sm:px-3 md:px-5 py-2 md:w-1/4 border-r border-slate-100 dark:border-slate-800 relative cursor-pointer shrink-0" onClick={() => setShowLocationDropdown(true)}>
        <MapPin className="text-slate-400 mr-1 sm:mr-1.5 h-4 w-4 md:h-5 md:w-5 shrink-0" />
        <input 
          type="text" 
          placeholder="Detecting..." 
          className="w-16 sm:w-20 md:w-full outline-none text-slate-600 dark:text-slate-300 bg-transparent text-[12px] md:text-sm font-medium cursor-pointer truncate" 
          value={isDetectingLocation ? 'Detecting...' : location} 
          onChange={(e) => setLocation(e.target.value)}
          onFocus={() => setShowLocationDropdown(true)}
        />
        <ChevronDown className="text-slate-400 h-4 w-4 shrink-0 ml-0.5 sm:ml-1" />
        
        <AnimatePresence>
          {showLocationDropdown && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-full left-0 w-[260px] max-w-[calc(100vw-2rem)] md:w-full mt-2 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden z-50"
            >
              <div 
                className="flex items-center gap-2 px-4 py-3 hover:bg-sky-50 dark:hover:bg-sky-900/30 text-sky-500 cursor-pointer border-b border-slate-100 dark:border-slate-800 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowLocationDropdown(false);
                  detectLocation();
                }}
              >
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="text-sm font-semibold">Use my location</span>
              </div>
              <div className="py-2">
                {locationSuggestions.map((suggestion, idx) => {
                  const cityName = suggestion.name || suggestion.display_name.split(',')[0];
                  const subtitle = suggestion.display_name.split(',').slice(1, 3).join(',').trim();
                  return (
                    <div 
                      key={idx}
                      className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors border-b border-slate-50 dark:border-slate-800 last:border-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLocation(cityName);
                        setShowLocationDropdown(false);
                      }}
                    >
                      <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-full shrink-0">
                        <Search className="h-4 w-4 text-slate-400" />
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">{cityName}</span>
                        {subtitle && <span className="text-xs text-slate-400 truncate">{subtitle}</span>}
                      </div>
                      <div className="ml-auto text-[10px] text-slate-400 uppercase tracking-wider font-semibold shrink-0">
                        CITY
                      </div>
                    </div>
                  );
                })}
                {locationSuggestions.length === 0 && location.length >= 2 && location !== 'Detecting...' && (
                  <div className="px-4 py-3 text-sm text-slate-500 text-center">Searching...</div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Global Search */}
      <div ref={searchRef} className="flex items-center px-2.5 sm:px-3 md:px-5 py-2 flex-1 md:w-3/4 md:relative group min-w-0">
        <Search className="text-slate-400 mr-1.5 sm:mr-2 h-4 w-4 md:h-5 md:w-5 shrink-0" />
        <input 
          type="text" 
          placeholder={placeholder || defaultPlaceholder} 
          className="w-full min-w-0 outline-none text-slate-600 dark:text-slate-300 bg-transparent text-[12px] md:text-sm font-medium truncate" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => { if (searchQuery.length >= 2) setShowSearchDropdown(true); }}
        />
        {isSearching ? (
          <div className="w-4 h-4 border-2 border-teal-500 border-t-transparent rounded-full animate-spin ml-2 shrink-0"></div>
        ) : (
          <>
            {/* Mobile Microphone Icon */}
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-mic text-slate-400 h-4 w-4 shrink-0 md:hidden ml-1.5"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
            
            {/* Desktop Green Search Button */}
            <button className="hidden md:flex bg-[#158f76] hover:bg-[#127a65] text-white h-10 w-10 items-center justify-center rounded-full ml-2 transition-colors shrink-0 shadow-sm shadow-[#158f76]/20">
              <Search className="h-4 w-4" />
            </button>
          </>
        )}

        <AnimatePresence>
          {showSearchDropdown && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-full left-0 right-0 md:left-auto md:right-0 w-full md:w-[600px] mt-2 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden z-50 max-h-[65dvh] md:max-h-[400px] overflow-y-auto"
            >
              {Object.entries(searchResults).some(([_, arr]) => (arr as any[]).length > 0) ? (
                <div className="p-2">
                  {Object.entries(searchResults).map(([category, items]) => {
                    if ((items as any[]).length === 0) return null;
                    return (
                      <div key={category} className="mb-4 last:mb-0">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase px-3 mb-2 tracking-wider">{category}</h4>
                        {(items as any[]).map(item => (
                          <div key={item.id} className="flex items-start gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors group">
                            <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-lg group-hover:bg-white dark:group-hover:bg-slate-700 group-hover:shadow-sm transition-all flex items-center justify-center shrink-0 w-10 h-10">
                              {item.type === 'Doctor' && <Stethoscope className="h-5 w-5 text-teal-600 dark:text-teal-400" />}
                              {item.type === 'Hospital' && <PlusSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />}
                              {item.type === 'Laboratory' && <TestTube className="h-5 w-5 text-purple-600 dark:text-purple-400" />}
                              {item.type === 'Pharmacy' && <Pill className="h-5 w-5 text-pink-600 dark:text-pink-400" />}
                              {item.type === 'Radiology' && <Activity className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[13px] md:text-sm font-semibold text-slate-800 dark:text-slate-300 truncate">{item.name}</div>
                              <div className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400 truncate">{item.desc} • {item.address}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500">
                  <Search className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm">No results found for "{searchQuery}" in {location}</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
