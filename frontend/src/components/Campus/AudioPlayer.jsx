import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, SkipBack, SkipForward } from 'lucide-react';

const AudioPlayer = ({ audioUrl, title = 'Audio Guide', volume = 1 }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setError(false);
    if (audioRef.current) {
      audioRef.current.load();
    }
  }, [audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      setLoading(true);
      audioRef.current.play().then(() => {
        setIsPlaying(true);
        setLoading(false);
      }).catch(() => {
        setLoading(false);
        setError(true);
      });
    }
  };

  const handleSeek = (e) => {
    if (!audioRef.current) return;
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const skipBackward = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
  };

  const skipForward = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.min(duration, audioRef.current.currentTime + 10);
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="audio-player">
      {/* Main Controls */}
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
        {/* Play/Pause Button */}
        <button
          onClick={togglePlay}
          disabled={loading || error}
          className="audio-button flex-shrink-0"
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {loading ? (
            <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : isPlaying ? (
            <Pause size={20} style={{ color: 'white', stroke: 'white', fill: 'none', strokeWidth: 2 }} />
          ) : (
            <Play size={20} style={{ color: 'white', stroke: 'white', fill: 'none', strokeWidth: 2 }} />
          )}
        </button>

        {/* Skip Controls */}
        <div className="flex gap-1 sm:gap-2">
          <button
            onClick={skipBackward}
            className="audio-button flex-shrink-0"
            title="Skip backward 10s"
            disabled={loading || error}
          >
            <SkipBack size={20} style={{ color: 'white', stroke: 'white', fill: 'none', strokeWidth: 2 }} />
          </button>
          <button
            onClick={skipForward}
            className="audio-button flex-shrink-0"
            title="Skip forward 10s"
            disabled={loading || error}
          >
            <SkipForward size={20} style={{ color: 'white', stroke: 'white', fill: 'none', strokeWidth: 2 }} />
          </button>
        </div>

        {/* Track Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-800 text-xs sm:text-sm md:text-base truncate">{title}</h4>
          <div className="flex items-center gap-1 sm:gap-2 mt-1">
            <span className="text-xs text-gray-500 flex-shrink-0">{formatTime(currentTime)}</span>
            <div className="flex-1 h-1 bg-gray-300 rounded-full overflow-hidden cursor-pointer" onClick={handleSeek}>
              <div
                className="h-full bg-green-600 transition-all duration-300"
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />
            </div>
            <span className="text-xs text-gray-500 flex-shrink-0">{formatTime(duration)}</span>
          </div>
        </div>
      </div>



      {/* Audio Element (Hidden) */}
      <audio
        ref={audioRef}
        preload="metadata"
        src={audioUrl}
        onLoadedMetadata={e => setDuration(e.target.duration || 0)}
        onTimeUpdate={e => setCurrentTime(e.target.currentTime || 0)}
        onEnded={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => { setError(true); setLoading(false); }}
        onWaiting={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
      />
      {error && (
        <div className="text-red-600 text-xs mt-2">Failed to load audio.</div>
      )}
    </div>
  );
};

export default AudioPlayer;