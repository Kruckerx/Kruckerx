# iFome Premium Burger — site oficial

Site e loja online da iFome Premium Burger, hamburgueria artesanal de Itatiba, SP.

- **Site**: hero cinematográfico com o burger se abrindo em camadas, New Burgers em trilho horizontal, iFome Originals, Combos, Piscina de Cheddar na Barca, montador de burger e checkout.
- **Pedidos**: sacola, personalização (tirar ingredientes, adicionais, combos), entrega por bairro ou retirada, pedido mínimo e horários. O pedido é **gravado no banco** e o cliente envia a mensagem pronta para o WhatsApp da loja. Nada é cobrado pelo site e nenhum pedido é dado como confirmado: a confirmação é da loja.
- **Painel** (`/admin`): pedidos e status, produtos (preço, foto, descrição, disponibilidade), categorias, adicionais, bairros e taxas, pedido mínimo, horários, WhatsApp e formas de pagamento.

## Tecnologia

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger + SplitText · Lenis (rolagem suave só em desktop) · SQLite via libSQL (arquivo local ou Turso na nuvem) · Vercel Blob (fotos) · sharp (otimização de fotos) · zod.

```
src/
  app/(site)/          site público, checkout (/pedido) e comprovante (/pedido/[code])
  app/admin/           login, painel e server actions protegidas
  app/api/pedidos/     registro de pedidos (preços sempre recalculados no servidor)
  app/uploads/[file]/  fotos enviadas pelo painel
  components/site/     seções, animações, sacola, ilustrações em camadas
  lib/                 banco, preços, horários, pedidos, autenticação
tests/                 testes das regras de negócio
```

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # ajuste ADMIN_EMAIL e ADMIN_PASSWORD
npm run dev                  # http://localhost:3000
npm test                     # testes de preço, pedido, horários e senha
```

Na primeira inicialização o banco (`data/ifome.db`) é criado com o cardápio do briefing e o administrador é criado a partir de `ADMIN_EMAIL` / `ADMIN_PASSWORD` (mínimo de 10 caracteres). Depois disso a senha pode ser trocada em **Painel → Loja**.

## Publicação

O site precisa de um servidor Node 22+ com **disco persistente** para `data/` (banco e fotos), por exemplo uma VPS, Railway, Render ou Fly.io com volume. Ambientes serverless sem disco (como Vercel) apagam o SQLite a cada deploy. Nesse caso seria preciso trocar o banco por Postgres e as fotos por um storage; a camada de dados está isolada em `src/lib/` para essa troca.

```bash
npm run build
SESSION_SECRET=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm start
```

Variáveis: veja `.env.example`. `SESSION_SECRET` é obrigatório em produção.

## Antes de abrir para o público (checklist do painel)

O painel mostra esta lista em **Pedidos → Para publicar o site** até que tudo esteja preenchido:

1. **WhatsApp da loja** (Painel → Loja). Sem ele o site não aceita pedidos.
2. **Formas de pagamento** aceitas (Painel → Loja).
3. **Bairros atendidos e taxas** (Painel → Entrega) e pedido mínimo, se houver.
4. **Horários de funcionamento** (Painel → Horários).
5. **Endereço e Instagram** (Painel → Loja).

## Informações a confirmar com o proprietário

O cardápio completo (preços, descrições, combos, piscina, monte seu burger/batata, batatas e bebidas) foi cadastrado a partir do cardápio oficial na Brendi. Ao mudar `MENU_VERSION` em `src/lib/seed-data.ts`, o cardápio é recarregado no próximo início (pedidos e configurações da loja são preservados). Depois disso, tudo é editável no painel.

| Item | Situação |
| --- | --- |
| WhatsApp, formas de pagamento, bairros e taxas, horários, Instagram | Não informados: cadastrar no painel (sem WhatsApp o site não aceita pedidos) |
| Monte seu Combo | Cardápio diz "a partir de R$ 41,50", mas a soma dos itens mais baratos dá R$ 46,99. Confirmar a regra/desconto |
| New Burgers com "a partir de" | Variações de preço não foram informadas; cadastrado o preço base |
| Itens em falta (Chicken Melt, Salad Crunch, Smash Egg, Jalapeño Smash, Cheese Crispy, Pack One) | Cadastrados como esgotados; reativar no painel quando voltarem |
| Fotografias oficiais | Recortadas do cardápio Brendi (public/fotos). Falta só a do Smash Burger Duplo; fotos em alta resolução podem ser enviadas pelo painel |

## Fotografia

Não há fotos reais da iFome no projeto. Cada produto sem foto mostra um **espaço reservado com o nome do produto e "Foto oficial pendente"**. Só a animação do hero, a prévia do Monte seu Burger e a barca usam ilustração, sempre sinalizada como ilustração.

Ao enviar a foto de um produto pelo painel, ela ocupa o espaço automaticamente (otimizada em WebP de 1600 px e 640 px). As fotos do hero e da Piscina de Cheddar ficam em **Painel → Loja**.

Para a sessão de fotos: fundo escuro, luz lateral dramática, close-ups do queijo derretido e do bacon. O hero funciona melhor com o burger recortado (PNG com fundo transparente).
