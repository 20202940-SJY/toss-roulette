import type { ComponentPropsWithoutRef } from "react";

export function PrimaryButton({ className = "", ...props }: ComponentPropsWithoutRef<"button">) {
  return (
    <button
      type="button"
      className={`min-h-13 w-full rounded-2xl bg-accent px-4 py-3 text-base font-bold text-app enabled:cursor-pointer enabled:hover:bg-selection disabled:cursor-not-allowed disabled:bg-roulette-black disabled:text-muted ${className}`}
      {...props}
    />
  );
}
