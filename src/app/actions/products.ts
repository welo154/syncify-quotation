"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { finite } from "@/lib/money";
import type { CatalogProduct } from "@/lib/types";

export async function listCatalogProducts(): Promise<CatalogProduct[]> {
  await requireUser();
  return prisma.product.findMany({
    where: { active: true },
    orderBy: [{ category: "asc" }, { code: "asc" }],
    select: {
      id: true,
      code: true,
      name: true,
      category: true,
      description: true,
      unit: true,
      unitPrice: true,
      currency: true,
    },
  });
}

function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "-");
}

type ActionResult = { ok?: boolean; error?: string };

function readProductFields(formData: FormData) {
  const code = normalizeCode(String(formData.get("code") ?? ""));
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim().slice(0, 120);
  const description = String(formData.get("description") ?? "")
    .trim()
    .slice(0, 2000);
  const unit = String(formData.get("unit") ?? "piece").trim().slice(0, 40) || "piece";
  const unitPrice = finite(formData.get("unitPrice"));
  const currencyRaw = String(formData.get("currency") ?? "EGP");
  const currency = ["EGP", "USD", "EUR"].includes(currencyRaw) ? currencyRaw : "EGP";
  const active = String(formData.get("active") ?? "true") !== "false";

  if (!code || code.length > 60) {
    return { error: "Product code is required (max 60 characters)." } as const;
  }
  if (!name || name.length > 300) {
    return { error: "Product name is required (max 300 characters)." } as const;
  }

  return { data: { code, name, category, description, unit, unitPrice, currency, active } } as const;
}

export async function createProductAction(formData: FormData): Promise<ActionResult> {
  await requireUser();
  const parsed = readProductFields(formData);
  if ("error" in parsed) return { error: parsed.error };
  const { data } = parsed;

  const existing = await prisma.product.findUnique({ where: { code: data.code } });
  if (existing) {
    return { error: `A product with code ${data.code} already exists.` };
  }

  await prisma.product.create({ data });
  revalidatePath("/products");
  return { ok: true };
}

export async function updateProductAction(formData: FormData): Promise<ActionResult> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing product id." };

  const parsed = readProductFields(formData);
  if ("error" in parsed) return { error: parsed.error };
  const { data } = parsed;

  const clash = await prisma.product.findFirst({
    where: { code: data.code, NOT: { id } },
  });
  if (clash) {
    return { error: `A product with code ${data.code} already exists.` };
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return { error: "This product no longer exists. Refresh the page." };

  await prisma.product.update({
    where: { id },
    data,
  });
  revalidatePath("/products");
  return { ok: true };
}

export async function setProductActiveAction(
  productId: string,
  active: boolean
): Promise<ActionResult> {
  await requireUser();
  const result = await prisma.product.updateMany({
    where: { id: productId },
    data: { active },
  });
  if (result.count === 0) return { error: "This product no longer exists. Refresh the page." };
  revalidatePath("/products");
  return { ok: true };
}
