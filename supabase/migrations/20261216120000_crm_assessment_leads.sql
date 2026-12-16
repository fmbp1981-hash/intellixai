-- ============================================================================
-- IntelliX.AI · CRM local do fluxo MyHub (assessment → requisitos → proposta)
-- Replica localmente o pipeline do back-office MyHub enquanto não há acesso a ele.
--
-- Segurança (DevSecOps IntelliX):
--   * RLS habilitado e FORÇADO em todas as tabelas.
--   * anon NÃO lê nem escreve nada. O site grava via server function (service role),
--     com validação Zod e score calculado no servidor.
--   * Leitura/edição só para usuários autenticados presentes em public.crm_admins.
--   * is_crm_admin() é SECURITY DEFINER com search_path vazio e EXECUTE restrito.
-- LGPD:
--   * Base legal: consentimento explícito no formulário (consent_*), registrado com versão do texto.
--   * Minimização: sem CPF, sem endereço. Faturamento em faixa.
--   * Direito de eliminação: função anonymize_lead() (substitui PII e mantém métrica agregada).
-- ============================================================================

-- ─── ENUMS ──────────────────────────────────────────────────────────────────
do $$ begin
  create type public.lead_status as enum (
    'novo',                -- entrou, assessment incompleto
    'assessment_concluido',-- assessment preenchido, aguardando 1º contato
    'contato_iniciado',    -- SDR/automação já falou com o lead
    'reuniao_agendada',    -- discovery / mapeamento de requisitos marcado
    'requisitos_mapeados', -- reunião feita, análise de escopo em andamento
    'proposta_enviada',
    'negociacao',
    'ganho',
    'perdido',
    'desqualificado',
    'nutricao'             -- sem timing agora: entra em régua de conteúdo
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.lead_temperatura as enum ('quente', 'morno', 'frio');
exception when duplicate_object then null; end $$;

do $$ begin
  -- Trilhas de discovery da MyHub: completo, segmentado (por solução) ou simplificado
  create type public.discovery_trilha as enum ('completo', 'segmentado', 'simplificado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.meeting_tipo as enum ('discovery', 'requisitos', 'apresentacao_proposta', 'kickoff');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.meeting_status as enum ('agendada', 'confirmada', 'realizada', 'no_show', 'cancelada', 'reagendada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.proposal_status as enum ('rascunho', 'enviada', 'aceita', 'recusada', 'expirada');
exception when duplicate_object then null; end $$;

-- ─── HELPERS ────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── ADMINS (quem pode operar o CRM) ────────────────────────────────────────
create table if not exists public.crm_admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_crm_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.crm_admins a where a.user_id = auth.uid());
$$;

revoke all on function public.is_crm_admin() from public;
revoke all on function public.is_crm_admin() from anon;
grant execute on function public.is_crm_admin() to authenticated;

-- ─── LEADS ──────────────────────────────────────────────────────────────────
create table if not exists public.leads (
  id                    uuid primary key default gen_random_uuid(),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),

  -- contato (PII)
  nome                  text not null check (char_length(nome) between 2 and 120),
  email                 text unique check (email is null or (char_length(email) <= 254 and email = lower(email))),
  whatsapp              text not null check (whatsapp ~ '^[0-9]{10,15}$'), -- só dígitos, com DDI
  cargo                 text,

  -- empresa
  empresa               text check (empresa is null or char_length(empresa) between 1 and 160),
  segmento              text,
  tamanho_empresa       text,
  faturamento_faixa     text,
  tipo_operacao         text,

  -- origem do cadastro no site
  formulario            text not null default 'diagnostico'
                        check (formulario in ('diagnostico', 'contato_rapido')),
  pagina_origem         text,                 -- home, contato, agentes-ia...

  -- pipeline (cliente = status 'ganho')
  cliente_desde         timestamptz,
  status                public.lead_status not null default 'novo',
  temperatura           public.lead_temperatura,
  score                 smallint check (score between 0 and 100),
  trilha                public.discovery_trilha,
  solucoes_recomendadas text[] not null default '{}',
  responsavel           text,                 -- consultor dono do lead
  proxima_acao          text,
  proxima_acao_em       timestamptz,
  motivo_perda          text,

  -- origem
  origem                text,
  utm_source            text,
  utm_medium            text,
  utm_campaign          text,

  -- LGPD
  consent_lgpd          boolean not null default false,
  consent_at            timestamptz,
  consent_versao        text,
  opt_in_whatsapp       boolean not null default false,
  anonimizado_em        timestamptz
);

-- Um lead por e-mail; contato rápido (sem e-mail) é deduplicado pelo WhatsApp no servidor.
-- (unicidade garantida pela constraint UNIQUE em email, que é sempre minúsculo)
create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_whatsapp_idx on public.leads (whatsapp);
create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_proxima_acao_idx on public.leads (proxima_acao_em) where proxima_acao_em is not null;

drop trigger if exists leads_updated_at on public.leads;
create trigger leads_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

-- Lead vira cliente: registra a data da conversão uma única vez
create or replace function public.set_cliente_desde()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'ganho' and new.cliente_desde is null then
    new.cliente_desde = now();
  end if;
  return new;
end;
$$;

drop trigger if exists leads_cliente_desde on public.leads;
create trigger leads_cliente_desde before insert or update of status on public.leads
  for each row execute function public.set_cliente_desde();

-- Visão de clientes (security_invoker: respeita o RLS de quem consulta)
create or replace view public.crm_clientes
with (security_invoker = true) as
select id, nome, email, whatsapp, empresa, cargo, segmento, solucoes_recomendadas, responsavel, cliente_desde
from public.leads
where status = 'ganho' and anonimizado_em is null;

-- ─── ASSESSMENTS (respostas do diagnóstico, versionadas) ────────────────────
create table if not exists public.assessments (
  id               uuid primary key default gen_random_uuid(),
  lead_id          uuid not null references public.leads (id) on delete cascade,
  created_at       timestamptz not null default now(),
  versao           text not null,                 -- versão do questionário
  respostas        jsonb not null,
  score            smallint not null check (score between 0 and 100),
  score_detalhe    jsonb not null default '{}',
  recomendacoes    jsonb not null default '[]',   -- [{slug, fit, motivo}]
  trilha           public.discovery_trilha
);
create index if not exists assessments_lead_idx on public.assessments (lead_id, created_at desc);

-- ─── EVENTOS (linha do tempo do lead: contato, mensagens, mudanças de status) ─
create table if not exists public.lead_events (
  id         bigint generated always as identity primary key,
  lead_id    uuid not null references public.leads (id) on delete cascade,
  created_at timestamptz not null default now(),
  tipo       text not null,         -- assessment_recebido, whatsapp_enviado, followup_1, status_alterado, reuniao_agendada...
  canal      text,                  -- site, whatsapp, email, n8n, painel
  ator       text,                  -- sistema, n8n, email do consultor
  payload    jsonb not null default '{}'
);
create index if not exists lead_events_lead_idx on public.lead_events (lead_id, created_at desc);

-- ─── REUNIÕES ───────────────────────────────────────────────────────────────
create table if not exists public.meetings (
  id                uuid primary key default gen_random_uuid(),
  lead_id           uuid not null references public.leads (id) on delete cascade,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  tipo              public.meeting_tipo not null default 'discovery',
  status            public.meeting_status not null default 'agendada',
  inicio            timestamptz not null,
  duracao_min       smallint not null default 30 check (duracao_min between 5 and 240),
  link              text,
  external_event_id text,            -- id do Cal.com / Google Calendar (idempotência)
  notas             text
);
create unique index if not exists meetings_external_unique on public.meetings (external_event_id) where external_event_id is not null;
create index if not exists meetings_lead_idx on public.meetings (lead_id, inicio desc);
create index if not exists meetings_inicio_idx on public.meetings (inicio);

drop trigger if exists meetings_updated_at on public.meetings;
create trigger meetings_updated_at before update on public.meetings
  for each row execute function public.set_updated_at();

-- ─── MAPEAMENTO DE REQUISITOS (feito na reunião, 10–25 min) ─────────────────
create table if not exists public.requirement_maps (
  id            uuid primary key default gen_random_uuid(),
  lead_id       uuid not null references public.leads (id) on delete cascade,
  meeting_id    uuid references public.meetings (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  solucao       text not null,            -- slug da solução mapeada
  respostas     jsonb not null default '{}',
  escopo_resumo text,
  concluido     boolean not null default false
);
create index if not exists requirement_maps_lead_idx on public.requirement_maps (lead_id);

drop trigger if exists requirement_maps_updated_at on public.requirement_maps;
create trigger requirement_maps_updated_at before update on public.requirement_maps
  for each row execute function public.set_updated_at();

-- ─── PROPOSTAS (valores em centavos) ────────────────────────────────────────
create table if not exists public.proposals (
  id                       uuid primary key default gen_random_uuid(),
  lead_id                  uuid not null references public.leads (id) on delete cascade,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  status                   public.proposal_status not null default 'rascunho',
  solucoes                 text[] not null default '{}',
  implantacao_centavos     bigint check (implantacao_centavos >= 0),
  recorrencia_centavos     bigint check (recorrencia_centavos >= 0),
  link                     text,
  enviada_em               timestamptz,
  valida_ate               date,
  observacoes              text
);
create index if not exists proposals_lead_idx on public.proposals (lead_id);

drop trigger if exists proposals_updated_at on public.proposals;
create trigger proposals_updated_at before update on public.proposals
  for each row execute function public.set_updated_at();

-- ─── RLS ────────────────────────────────────────────────────────────────────
alter table public.crm_admins       enable row level security;
alter table public.leads            enable row level security;
alter table public.assessments      enable row level security;
alter table public.lead_events      enable row level security;
alter table public.meetings         enable row level security;
alter table public.requirement_maps enable row level security;
alter table public.proposals        enable row level security;

alter table public.crm_admins       force row level security;
alter table public.leads            force row level security;
alter table public.assessments      force row level security;
alter table public.lead_events      force row level security;
alter table public.meetings         force row level security;
alter table public.requirement_maps force row level security;
alter table public.proposals        force row level security;

-- anon: nenhum acesso direto
revoke all on public.crm_admins, public.leads, public.assessments, public.lead_events,
              public.meetings, public.requirement_maps, public.proposals from anon;

-- crm_admins: o admin só enxerga a própria linha (cadastro de admins é feito via SQL/service role)
drop policy if exists crm_admins_self on public.crm_admins;
create policy crm_admins_self on public.crm_admins
  for select to authenticated using (user_id = auth.uid());

-- Demais tabelas: admins do CRM operam tudo; ninguém mais.
do $$
declare t text;
begin
  foreach t in array array['leads','assessments','lead_events','meetings','requirement_maps','proposals'] loop
    execute format('drop policy if exists %I on public.%I', t || '_admin_all', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_crm_admin()) with check (public.is_crm_admin())',
      t || '_admin_all', t
    );
  end loop;
end $$;

-- Exclusão física de lead só via service role (preferir anonymize_lead)
revoke delete on public.leads from authenticated;

-- ─── LGPD: anonimização (direito de eliminação, art. 18) ────────────────────
create or replace function public.anonymize_lead(p_lead_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_crm_admin() and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'forbidden';
  end if;

  update public.leads set
    nome = 'Anonimizado',
    email = null,
    whatsapp = '0000000000',
    cargo = null,
    empresa = 'Anonimizado',
    opt_in_whatsapp = false,
    anonimizado_em = now(),
    status = case when status in ('ganho') then status else 'perdido' end,
    motivo_perda = coalesce(motivo_perda, 'Solicitação do titular (LGPD)')
  where id = p_lead_id;

  update public.assessments set respostas = jsonb_build_object('anonimizado', true) where lead_id = p_lead_id;
  update public.lead_events set payload = '{}'::jsonb where lead_id = p_lead_id;
  update public.requirement_maps set respostas = '{}'::jsonb, escopo_resumo = null where lead_id = p_lead_id;

  insert into public.lead_events (lead_id, tipo, canal, ator) values (p_lead_id, 'lgpd_anonimizado', 'sistema', 'sistema');
end;
$$;

revoke all on function public.anonymize_lead(uuid) from public;
revoke all on function public.anonymize_lead(uuid) from anon;
grant execute on function public.anonymize_lead(uuid) to authenticated, service_role;

-- ─── VIEW: funil (security_invoker para respeitar RLS) ──────────────────────
create or replace view public.crm_funil
with (security_invoker = true) as
select status, count(*)::int as total, round(avg(score))::int as score_medio
from public.leads
where anonimizado_em is null
group by status;

revoke all on public.crm_funil from anon;
grant select on public.crm_funil to authenticated;
revoke all on public.crm_clientes from anon;
grant select on public.crm_clientes to authenticated;

-- ─── PÓS-MIGRATION (manual, uma vez) ────────────────────────────────────────
-- 1) Crie seu usuário em Authentication → Users (e-mail + senha forte, MFA recomendado).
-- 2) Rode, trocando o e-mail:
--    insert into public.crm_admins (user_id)
--    select id from auth.users where email = 'SEU_EMAIL_AQUI';
