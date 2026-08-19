'use client';

import React from 'react';
import { WeatherData } from '../types';
import { Cloud, Droplets, Wind, MapPin } from 'lucide-react';

interface WeatherWidgetProps {
  weather: WeatherData | null | undefined;
  location?: string | null;
  compact?: boolean;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  weather,
  location,
  compact = false,
}) => {
  if (!location) return null;

  if (!weather) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/60 border border-slate-700/50 text-xs text-slate-400">
        <MapPin className="w-3 h-3 text-slate-400" />
        <span className="truncate max-w-[120px]">{location}</span>
      </div>
    );
  }

  if (compact) {
    return (
      <div
        title={`${weather.location}: ${weather.condition}, ${weather.temperature}°C (Feels like ${weather.feelsLike}°C). Humidity: ${weather.humidity}%, Wind: ${weather.windSpeed} km/h [${weather.provider || 'Live'}]`}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-950/40 border border-sky-500/20 text-xs text-sky-200 hover:border-sky-500/40 transition-colors cursor-help group"
      >
        {weather.icon ? (
          <img
            src={weather.icon}
            alt={weather.condition}
            className="w-4 h-4 object-contain"
          />
        ) : (
          <Cloud className="w-3.5 h-3.5 text-sky-400" />
        )}
        <span className="font-semibold text-sky-300">{weather.temperature}°C</span>
        <span className="text-slate-400 truncate max-w-[90px]">{weather.location.split(',')[0]}</span>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-sky-900/30 via-indigo-900/20 to-slate-900/40 border border-sky-500/20 p-3.5 shadow-lg shadow-sky-950/20">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 text-sky-400 text-xs font-semibold uppercase tracking-wider">
          <MapPin className="w-3.5 h-3.5" />
          <span className="truncate max-w-[160px]">{weather.location}</span>
        </div>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
          {weather.provider || 'Live'}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {weather.icon ? (
            <img
              src={weather.icon}
              alt={weather.condition}
              className="w-10 h-10 object-contain drop-shadow"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-sky-500/20 flex items-center justify-center">
              <Cloud className="w-6 h-6 text-sky-400" />
            </div>
          )}
          <div>
            <div className="text-2xl font-bold text-white tracking-tight">
              {weather.temperature}°C
            </div>
            <div className="text-xs text-sky-300 capitalize">
              {weather.description || weather.condition}
            </div>
          </div>
        </div>

        <div className="text-right space-y-1 text-xs text-slate-300">
          <div className="flex items-center justify-end gap-1 text-slate-400">
            <Droplets className="w-3 h-3 text-sky-400" />
            <span>{weather.humidity}% Humidity</span>
          </div>
          <div className="flex items-center justify-end gap-1 text-slate-400">
            <Wind className="w-3 h-3 text-teal-400" />
            <span>{weather.windSpeed} km/h Wind</span>
          </div>
        </div>
      </div>
    </div>
  );
};
