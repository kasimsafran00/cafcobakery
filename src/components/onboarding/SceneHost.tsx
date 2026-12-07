"use client";

import { createContext, useContext, useLayoutEffect, useState } from "react";
import { FitViewport } from "@/components/ui/FitViewport";
import { BakeryScene, type SceneProps } from "./BakeryScene";

const SetSceneContext = createContext<((s: SceneProps) => void) | null>(null);

/** Holds the one bakery scene that stays on screen across onboarding routes. */
export function SceneHost({ children }: { children: React.ReactNode }) {
  const [scene, setScene] = useState<SceneProps | null>(null);
  return (
    <SetSceneContext.Provider value={setScene}>
      <FitViewport width={1440} height={1024} className="bg-cream">
        <div className="relative min-h-dvh bg-cream lg:h-full lg:min-h-0 lg:overflow-hidden">
          {/* Scene: full-bleed on desktop, short banner on phones */}
          <div className="relative h-[230px] lg:absolute lg:inset-0 lg:h-auto">
            {scene && <BakeryScene {...scene} />}
            <div className="absolute top-6 left-[calc(50%+320px)] hidden -translate-x-1/2 items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] shadow-sm lg:flex">
              <span className="size-1.5 rounded-full bg-[#e4464b]" />
              <span className="font-bold tracking-wider">LIVE PREVIEW</span>
              <span className="text-cocoa">Your bakery builds as you go</span>
            </div>
          </div>
          {children}
        </div>
      </FitViewport>
    </SetSceneContext.Provider>
  );
}

/** Each step calls this with the scene it wants; the host animates the change. */
export function useScene(scene: SceneProps) {
  const set = useContext(SetSceneContext);
  const key = JSON.stringify(scene);
  useLayoutEffect(() => {
    set?.(JSON.parse(key) as SceneProps);
  }, [set, key]);
}
