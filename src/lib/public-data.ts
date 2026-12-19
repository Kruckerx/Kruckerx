import "server-only";
import { getPublicMenu, getSettings, listZones } from "./repo.ts";
import { describeHours, isOpenNow } from "./hours.ts";
import type { ClientMenu, PublicSettings } from "@/components/site/store";

export async function loadPublicData(): Promise<{ menu: ClientMenu; settings: PublicSettings }> {
  const m = await getPublicMenu();
  const s = await getSettings();
  return {
    menu: {
      categories: m.categories.map((c) => ({ id: c.id, slug: c.slug, name: c.name, section: c.section })),
      products: m.products,
      groups: m.groups,
    },
    settings: {
      storeName: s.storeName,
      city: s.city,
      address: s.address,
      whatsapp: s.whatsapp,
      instagram: s.instagram,
      acceptingOrders: s.acceptingOrders,
      deliveryEnabled: s.deliveryEnabled,
      pickupEnabled: s.pickupEnabled,
      minOrderCents: s.minOrderCents,
      paymentMethods: s.paymentMethods,
      hours: describeHours(s.hours),
      openNow: isOpenNow(s.hours),
      zones: (await listZones()).filter((z) => z.active).map((z) => ({ id: z.id, name: z.name, feeCents: z.feeCents })),
      heroImage: s.heroImage,
      specialImage: s.specialImage,
      deliveryEta: s.deliveryEta,
    },
  };
}
