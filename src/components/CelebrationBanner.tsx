"use client";
import { useEffect, useState } from "react";

interface CelebrationBannerProps {
  show: boolean;
}

export function CelebrationBanner({ show }: CelebrationBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!show) return;

    // Check if already celebrated today via sessionStorage
    const todayKey = new Date().toDateString();
    const alreadyCelebrated = sessionStorage.getItem("celebrated") === todayKey;
    if (!alreadyCelebrated) {
      setVisible(true);
      sessionStorage.setItem("celebrated", todayKey);
    }
  }, [show]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center
                 bg-black/30 backdrop-blur-sm animate-fade-in-up"
      onClick={() => setVisible(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Celebration - all tasks complete"
    >
      <div
        className="bg-brand-card border-4 border-brand-border rounded-3xl
                   p-8 text-center max-w-sm mx-4 shadow-2xl animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-6xl mb-3 animate-spin-slow inline-block">🌟</div>
        <h2 className="text-2xl font-black text-brand-text mb-2">
          All done today!
        </h2>
        <p className="text-brand-muted mb-1">
          You{"'"}re building the habit that will get you to CTO.
        </p>
        <p className="text-brand-muted text-sm mb-6">See you tomorrow! 🚀</p>
        <button
          onClick={() => setVisible(false)}
          className="bg-brand-cta text-white font-bold px-6 py-2.5 rounded-xl
                     hover:bg-yellow-700 transition-colors active:scale-95"
        >
          Keep going!
        </button>
      </div>
    </div>
  );
}
