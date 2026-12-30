import { Loader2, Music, Pause, Play, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { API_BASE_URL, apiRequest, getStoredToken } from "../../services/api";

const ALLOWED_EXTS = [".mp3", ".wav", ".ogg", ".m4a", ".aac", ".webm"];
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

function MusicLibraryManager({ onSuccess, onError }) {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [file, setFile] = useState(null);
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(null);

  const loadTracks = async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/greetings/music");
      setTracks(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      onError?.(err.message || "Failed to load music library.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracks();
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    const ext = "." + (selected.name.split(".").pop() || "").toLowerCase();
    if (!selected.type.startsWith("audio/") && !ALLOWED_EXTS.includes(ext)) {
      onError?.("Please select a valid audio file (MP3, WAV, M4A, OGG, AAC, or WEBM).");
      return;
    }
    if (selected.size > MAX_AUDIO_BYTES) {
      onError?.("Audio file must be smaller than 15 MB.");
      return;
    }
    setFile(selected);
    if (!title.trim()) {
      const baseName = selected.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
      setTitle(baseName);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      onError?.("Please choose an audio file to upload.");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title.trim());
      formData.append("artist", artist.trim());
      const token = getStoredToken();
      const res = await fetch(`${API_BASE_URL}/greetings/music`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || "Failed to upload music track.");
      }
      setTracks((prev) => [json.data, ...prev]);
      setTitle("");
      setArtist("");
      setFile(null);
      onSuccess?.("Music track uploaded to the template library.");
    } catch (err) {
      onError?.(err.message || "Unable to upload audio track.");
    } finally {
      setUploading(false);
    }
  };

  const handleTogglePlay = (track) => {
    if (playingId === track.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(track.url);
    audio.onended = () => setPlayingId(null);
    audioRef.current = audio;
    audio
      .play()
      .then(() => setPlayingId(track.id))
      .catch(() => {
        setPlayingId(null);
        onError?.("Unable to play this audio track.");
      });
  };

  const handleDelete = async (trackId) => {
    try {
      if (playingId === trackId) {
        audioRef.current?.pause();
        setPlayingId(null);
      }
      await apiRequest(`/greetings/music/${encodeURIComponent(trackId)}`, {
        method: "DELETE",
      });
      setTracks((prev) => prev.filter((t) => t.id !== trackId));
      onSuccess?.("Music track removed.");
    } catch (err) {
      onError?.(err.message || "Failed to delete music track.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-[#191919]">
            <Music size={18} className="text-[#E52D43]" />
            <span>Template Music Library</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#667085]">
            Upload audio tracks (MP3, WAV, M4A, OGG — max 15 MB) for customers to select and preview in the Studio.
          </p>
        </div>
        <span className="rounded-full bg-[#F7F8FA] px-3 py-1 text-xs font-semibold text-[#344054]">
          {tracks.length} {tracks.length === 1 ? "track" : "tracks"}
        </span>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="grid gap-3 rounded-[12px] border border-[#EAECF0] bg-[#FAFAFB] p-4 sm:grid-cols-12"
      >
        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-semibold text-[#344054]">Track Title</label>
          <input
            type="text"
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Happy New Year Piano"
            className="h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-3 text-xs text-[#191919] outline-none focus:border-[#E52D43]"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="mb-1 block text-[11px] font-semibold text-[#344054]">Artist / Mood</label>
          <input
            type="text"
            maxLength={60}
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="e.g. Soft Festive"
            className="h-9 w-full rounded-lg border border-[#EAECF0] bg-white px-3 text-xs text-[#191919] outline-none focus:border-[#E52D43]"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="mb-1 block text-[11px] font-semibold text-[#344054]">Audio File</label>
          <label className="flex h-9 cursor-pointer items-center gap-2 truncate rounded-lg border border-dashed border-[#E52D43]/45 bg-white px-3 text-xs font-medium text-[#E52D43] transition hover:bg-[#FFF0F1]">
            <Upload size={13} className="shrink-0" />
            <span className="truncate">{file ? file.name : "Choose audio..."}</span>
            <input
              type="file"
              accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.webm"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>
        <div className="flex items-end sm:col-span-2">
          <button
            type="submit"
            disabled={uploading || !file}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#E52D43] px-3 text-xs font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-55"
          >
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            <span>{uploading ? "Uploading" : "Upload"}</span>
          </button>
        </div>
      </form>

      {/* Tracks List */}
      <div className="divide-y divide-[#EAECF0] rounded-[12px] border border-[#EAECF0]">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-xs text-[#667085]">
            <Loader2 size={15} className="animate-spin" />
            <span>Loading tracks...</span>
          </div>
        ) : tracks.length === 0 ? (
          <p className="p-8 text-center text-xs text-[#667085]">
            No custom music uploaded yet. Upload your first track above so users can select it in the Studio.
          </p>
        ) : (
          tracks.map((track) => {
            const isPlaying = playingId === track.id;
            return (
              <div
                key={track.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleTogglePlay(track)}
                    aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                    className={`grid size-9 shrink-0 place-items-center rounded-full transition ${
                      isPlaying
                        ? "bg-[#E52D43] text-white"
                        : "bg-[#FFF0F1] text-[#E52D43] hover:bg-[#E52D43] hover:text-white"
                    }`}
                  >
                    {isPlaying ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
                  </button>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#191919]">{track.title}</p>
                    <p className="truncate text-xs text-[#667085]">
                      {track.artist || "Custom track"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(track.id)}
                  aria-label={`Delete ${track.title}`}
                  className="grid size-8 shrink-0 place-items-center rounded-lg bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default MusicLibraryManager;
