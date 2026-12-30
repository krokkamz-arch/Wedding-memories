# Plano — registo público e primeiro administrador

## Objetivo e limites

- Planear apenas a camada Lovable Cloud: autenticação, uma função RPC e a utilização da tabela `public.user_roles` já existente.
- Não editar código da aplicação; o frontend continua a ser actualizado directamente na branch GitHub `main`.
- Não executar agora migrações, alterações de autenticação, criação de contas ou atribuição de papéis.
- Permitir registo público por email/password com confirmação de email. Todas as contas podem registar-se como utilizadores normais, mas apenas a conta autorizada pode reivindicar o primeiro `admin`.

## Estado confirmado nesta auditoria

- `public.user_roles` existe, tem RLS activada e não tem políticas; não há escrita directa por clientes.
- O enum `public.app_role` contém `admin`.
- `public.has_role(_user_id uuid, _role app_role)` existe, é `SECURITY DEFINER`, usa `search_path = public` e continuará a ser a verificação usada pelas políticas.
- Existem actualmente 0 contas de autenticação e 0 administradores.
- `auth.users` contém `id`, `email` e `email_confirmed_at`; a função poderá validar a confirmação sem criar uma tabela de perfis.
- O estado actual dos interruptores de registo público e confirmação de email não é exposto pelas ferramentas de leitura; terá de ser confirmado no painel antes e depois da configuração.

## Fluxo proposto

1. Activar email/password e permitir sign-up público, mantendo a confirmação de email obrigatória.
2. O visitante regista-se, recebe o email de confirmação e confirma o endereço.
3. Depois de iniciar sessão, o frontend chama `public.claim_first_admin()` sem enviar email, UUID ou papel.
4. A função obtém exclusivamente `auth.uid()` da sessão, lê o email e `email_confirmed_at` dessa conta em `auth.users` e aplica todas as validações.
5. A primeira conta confirmada cujo email seja exactamente `juvenalcontancionandza@gmail.com`, sem distinção entre maiúsculas e minúsculas, recebe `admin` se ainda não existir nenhum administrador.
6. Todas as outras contas recebem `not_eligible`; nunca recebem `admin` automaticamente. Depois de existir um administrador, uma nova reivindicação é bloqueada.
7. O acesso a `/admin` e as operações administrativas continuam dependentes de `has_role` e das políticas RLS existentes. O registo público não deve ser desactivado depois da primeira atribuição, porque as contas seguintes devem poder existir como utilizadores normais.

## SQL/migração proposta

A migração será aplicada através de `lov_database--migration`, apenas depois da aprovação. Não serão editados ficheiros de migração manualmente.

```sql
CREATE OR REPLACE FUNCTION public.claim_first_admin()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_user_id uuid;
  v_email text;
  v_email_confirmed boolean;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RETURN 'not_authenticated';
  END IF;

  SELECT
    u.email,
    u.email_confirmed_at IS NOT NULL
  INTO v_email, v_email_confirmed
  FROM auth.users u
  WHERE u.id = v_user_id;

  IF NOT FOUND THEN
    RETURN 'not_authenticated';
  END IF;

  IF NOT v_email_confirmed THEN
    RETURN 'email_not_confirmed';
  END IF;

  IF v_email IS NULL
     OR lower(v_email) <> lower('juvenalcontancionandza@gmail.com') THEN
    RETURN 'not_eligible';
  END IF;

  -- Serializa a verificação e o insert, incluindo contra escritas privilegiadas
  -- concorrentes que usem INSERT normal na tabela.
  LOCK TABLE public.user_roles IN SHARE ROW EXCLUSIVE MODE;

  IF EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = v_user_id
      AND role = 'admin'::public.app_role
  ) THEN
    RETURN 'already_admin';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE role = 'admin'::public.app_role
  ) THEN
    RETURN 'admin_already_exists';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (v_user_id, 'admin'::public.app_role);

  RETURN 'claimed';
END;
$function$;

REVOKE ALL ON FUNCTION public.claim_first_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.claim_first_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated;
```

### Propriedades de segurança da função

- Sem parâmetros de email, UUID ou papel: o chamador não pode escolher a identidade que será promovida.
- `auth.uid()` é a única identidade usada; a sessão anónima não pode executar a função.
- A comparação do email é exacta e case-insensitive, sem `ILIKE` com curingas.
- A confirmação é verificada em `auth.users.email_confirmed_at` no momento da reivindicação.
- `SECURITY DEFINER` é necessário porque `user_roles` permanece sem políticas de escrita; `search_path` fica fixo e todos os objectos são qualificados.
- O bloqueio `SHARE ROW EXCLUSIVE` cobre a janela entre verificar que não existe admin e inserir o primeiro. A restrição única `(user_id, role)` continua a proteger contra duplicação da mesma associação.
- O retorno `text` distingue `claimed`, `already_admin`, `admin_already_exists`, `not_authenticated`, `email_not_confirmed` e `not_eligible`, sem devolver dados privados.
- `anon` e `PUBLIC` ficam sem execução; apenas `authenticated` recebe `EXECUTE`. Nenhuma chave service-role é necessária no browser.

## Configuração de autenticação na implementação

1. Chamar `supabase--enable_email_auth` para activar email/password. Esta operação não altera as restrições de sign-up.
2. Chamar `supabase--configure_auth` apenas com:
   - `disable_signup: false` — permite o registo público;
   - `auto_confirm_email: false` — mantém a confirmação de email obrigatória.
3. Confirmar no painel em **More → Users → Settings**:
   - **Sign in methods → Email → Password** activado;
   - **Disable sign-up** desactivado, porque o objectivo actual é permitir registo público;
   - confirmação de email activada.
4. Confirmar **Site URL** e **Redirect URLs** em Authentication settings → Advanced, para que os emails de confirmação usem o endereço publicado correcto.
5. Não activar utilizadores anónimos nem auto-confirmação.

A diferença em relação à configuração anterior é intencional: o registo público passa a ser permitido, enquanto `/admin` continua protegido pelo papel `admin` e pela RLS.

## Verificação depois da aprovação

- Aplicar a migração pelo Lovable e confirmar a função, os seus privilégios e a ausência de novas políticas em `user_roles`.
- Sem sessão: `not_authenticated`.
- Conta autorizada sem email confirmado: `email_not_confirmed`.
- Conta confirmada com outro email: `not_eligible`, sem qualquer insert.
- Conta autorizada e confirmada sem admin existente: `claimed` e uma linha em `user_roles`.
- Segunda chamada pela mesma conta: `already_admin`, sem duplicar a linha.
- Com outro admin já existente e a conta autorizada sem esse papel: `admin_already_exists`.
- Duas chamadas concorrentes: apenas uma atribuição; o bloqueio impede a corrida entre verificação e insert.
- Confirmar que `has_role` e as políticas actuais continuam a negar gestão a utilizadores sem `admin`.
- Testar o fluxo de confirmação de email e verificar que uma conta não confirmada não obtém sessão administrativa nem papel.

## Riscos e pontos de revisão

- `SECURITY DEFINER` é uma operação privilegiada: a função deve permanecer sem parâmetros, com `search_path` fixo e execução limitada a `authenticated`.
- O bloqueio da tabela é curto, mas pode atrasar outras escritas de papéis durante a reivindicação; é necessário para garantir a atomicidade sem criar uma regra fraca de “verificar primeiro, inserir depois”.
- A confirmação de email deve permanecer activa; se a auto-confirmação for ligada, a proteção de email confirmado perde o efeito pretendido no fluxo de registo.
- O email autorizado fica necessariamente na migração. Não contém uma password, token ou chave, mas deve ser revisto antes de aplicar.
- Alterar posteriormente o email da conta não remove nem transfere automaticamente o papel; qualquer remoção ou transferência de admin deve ser uma operação privilegiada separada e explícita.
- O frontend terá de tratar os estados devolvidos pela RPC e o estado “confirme o email” do sign-up numa alteração separada na branch GitHub `main`; esse trabalho não faz parte deste plano Cloud.
