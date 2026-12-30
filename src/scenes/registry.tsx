"use client";
/**
 * Scene registry. 3D scenes are dynamically imported so three.js never
 * loads on catalog pages; 2D fallbacks are small canvas drawings that use
 * the same src/sim kernels and the same lesson store.
 */
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { Lesson } from "@/lib/schema/lesson";
import { t } from "@/lib/i18n";

export interface SceneProps {
  lesson: Lesson;
  onContextLost?: () => void;
}

const loading = () => (
  <div className="grid h-full w-full place-items-center text-ink-2" role="status">
    {t("scene.loading")}
  </div>
);

export const SCENES_3D: Record<string, ComponentType<SceneProps>> = {
  "orbit-dt": dynamic(() => import("./orbit/OrbitScene3D"), { ssr: false, loading }),
  projectile: dynamic(() => import("./projectile/ProjectileScene3D"), { ssr: false, loading }),
  secant: dynamic(() => import("./secant/SecantScene3D"), { ssr: false, loading }),
  disks: dynamic(() => import("./disks/DisksScene3D"), { ssr: false, loading }),
  sandbox: dynamic(() => import("./sandbox/SandboxScene3D"), { ssr: false, loading }),
};

export const SCENES_2D: Record<string, ComponentType<SceneProps>> = {
  "orbit-dt": dynamic(() => import("./fallback2d").then((m) => m.Orbit2D), { ssr: false, loading }),
  projectile: dynamic(() => import("./fallback2d").then((m) => m.Projectile2D), { ssr: false, loading }),
  secant: dynamic(() => import("./fallback2d").then((m) => m.Secant2D), { ssr: false, loading }),
  disks: dynamic(() => import("./fallback2d").then((m) => m.Disks2D), { ssr: false, loading }),
  sandbox: dynamic(() => import("./fallback2d").then((m) => m.Sandbox2D), { ssr: false, loading }),
};
