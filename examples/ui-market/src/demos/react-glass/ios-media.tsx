import { useEffect, useState } from "react";
import { GlassMediaControls } from "../../vendor/freedesignmd/glass-media-controls";
import { Scene, label, locale } from "./ios";

const duration = 90;
export default function Playback() {
  const [time, setTime] = useState(27);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [muted, setMuted] = useState(false);
  const ended = time >= duration;
  useEffect(() => {
    if (ended) {
      setPlaying(false);
      return;
    }
    if (!playing) return;
    const tick = window.setInterval(
      () => setTime((t) => Math.min(duration, t + 1)),
      1000,
    );
    return () => window.clearInterval(tick);
  }, [playing, ended]);
  function seek(t: number) {
    setTime(t);
    if (t >= duration) setPlaying(false);
  }
  return (
    <Scene name="media">
      <div
        className="ig-film"
        style={{ backgroundPosition: (time / duration) * 100 + "% 50%" }}
        aria-hidden="true"
      />
      <GlassMediaControls
        title={label("晚霞 · 静音示例", "Dusk · silent demo")}
        zh={locale !== "en"}
        dim
        time={time}
        duration={duration}
        onSeek={seek}
        playing={playing && !ended}
        onPlayingChange={(play) => {
          if (play && ended) setTime(0);
          setPlaying(play);
        }}
        volume={volume}
        onVolumeChange={setVolume}
        muted={muted}
        onMutedChange={setMuted}
      />
    </Scene>
  );
}
