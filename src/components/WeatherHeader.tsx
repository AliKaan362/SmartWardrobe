import { useState, useEffect } from 'react';
import axios from 'axios';
import { CloudSun, MapPin, Loader2, LogOut } from 'lucide-react';
import { WeatherData } from '../types';
import { supabase } from '../lib/supabase';

export default function WeatherHeader({ userEmail }: { userEmail: string | undefined }) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [city, setCity] = useState(localStorage.getItem('preferred_city') || 'Istanbul');
  const [loading, setLoading] = useState(false);

  const fetchWeather = async (targetCity: string) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/weather?city=${targetCity}`);
      setWeather(response.data);
      localStorage.setItem('preferred_city', targetCity);
    } catch (err) {
      console.error('Weather fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
  }, []);

  const handleCityChange = () => {
    const newCity = prompt('Şehir ismini giriniz:', city);
    if (newCity && newCity !== city) {
      setCity(newCity);
      fetchWeather(newCity);
    }
  };

  return (
    <header className="sticky top-0 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 h-16 z-50">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
          <CloudSun className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight hidden sm:block">SmartWardrobe</h1>
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        <button 
          onClick={handleCityChange}
          className="bg-slate-100 rounded-full px-3 md:px-4 py-1.5 flex items-center gap-3 border border-slate-200 hover:bg-slate-200 transition-all group"
        >
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-semibold text-slate-500 uppercase leading-none">{city}</span>
            {loading ? (
              <span className="text-xs font-bold text-slate-400">Yükleniyor...</span>
            ) : (
              weather && (
                <div className="flex flex-col items-end">
                  <span className="text-xs font-bold text-slate-800 leading-none">
                    {Math.round(weather.main.temp)}°C
                  </span>
                  <span className="text-[9px] text-slate-400 lowercase leading-none mt-1 flex items-center gap-1">
                    {(weather as any).isDemo && <span className="text-amber-500">⚠️</span>}
                    {weather.weather[0]?.description}
                  </span>
                </div>
              )
            )}
          </div>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors ${(weather as any)?.isDemo ? 'bg-amber-100' : 'bg-amber-400'}`}>
            <span className="text-lg">{(weather as any)?.isDemo ? '🚧' : '☀️'}</span>
          </div>
        </button>

        <div className="flex items-center gap-3 border-l pl-4 md:pl-6 border-slate-200">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-bold text-slate-800 truncate max-w-[120px]">{userEmail?.split('@')[0]}</div>
            <div className="text-[10px] text-slate-400 uppercase font-black tracking-widest leading-none">PREMIUM</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden group relative">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userEmail}`} alt="avatar" />
            <button 
              onClick={() => supabase.auth.signOut()}
              className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <LogOut className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
