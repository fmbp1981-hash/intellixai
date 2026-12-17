# CRM local + automação de leads (fluxo MyHub replicado)

**Escopo do banco (Supabase):** somente leads e clientes que chegam pelo site.
- `/diagnostico` → lead completo (`formulario = 'diagnostico'`) com assessment, score e recomendações.
- Formulário “Fale com a equipe” (home e `/contato`) → lead rápido (`formulario = 'contato_rapido'`, só nome + WhatsApp), alerta ao consultor, sem cadência automática.
- O mesmo WhatsApp/e-mail nunca gera dois cadastros: quem fez contato rápido e depois o diagnóstico é atualizado no mesmo lead.
- **Cliente = lead com status `ganho`.** `cliente_desde` é preenchido automaticamente; a view `crm_clientes` lista a carteira.
- O blog continua no Neon, fora deste banco.

Enquanto não há acesso ao back-office MyHub, este é o pipeline local da IntelliX.AI.
Ele espelha o processo comercial MyHub (Dia 2 / roteiro de qualificação e discovery):

```
Site /diagnostico (assessment)          → leads + assessments (Supabase)
   │  score, temperatura, trilha e soluções calculados NO SERVIDOR
   ├─► n8n "Lead do diagnóstico"         → alerta ao consultor + WhatsApp D0 → D3 → D7 → nutrição
   ├─► Cal.com (link na tela de resultado) → n8n "Cal.com → reuniões" → meetings + status reuniao_agendada
   └─► /painel (consultor)               → funil, respostas, timeline, status, agendamento manual
Reunião de 45 min (discovery) → requirement_maps → proposals → aceite/pagamento na plataforma MyHub
```

## Status do funil (enum `lead_status`)

| Status | Quando | Quem move |
|---|---|---|
| `assessment_concluido` | lead respondeu o diagnóstico | site |
| `nutricao` | classificação "não pronta" (sem verba/decisor/timing) ou sem resposta após D7 | site / n8n |
| `contato_iniciado` | WhatsApp D0 enviado | n8n |
| `reuniao_agendada` | booking no Cal.com ou agendamento no painel | n8n / painel |
| `requisitos_mapeados` | reunião feita, escopo em análise | painel |
| `proposta_enviada` → `negociacao` → `ganho`/`perdido` | etapas de fechamento | painel |
| `desqualificado` | sem fit | painel |

Classificação de oportunidade (leitura MyHub das 5 evidências): `forte`, `em_desenvolvimento`, `nao_pronta`.
Trilha de discovery sugerida: `simplificado` (1 solução clara, empresa pequena), `segmentado` (1–2 soluções), `completo` (3+, "não sei", sob medida ou empresa 51+).

## Score (0–100) — `src/services/assessmentScoring.ts`

Perfil 35 (porte, faturamento, ticket) + BANT 45 (decisor, orçamento, prazo) + Dor 20 (custo mensal, tentativa anterior, clareza do gargalo).
Quente ≥ 70 (SLA 1h útil), morno 45–69 (mesmo dia), frio < 45 (48h ou nutrição).
**Os pesos são da IntelliX** (a MyHub não publica os dela). Recalibrar após 30–50 leads comparando score × ganho/perda.

## Setup (ordem)

O CRM roda num **Supabase próprio da IntelliX** (`bndbtaaqxmhuectubvqj`), fora do Lovable Cloud.
O código usa apenas `src/integrations/crm/` — os arquivos de `src/integrations/supabase/` são do Lovable e não são usados pelo CRM.

1. **Banco** — ✅ aplicada em 17/12/2026 no `bndbtaaqxmhuectubvqj` (verificado: 7 tabelas, RLS habilitado e forçado, 1 policy cada, `anon` sem SELECT, `leads` sem DELETE para `authenticated`). Para reaplicar: SQL Editor → colar o conteúdo inteiro de
   `supabase/migrations/20261216120000_crm_assessment_leads.sql` → Run. (Arquivo idempotente: rodar de novo não quebra.)
2. **Auth** — Authentication → Sign In / Providers: desligar “Allow new users to sign up”. Depois Users → Add user
   (e-mail + senha forte, “Auto confirm”) e rodar:
   ```sql
   insert into public.crm_admins (user_id)
   select id from auth.users where lower(email) = 'SEU_EMAIL' on conflict do nothing;
   ```
3. **Variáveis do site** (Lovable → Settings/Secrets, ou no provedor de hospedagem):
   | Variável | Onde | Valor |
   |---|---|---|
   | `CRM_SUPABASE_URL` | servidor | `https://bndbtaaqxmhuectubvqj.supabase.co` |
   | `CRM_SUPABASE_SERVICE_ROLE_KEY` | servidor (**segredo**, nunca com `VITE_`) | Project Settings → API Keys → secret / service_role |
   | `VITE_CRM_SUPABASE_URL` | navegador | mesma URL |
   | `VITE_CRM_SUPABASE_PUBLISHABLE_KEY` | navegador | publishable / anon key (pública; o RLS protege) |
   | `BOOKING_URL` | servidor | link do Cal.com do evento “Diagnóstico de IA · 45 min” |
   | `N8N_LEAD_WEBHOOK_URL` / `N8N_WEBHOOK_SECRET` | servidor | webhook `intellix-lead` + segredo HMAC (32+ caracteres) |
   | `NEON_DATABASE_URL` | servidor | só para o blog, com a senha nova do Neon |
   Se o Lovable não repassar variáveis personalizadas às server functions, o formulário mostra “Não foi possível salvar” e o log registra `CRM não configurado` — nesse caso, hospedar o build (Cloudflare Workers, já gerado pelo `vite build`) com essas variáveis.
4. **n8n** — importar `n8n/lead-diagnostico-cadencia.json` e `n8n/calcom-reunioes.json`. Variáveis do n8n:
   `SUPABASE_URL` (= URL do CRM), `SUPABASE_SERVICE_ROLE_KEY` (= service role do CRM), `N8N_WEBHOOK_SECRET`, `EVOLUTION_API_URL`,
   `EVOLUTION_API_KEY`, `EVOLUTION_INSTANCE`, `CONSULTOR_WHATSAPP` (só dígitos, com DDI), `CALCOM_WEBHOOK_SECRET` e
   `NODE_FUNCTION_ALLOW_BUILTIN=crypto`. Ative os workflows só depois de testar.
5. **Cal.com** — evento de 45 min com pergunta “Quem mais participa da decisão?”; webhook para `.../webhook/intellix-calcom`
   com BOOKING_CREATED, BOOKING_RESCHEDULED e BOOKING_CANCELLED e o mesmo secret.

> Status 17/12/2026: ✅ no ar em intellixai.com.br. Teste de ponta a ponta no site publicado: diagnóstico salvo (server function 200,
> recomendações corretas) e formulário rápido de /contato salvo (200). Leaked password protection ativado no Supabase do CRM.
> Pendentes: Cal.com (`BOOKING_URL`), n8n (`N8N_*`), `NEON_DATABASE_URL` com senha nova (blog).
>
> Histórico: a migration chegou a ser aplicada também no Lovable Cloud (removida em 17/12/2026; lá restou só `blog_posts`) (16/12/2026). Essas tabelas estão vazias e não são usadas;
> remover depois que o banco próprio estiver validado.

## WhatsApp: decisão a tomar

Os workflows usam a Evolution API (número comum conectado). É o caminho mais rápido, mas **não é a API oficial** e tem risco de bloqueio do número se houver volume.
Para escalar, troque os nós “WhatsApp D0/D3/D7” pela WhatsApp Cloud API (Meta) com templates aprovados — mensagens iniciadas pela empresa fora da janela de 24h exigem template.
Use um número dedicado ao comercial, como a própria MyHub recomenda aos consultores.

## Segurança e LGPD

- Tabelas com RLS forçado; `anon` sem acesso. O site grava via server function com service role, validação Zod, honeypot e limite de 3 envios por e-mail em 10 min.
- Painel: autorização no banco (`is_crm_admin()`), não no front. Usuário logado fora de `crm_admins` vê lista vazia.
- Consentimento registrado com data e versão (`consent_versao`). Opt-in de WhatsApp separado; o D7 oferece “parar”.
- Direito de eliminação: `select public.anonymize_lead('<uuid>');`.
- Webhook n8n assinado com HMAC-SHA256 (`x-intellix-signature`); falha da automação não perde o lead (evento `automacao_falhou` no painel).
- Política de privacidade em `/privacidade` — **revisar com jurídico antes de publicar**.

## Próximas evoluções

- Tela de mapeamento de requisitos no painel (tabela `requirement_maps` já existe) seguindo as 43 perguntas do roteiro MyHub.
- Gerador de proposta (tabela `proposals`) e exportação do lead para o back-office MyHub quando o acesso sair.
- Agente SDR no WhatsApp (o próprio portfólio MyHub) qualificando quem responde ao D0 e oferecendo horários.

## Incidente corrigido: credencial do Neon exposta (16/12/2026)

- **Causa:** `src/hooks/useBlogPosts.ts` importava o driver Neon no navegador com `VITE_NEON_DATABASE_URL`; o prefixo `VITE_` embute o valor no JavaScript público. A URL também estava no `.env` versionado.
- **Correção:** leitura do blog movida para server functions (`src/functions/blog.functions.ts`), URL lida de `NEON_DATABASE_URL` só no servidor; cliente Neon do navegador removido; linha retirada do `.env`.
- **Obrigatório (manual):** a senha antiga continua no histórico do git e em builds já publicados.
  1. Neon → Roles → resetar a senha do usuário do banco (invalida a URL vazada).
  2. Cadastrar a URL nova como `NEON_DATABASE_URL` nas variáveis do servidor (Lovable Cloud / Cloudflare) e republicar.
  3. Revisar no Neon se houve acesso indevido e conferir as tabelas (o usuário vazado tinha escrita).
  4. Atualizar a mesma credencial onde mais ela for usada (ex.: credencial Postgres do workflow n8n de notícias).
