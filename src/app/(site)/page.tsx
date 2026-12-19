import { Hero } from "@/components/site/hero";
import { Identity } from "@/components/site/identity";
import { NewBurgers } from "@/components/site/new-burgers";
import { Originals } from "@/components/site/originals";
import { Combos } from "@/components/site/combos";
import { CheddarPool } from "@/components/site/cheddar-pool";
import { Builder } from "@/components/site/builder";
import { Footer } from "@/components/site/footer";

export default function Home() {
  return (
    <>
      <Hero />
      <Identity />
      <NewBurgers />
      <Originals />
      <Combos />
      <CheddarPool />
      <Builder />
      <Originals
        id="acompanhamentos"
        categories={["batatas", "bebidas"]}
        title={["Batata", "e bebida"]}
        lede="Acompanhamentos e refrigerantes para fechar o pedido."
        tone="bg-coal"
      />
      <Footer />
    </>
  );
}
