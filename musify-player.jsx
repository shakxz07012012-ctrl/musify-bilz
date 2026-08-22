import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, List, Download, Clock } from 'lucide-react';

export default function MusifyPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [tracks, setTracks] = useState([
    {
      id: 1,
      title: 'Neon Dreams',
      artist: 'Synthwave Echo',
      duration: 243,
      cover: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"%3E%3Cdefs%3E%3ClinearGradient id="g1" x1="0%25" y1="0%25" x2="100%25" y2="100%25"%3E%3Cstop offset="0%25" style="stop-color:%2300FF9F;stop-opacity:1" /%3E%3Cstop offset="100%25" style="stop-color:%23FF006E;stop-opacity:1" /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width="300" height="300" fill="%23050507"/%3E%3Crect width="300" height="300" fill="url(%23g1)" opacity="0.2"/%3E%3Ccircle cx="150" cy="150" r="80" stroke="%2300FF9F" stroke-width="2" fill="none"/%3E%3Cpath d="M100 150 Q125 120 150 130 T200 150" stroke="%23FF006E" stroke-width="2" fill="none"/%3E%3C/svg%3E',
    },
    {
      id: 2,
      title: 'Midnight Signal',
      artist: 'Digital Ghost',
      duration: 198,
      cover: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"%3E%3Cdefs%3E%3ClinearGradient id="g2" x1="0%25" y1="0%25" x2="100%25" y2="100%25"%3E%3Cstop offset="0%25" style="stop-color:%23008AFF;stop-opacity:1" /%3E%3Cstop offset="100%25" style="stop-color:%2300FF9F;stop-opacity:1" /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width="300" height="300" fill="%23050507"/%3E%3Crect width="300" height="300" fill="url(%23g2)" opacity="0.2"/%3E%3Crect x="60" y="60" width="180" height="180" stroke="%23008AFF" stroke-width="2" fill="none"/%3E%3C/svg%3E',
    },
    {
      id: 3,
      title: 'Electric Pulse',
      artist: 'Circuit Breaker',
      duration: 267,
      cover: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"%3E%3Cdefs%3E%3ClinearGradient id="g3" x1="0%25" y1="0%25" x2="100%25" y2="100%25"%3E%3Cstop offset="0%25" style="stop-color:%23FF006E;stop-opacity:1" /%3E%3Cstop offset="100%25" style="stop-color:%23FFB800;stop-opacity:1" /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width="300" height="300" fill="%23050507"/%3E%3Crect width="300" height="300" fill="url(%23g3)" opacity="0.2"/%3E%3Cpath d="M75 150 L100 100 L125 150 L150 100 L175 150 L200 100 L225 150" stroke="%23FF006E" stroke-width="2" fill="none"/%3E%3C/svg%3E',
    },
    {
      id: 4,
      title: 'Digital Horizon',
      artist: 'Neon Waves',
      duration: 215,
      cover: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"%3E%3Cdefs%3E%3ClinearGradient id="g4" x1="0%25" y1="0%25" x2="100%25" y2="100%25"%3E%3Cstop offset="0%25" style="stop-color:%2300FF9F;stop-opacity:1" /%3E%3Cstop offset="100%25" style="stop-color:%23008AFF;stop-opacity:1" /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width="300" height="300" fill="%23050507"/%3E%3Crect width="300" height="300" fill="url(%23g4)" opacity="0.2"/%3E%3Cpath d="M50 200 Q75 150 100 200 T150 200 T200 200 T250 200" stroke="%2300FF9F" stroke-width="2" fill="none"/%3E%3C/svg%3E',
    },
  ]);

  const audioRef = useRef(null);
  const canvasRef = useRef(null);

  // Format time
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle play/pause
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Handle track change
  const changeTrack = (index) => {
    setCurrentTrack(Math.max(0, Math.min(index, tracks.length - 1)));
    setProgress(0);
    setIsPlaying(false);
  };

  const nextTrack = () => {
    if (currentTrack < tracks.length - 1) {
      changeTrack(currentTrack + 1);
    }
  };

  const prevTrack = () => {
    if (currentTrack > 0) {
      changeTrack(currentTrack - 1);
    }
  };

  // Handle volume
  const handleVolumeChange = (e) => {
    const vol = parseInt(e.target.value);
    setVolume(vol);
    setIsMuted(vol === 0);
    if (audioRef.current) {
      audioRef.current.volume = vol / 100;
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      setVolume(70);
      if (audioRef.current) audioRef.current.volume = 0.7;
    } else {
      setIsMuted(true);
      if (audioRef.current) audioRef.current.volume = 0;
    }
  };

  // Handle progress
  const handleProgressChange = (e) => {
    const newProgress = parseFloat(e.target.value);
    setProgress(newProgress);
    if (audioRef.current) {
      audioRef.current.currentTime = newProgress;
    }
  };

  // Simulate audio playback
  useEffect(() => {
    const interval = setInterval(() => {
      if (isPlaying && duration > 0) {
        setProgress((prev) => {
          const next = prev + 0.1;
          if (next >= duration) {
            nextTrack();
            return 0;
          }
          return next;
        });
      }
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying, duration, currentTrack, tracks.length]);

  const track = tracks[currentTrack];
  const simulatedDuration = track.duration || 240;

  // Ambient blur effect update
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--album-primary', track.cover ? 'rgba(0, 255, 159, 0.3)' : 'rgba(0, 255, 159, 0.1)');
  }, [track]);

  return (
    <div className="w-full h-screen bg-gradient-to-br from-[#050507] via-[#0a0a0d] to-[#050507] overflow-hidden flex flex-col">
      {/* Ambient background blur */}
      <div 
        className="absolute inset-0 opacity-20 blur-3xl"
        style={{
          background: `radial-gradient(circle at 50% 50%, #00FF9F 0%, #FF006E 25%, transparent 100%)`,
          animation: 'pulse 4s ease-in-out infinite',
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 flex items-center justify-between border-b border-[#222] bg-black bg-opacity-30 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-[#00FF9F] to-[#008AFF] flex items-center justify-center text-xs font-bold text-black">M</div>
            <h1 className="text-xl font-bold text-white">Musify</h1>
          </div>
          <button
            onClick={() => setShowPlaylist(!showPlaylist)}
            className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors"
          >
            <List size={20} className="text-[#00FF9F]" />
          </button>
        </div>

        {/* Main player */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 overflow-y-auto">
          <div className="w-full max-w-sm">
            {/* Album Art */}
            <div className="relative mb-8 aspect-square rounded-2xl overflow-hidden group">
              <img
                src={track.cover}
                alt={track.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {/* Glass overlay effect */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-transparent opacity-40" />
              {/* Equalizer animation */}
              {isPlaying && (
                <div className="absolute bottom-4 left-4 flex items-end gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-1 bg-[#00FF9F] rounded-full"
                      style={{
                        height: `${12 + Math.sin(Date.now() / 100 + i) * 8}px`,
                        animation: `pulse ${0.3 + i * 0.05}s ease-in-out infinite`,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Track Info */}
            <div className="text-center mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-1 line-clamp-2">{track.title}</h2>
              <p className="text-sm text-gray-400">{track.artist}</p>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <input
                type="range"
                min="0"
                max={simulatedDuration}
                value={progress}
                onChange={handleProgressChange}
                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #00FF9F 0%, #00FF9F ${(progress / simulatedDuration) * 100}%, #333 ${(progress / simulatedDuration) * 100}%, #333 100%)`,
                }}
              />
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>{formatTime(progress)}</span>
                <span>{formatTime(simulatedDuration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4 mb-8">
              <button
                onClick={prevTrack}
                disabled={currentTrack === 0}
                className="p-3 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <SkipBack size={20} className="text-white" />
              </button>

              <button
                onClick={togglePlay}
                className="w-16 h-16 flex items-center justify-center rounded-full bg-gradient-to-br from-[#00FF9F] to-[#008AFF] hover:from-[#00FF9F] hover:to-[#00CCFF] transition-all shadow-lg shadow-[#00FF9F]/30 active:scale-95"
              >
                {isPlaying ? (
                  <Pause size={28} className="text-black ml-0.5" />
                ) : (
                  <Play size={28} className="text-black ml-1" />
                )}
              </button>

              <button
                onClick={nextTrack}
                disabled={currentTrack === tracks.length - 1}
                className="p-3 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <SkipForward size={20} className="text-white" />
              </button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center gap-3">
              <button onClick={toggleMute} className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-colors">
                {isMuted ? (
                  <VolumeX size={18} className="text-gray-400" />
                ) : (
                  <Volume2 size={18} className="text-[#00FF9F]" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="flex-1 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #00FF9F 0%, #00FF9F ${volume}%, #333 ${volume}%, #333 100%)`,
                }}
              />
              <span className="text-xs text-gray-400 w-8">{isMuted ? 0 : volume}%</span>
            </div>
          </div>
        </div>

        {/* Playlist Sidebar */}
        {showPlaylist && (
          <div className="absolute right-0 bottom-0 w-full sm:w-80 h-96 sm:h-full bg-black bg-opacity-80 backdrop-blur-md border-l border-[#222] flex flex-col">
            <div className="px-4 py-3 border-b border-[#222] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Playlist</h3>
              <button
                onClick={() => setShowPlaylist(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {tracks.map((t, idx) => (
                <button
                  key={t.id}
                  onClick={() => changeTrack(idx)}
                  className={`w-full px-4 py-3 text-left border-b border-[#222] transition-colors ${
                    idx === currentTrack
                      ? 'bg-[#00FF9F] bg-opacity-10 border-l-2 border-l-[#00FF9F]'
                      : 'hover:bg-white hover:bg-opacity-5'
                  }`}
                >
                  <div className="text-sm font-medium text-white line-clamp-1">{t.title}</div>
                  <div className="text-xs text-gray-400">{t.artist}</div>
                  <div className="text-xs text-gray-500 mt-1">{formatTime(t.duration)}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Global styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Poppins:wght@600;700&display=swap');
        
        * {
          font-family: 'Inter', sans-serif;
        }
        
        h1, h2 {
          font-family: 'Poppins', sans-serif;
        }

        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #00FF9F;
          cursor: pointer;
          box-shadow: 0 0 8px rgba(0, 255, 159, 0.4);
        }

        input[type="range"]::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #00FF9F;
          cursor: pointer;
          border: none;
          box-shadow: 0 0 8px rgba(0, 255, 159, 0.4);
        }

        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }

        input[type="range"]:focus {
          outline: none;
        }

        /* Scrollbar styling */
        ::-webkit-scrollbar {
          width: 6px;
        }

        ::-webkit-scrollbar-track {
          background: transparent;
        }

        ::-webkit-scrollbar-thumb {
          background: #00FF9F;
          border-radius: 3px;
          opacity: 0.4;
        }

        ::-webkit-scrollbar-thumb:hover {
          opacity: 0.6;
        }
      `}</style>
    </div>
  );
}
