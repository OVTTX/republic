# Republic. — Prédio. Condô.

> *Transforme seu condomínio num país desenvolvido e organizado.*

Aplicação web full-stack de gestão condominial construída com **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Neon Postgres + Drizzle ORM** e **Better Auth**.

## Arquitetura do Site

- **`/`** — Landing Page institucional responsiva com apresentação dos módulos e fluxo Morador vs Síndico/Portaria.
- **`/cadastro` e `/entrar`** — Autenticação real via **Better Auth** (Email/Senha funcionando de imediato + Google e Apple OAuth configuráveis por variáveis de ambiente).
- **`/condominio`** — Onboarding multi-tenant real:
  - **Entrar com código de 6 dígitos** em um condomínio existente informando sua unidade.
  - **Criar novo condomínio** como Síndico (gera código único de 6 dígitos e inicializa regras e evento de boas-vindas).
- **`/app`** — App completo do Morador em tela cheia responsiva (`inbox`, `Próximos eventos`, `autorizar pessoas`, `Cadastro facial` com câmera WebRTC, `Encomendas`, `Avisos`, `Suas ocorrências`, `Normas e regras`).
- **`/admin`** — Painel operacional para **Síndico e Portaria** (código do condomínio, validação de PIN na guarita, registro/baixa de encomendas, gestão de ocorrências, publicação de avisos/eventos, respostas na inbox e controle de papéis).
- **`/simular`** — Simulação interativa sem necessidade de conta.

## Configuração para Produção (Vercel + Neon Postgres)

1. Importe este repositório na Vercel: `https://vercel.com/new/import?s=https://github.com/OVTTX/republic`
2. No painel do projeto na Vercel, adicione **Neon Postgres** em **Storage** (preenche `DATABASE_URL` automaticamente).
3. Adicione as variáveis de ambiente (veja `.env.example`):
   - `DATABASE_URL` (fornecida pelo Neon)
   - `BETTER_AUTH_SECRET` (chave aleatória de 32+ caracteres)
   - `BETTER_AUTH_URL` (URL pública do site em produção)
   - Opcional: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `APPLE_CLIENT_ID`, `APPLE_CLIENT_SECRET`
4. Crie as tabelas no Neon (e opcionalmente popule o condomínio de exemplo `041928`):
   ```bash
   npm run db:push
   npm run db:seed
   ```
