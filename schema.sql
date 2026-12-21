-- Academia Digital: ejecutar en Supabase SQL Editor.
-- El contenido de cursos/lecciones permanece en app.js, NO en la base de datos.
create table if not exists public.payment_submissions (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  email text not null,
  payment_type text not null,
  reference text not null,
  receipt_path text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text,
  created_at timestamptz not null default now()
);
alter table public.payment_submissions enable row level security;

-- La web pública NO obtiene permiso para leer, aprobar o listar comprobantes.
-- Para producción, el envío debe hacerse mediante una Edge Function que valide
-- sesión/antispam y escriba de forma segura. No habilites INSERT público sin
-- protección: podría permitir spam. El ejemplo app.js muestra la integración
-- mínima y requiere una política de INSERT controlada antes de usarla en vivo.

insert into storage.buckets (id, name, public)
values ('payment-receipts','payment-receipts',false)
on conflict (id) do nothing;

-- No crear políticas públicas de lectura. Acceso de administrador mediante
-- backend/Edge Function con secreto service_role guardado SOLO en servidor.
