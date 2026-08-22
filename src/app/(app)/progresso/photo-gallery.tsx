"use client";

import { useRef, useState } from "react";
import { IconCamera } from "@/components/icons";
import { formatDateBR } from "@/lib/date";
import { addPhotoAction } from "./actions";

type PhotoEntry = { id: string; url: string; date: string; notes: string | null };

export function PhotoGallery({ photos }: { photos: PhotoEntry[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);

  return (
    <div>
      <form
        ref={formRef}
        action={async (formData) => {
          setPending(true);
          await addPhotoAction(formData);
          formRef.current?.reset();
          setPending(false);
        }}
        className="flex flex-wrap items-center gap-3 mb-6"
      >
        <label className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-4 py-2.5 text-sm text-bone-muted cursor-pointer hover:border-brass/60 hover:text-bone transition-colors">
          <IconCamera className="h-4 w-4" />
          <span>Adicionar foto</span>
          <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required className="hidden" onChange={(e) => e.target.form?.requestSubmit()} />
        </label>
        {pending && <span className="text-xs text-bone-faint">Enviando…</span>}
      </form>

      {photos.length === 0 ? (
        <p className="text-sm text-bone-muted">Nenhuma foto registrada ainda.</p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {photos.map((p) => (
            <div key={p.id} className="rounded-xl overflow-hidden border border-hairline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={`Progresso de ${formatDateBR(new Date(p.date))}`} className="aspect-[3/4] w-full object-cover" />
              <p className="text-[10px] text-bone-faint px-1.5 py-1">{formatDateBR(new Date(p.date))}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
