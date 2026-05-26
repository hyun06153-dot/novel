"use client";

import { GENRE_OPTIONS, GENRE_PLACEHOLDER } from "@/lib/work-genres";
import { Button } from "@/components/ui/button";

type Props = {
  value?: string;
  onChange: (genre: string) => void;
  disabled?: boolean;
};

export function GenreSelect({ value, onChange, disabled }: Props) {
  const selected = value?.trim() ?? "";

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
        {selected ? "장르 선택" : GENRE_PLACEHOLDER}
      </p>
      <div className="flex flex-wrap gap-2">
        {GENRE_OPTIONS.map((genre) => {
          const isActive = selected === genre;
          return (
            <Button
              key={genre}
              type="button"
              size="sm"
              variant={isActive ? "default" : "outline"}
              disabled={disabled}
              onClick={() => onChange(genre)}
              className={isActive ? "" : "bg-background"}
            >
              {genre}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
