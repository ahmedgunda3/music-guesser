import { useState, useEffect, useRef } from 'react';

interface Track {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName: string;
  previewUrl: string;
  artworkUrl100: string;
}

type ThemeKey = 'emerald' | 'violet' | 'amber' | 'rose';

interface ThemeStyle {
  name: string;
  dotBg: string;
  accentBg: string;
  accentHover: string;
  accentText: string;
  accentBorder: string;
  badgeBg: string;
  shadow: string;
}

const THEMES: Record<ThemeKey, ThemeStyle> = {
  emerald: {
    name: 'Emerald',
    dotBg: 'bg-emerald-500',
    accentBg: 'bg-emerald-500',
    accentHover: 'hover:bg-emerald-400',
    accentText: 'text-emerald-400',
    accentBorder: 'focus:border-emerald-500',
    badgeBg: 'bg-emerald-500/20',
    shadow: 'shadow-emerald-500/25',
  },
  violet: {
    name: 'Purple',
    dotBg: 'bg-violet-500',
    accentBg: 'bg-violet-500',
    accentHover: 'hover:bg-violet-400',
    accentText: 'text-violet-400',
    accentBorder: 'focus:border-violet-500',
    badgeBg: 'bg-violet-500/20',
    shadow: 'shadow-violet-500/25',
  },
  amber: {
    name: 'Amber',
    dotBg: 'bg-amber-500',
    accentBg: 'bg-amber-500',
    accentHover: 'hover:bg-amber-400',
    accentText: 'text-amber-400',
    accentBorder: 'focus:border-amber-500',
    badgeBg: 'bg-amber-500/20',
    shadow: 'shadow-amber-500/25',
  },
  rose: {
    name: 'Crimson',
    dotBg: 'bg-rose-500',
    accentBg: 'bg-rose-500',
    accentHover: 'hover:bg-rose-400',
    accentText: 'text-rose-400',
    accentBorder: 'focus:border-rose-500',
    badgeBg: 'bg-rose-500/20',
    shadow: 'shadow-rose-500/25',
  },
};

const POOL_QUERIES = ['Kendrick Lamar', 'Travis Scott', 'Dr. Dre', 'Drake', 'Eminem', '2Pac', 'Kanye West'];

export default function App() {
  const [themeKey, setThemeKey] = useState<ThemeKey>(() => {
    return (localStorage.getItem('guesser_theme') as ThemeKey) || 'emerald';
  });
  const [targetTrack, setTargetTrack] = useState<Track | null>(null);
  const [snippetTime, setSnippetTime] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [guessResult, setGuessResult] = useState<{ isCorrect: boolean } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeTheme = THEMES[themeKey];

  const changeTheme = (key: ThemeKey) => {
    setThemeKey(key);
    localStorage.setItem('guesser_theme', key);
  };

  const initGame = async () => {
    setGuessResult(null);
    setSearchQuery('');
    setSearchResults([]);

    const randomArtist = POOL_QUERIES[Math.floor(Math.random() * POOL_QUERIES.length)];
    const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(randomArtist)}&entity=song&limit=25`);
    const data = await res.json();

    const validTracks: Track[] = data.results.filter((t: Track) => t.previewUrl);
    const chosen = validTracks[Math.floor(Math.random() * validTracks.length)];

    setTargetTrack(chosen);
    audioRef.current = new Audio(chosen.previewUrl);
  };

  useEffect(() => {
    initGame();
  }, []);

  const playSnippet = () => {
    if (!audioRef.current || isPlaying) return;
    setIsPlaying(true);
    audioRef.current.currentTime = 0;
    audioRef.current.play();

    setTimeout(() => {
      audioRef.current?.pause();
      setIsPlaying(false);
    }, snippetTime * 1000);
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=5`);
    const data = await res.json();
    setSearchResults(data.results);
  };

  const submitGuess = (track: Track) => {
    if (!targetTrack) return;
    const correct = track.trackId === targetTrack.trackId;
    setGuessResult({ isCorrect: correct });
    setSearchResults([]);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-between p-4 selection:bg-zinc-800">
      
      {/* Top Header & Theme Selector */}
      <header className="w-full max-w-md flex items-center justify-between py-2 border-b border-zinc-900">
        <h1 className="text-xl font-extrabold tracking-tight">Guess The Song</h1>
        
        {/* Theme Pills */}
        <div className="flex space-x-1.5 bg-zinc-900/80 p-1 rounded-full border border-zinc-800/60">
          {(Object.keys(THEMES) as ThemeKey[]).map((key) => (
            <button
              key={key}
              onClick={() => changeTheme(key)}
              title={THEMES[key].name}
              className={`w-4 h-4 rounded-full transition transform ${THEMES[key].dotBg} ${
                themeKey === key ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-zinc-950' : 'opacity-60 hover:opacity-100'
              }`}
            />
          ))}
        </div>
      </header>

      {/* Main Game Container */}
      <main className="w-full max-w-md flex flex-col items-center space-y-6 my-auto py-6">
        
        {/* Difficulty Controls */}
        <div className="flex space-x-2 bg-zinc-900 p-1.5 rounded-xl border border-zinc-800/80 text-xs font-semibold">
          {[1.0, 0.5, 0.25, 0.1].map((time) => (
            <button
              key={time}
              onClick={() => setSnippetTime(time)}
              className={`px-3 py-1.5 rounded-lg transition ${
                snippetTime === time ? `${activeTheme.accentBg} text-black font-bold` : 'text-zinc-400 hover:text-white'
              }`}
            >
              {time === 1.0 ? 'Easy (1s)' : time === 0.5 ? 'Med (0.5s)' : time === 0.25 ? 'Hard (0.25s)' : 'Impossible (0.1s)'}
            </button>
          ))}
        </div>

        {/* Play Button Visualizer */}
        <div className="relative flex flex-col items-center justify-center my-2">
          {isPlaying && (
            <div className={`absolute w-36 h-36 rounded-full animate-ping opacity-30 ${activeTheme.accentBg}`} />
          )}
          <button
            onClick={playSnippet}
            disabled={isPlaying || !targetTrack}
            className={`w-32 h-32 ${activeTheme.accentBg} ${activeTheme.accentHover} disabled:opacity-50 rounded-full flex items-center justify-center transition transform active:scale-95 shadow-xl ${activeTheme.shadow} z-10`}
          >
            <svg className="w-14 h-14 text-black fill-current ml-1" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </button>
          <span className="mt-4 text-zinc-400 font-mono text-xs">{snippetTime}s preview clip</span>
        </div>

        {/* Result Card */}
        {guessResult && targetTrack && (
          <div className="w-full bg-zinc-900/90 border border-zinc-800/90 rounded-2xl p-6 text-center flex flex-col items-center space-y-4 shadow-2xl backdrop-blur-sm">
            <img
              src={targetTrack.artworkUrl100.replace('100x100bb', '300x300bb')}
              className="w-40 h-40 rounded-xl shadow-lg border border-zinc-800"
              alt="Album Artwork"
            />
            <div>
              <h2 className="text-xl font-bold tracking-tight">{targetTrack.trackName}</h2>
              <p className="text-zinc-400 text-sm mt-0.5">{targetTrack.artistName} • {targetTrack.collectionName}</p>
            </div>
            
            <span
              className={`px-4 py-1.5 text-xs font-bold rounded-full ${
                guessResult.isCorrect ? `${activeTheme.badgeBg} ${activeTheme.accentText}` : 'bg-red-500/20 text-red-400'
              }`}
            >
              {guessResult.isCorrect ? `GUESSED IN ${snippetTime}s!` : 'WRONG GUESS!'}
            </span>
            
            <button
              onClick={initGame}
              className="w-full mt-2 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-semibold text-sm transition"
            >
              Play Next Song
            </button>
          </div>
        )}

        {/* Search Bar */}
        {!guessResult && (
          <div className="w-full relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search artist or title..."
              className={`w-full bg-zinc-900/90 border border-zinc-800/80 rounded-xl px-4 py-3.5 text-sm focus:outline-none ${activeTheme.accentBorder} transition shadow-inner`}
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-zinc-900 border border-zinc-800/90 rounded-xl overflow-hidden shadow-2xl z-20 max-h-60 overflow-y-auto">
                {searchResults.map((track) => (
                  <div
                    key={track.trackId}
                    onClick={() => submitGuess(track)}
                    className="p-3 hover:bg-zinc-800/80 cursor-pointer flex items-center space-x-3 border-b border-zinc-800/40 last:border-none transition"
                  >
                    <img src={track.artworkUrl100} className="w-10 h-10 rounded-lg" alt="Cover" />
                    <div className="overflow-hidden">
                      <p className="font-semibold text-sm truncate">{track.trackName}</p>
                      <p className="text-zinc-400 text-xs truncate">{track.artistName}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="text-zinc-600 text-xs py-2">
        Built with Vite, React & Tailwind CSS
      </footer>
    </div>
  );
}