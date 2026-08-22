"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";
import { put } from "@vercel/blob";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "@/lib/date";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Não autenticado.");
  return session.user.id;
}

export type MeasurementInput = {
  weightKg?: number;
  waistCm?: number;
  abdomenCm?: number;
  hipCm?: number;
  armCm?: number;
  thighCm?: number;
  notes?: string;
};

export async function addMeasurementAction(input: MeasurementInput) {
  const userId = await requireUserId();
  const today = startOfDay();

  const existing = await prisma.progressMeasurement.findFirst({
    where: { userId, date: { gte: today } },
    orderBy: { date: "desc" },
  });

  if (existing) {
    await prisma.progressMeasurement.update({ where: { id: existing.id }, data: input });
  } else {
    await prisma.progressMeasurement.create({ data: { userId, ...input } });
  }

  revalidatePath("/progresso");
  revalidatePath("/dashboard");
}

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function addPhotoAction(formData: FormData) {
  const userId = await requireUserId();
  const file = formData.get("photo");
  const notes = String(formData.get("notes") ?? "").trim();

  if (!(file instanceof File) || file.size === 0) return;
  const extension = ALLOWED_TYPES[file.type];
  if (!extension) throw new Error("Formato de imagem não suportado.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Imagem muito grande (máx. 8MB).");

  // Nome de arquivo aleatório e não vinculado a nada visível na UI: a única
  // forma de acessar a foto é através da própria URL do blob, que fica salva
  // apenas na linha do usuário dono dela.
  const blob = await put(`progress-photos/${userId}/${randomUUID()}.${extension}`, file, {
    access: "public",
  });

  await prisma.progressPhoto.create({
    data: { userId, url: blob.url, notes: notes || null },
  });

  revalidatePath("/progresso");
}
