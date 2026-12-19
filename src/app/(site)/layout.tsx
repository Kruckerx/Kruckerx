import { loadPublicData } from "@/lib/public-data";
import { StoreProvider } from "@/components/site/store";
import { Header } from "@/components/site/header";
import { CartDrawer, MobileCartBar } from "@/components/site/cart-drawer";
import { ProductSheet } from "@/components/site/product-sheet";
import { SmoothScroll } from "@/components/site/motion";
import { AddedToast } from "@/components/site/toast";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { menu, settings } = await loadPublicData();
  return (
    <StoreProvider menu={menu} settings={settings}>
      <SmoothScroll />
      <a href="#conteudo" className="sr-only z-[80] rounded bg-cream px-4 py-2 text-coal focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">{children}</main>
      <CartDrawer />
      <ProductSheet />
      <MobileCartBar />
      <AddedToast />
    </StoreProvider>
  );
}
