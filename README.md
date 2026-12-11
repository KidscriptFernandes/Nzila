# Nzila

> **Chegue seguro. Saia explorando.**

A Nzila está a ser construída para ajudar pessoas a descobrir Luanda com mais
tranquilidade: encontrar lugares interessantes, pedir uma viagem e contar com
apoio local quando for preciso.

Este repositório reúne a aplicação móvel e a API que a serve. O projeto está em
desenvolvimento; algumas funcionalidades dependem de serviços externos e da
configuração descrita abaixo.

## O que encontrará aqui

- **Aplicação móvel** — Expo, React Native e Expo Router, com navegação,
  autenticação, mapa, lugares e viagens.
- **API** — Fastify e Drizzle ORM, com endpoints para autenticação, viagens,
  motoristas, lugares, apoio, avaliações, administração e integração com
  WhatsApp.
- **Código partilhado** — tipos, schemas, estados e textos usados pelos
  diferentes pacotes.
- **Dados e serviços** — PostgreSQL/Supabase para persistência e serviços
  relacionados.

## Antes de começar

Instale:

- [Node.js](https://nodejs.org/) 22 ou superior
- [pnpm](https://pnpm.io/) 10
- Uma instância PostgreSQL/Supabase para executar a API e as migrações

Na raiz do projeto:

```powershell
pnpm install
```

## Configuração local

Crie os ficheiros locais de ambiente:

```powershell
Copy-Item apps\api\.env.example apps\api\.env
Copy-Item apps\mobile\.env.example apps\mobile\.env
```

Edite `apps\api\.env` e preencha as credenciais da sua instância. A API precisa
de `DATABASE_URL`, `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`. Para validar
tokens, configure também **uma** destas opções: `SUPABASE_JWT_SECRET` ou
`SUPABASE_JWKS_URL`.
Para ativar a tradução de mensagens nos chats, configure `LIBRETRANSLATE_URL`
com o endereço da sua instância do LibreTranslate e, se necessário,
`LIBRETRANSLATE_API_KEY`. A tradução só envia o texto à instância configurada
quando a pessoa a solicita. O software é gratuito, mas o alojamento pode ter custos.

Para executar uma instância local, instale o LibreTranslate e carregue apenas
os idiomas usados pela app:

```powershell
python -m pip install libretranslate
libretranslate --host 0.0.0.0 --load-only en,fr,pt
```

Configure `LIBRETRANSLATE_URL=http://localhost:5000` se a API estiver na mesma
máquina. Se a API estiver noutro servidor ou contentor, use um endereço acessível
por ela e mantenha o serviço protegido na rede.

### Disponibilizar a tradução na app publicada

A app móvel envia pedidos à API pública; não deve ligar diretamente ao
LibreTranslate. Para uma publicação no Railway:

1. Publique o LibreTranslate como um serviço separado no mesmo projeto e
   ambiente Railway da API, ouvindo na porta configurada e com `en`, `fr` e
   `pt` carregados.
2. No serviço da API, defina `LIBRETRANSLATE_URL` para o endereço privado do
   serviço, por exemplo `http://libretranslate.railway.internal:5000` se o
   serviço se chamar `libretranslate` e ouvir na porta `5000`.
3. Configure `LIBRETRANSLATE_API_KEY` apenas se a instância exigir uma chave e
   volte a publicar a API.
4. Publique uma nova versão da app com `EXPO_PUBLIC_API_URL` apontado para a
   API pública. Neste repositório, o valor de produção configurado é
   `https://nzilaapi-production.up.railway.app`.

Não use `localhost` na configuração online: nesse ambiente, ele aponta para o
próprio serviço da API, não para o LibreTranslate. O Railway encaminha pedidos
entre serviços pelo DNS privado; não é necessário expor publicamente o
LibreTranslate. O alojamento dos serviços pode ter custos.

Em `apps\mobile\.env`, ajuste `EXPO_PUBLIC_API_URL` para apontar à API. O valor
predefinido da API é `http://localhost:3333`. Num telemóvel físico, use o
endereço IP local do computador e mantenha a porta `3333`; o telemóvel e o
computador devem estar na mesma rede. As chaves do Supabase e do Google Maps
podem ser configuradas ali para ativar os serviços correspondentes.

> Os ficheiros `.env` são locais. Não partilhe nem envie chaves, palavras-passe
> ou credenciais para o repositório.

## Preparar a base de dados

Com as credenciais da API configuradas e a base de dados acessível, aplique as
migrações e os scripts SQL:

```powershell
pnpm --filter @nzila/api db:setup
```

Para carregar os dados de demonstração disponíveis:

```powershell
pnpm db:seed
```

## Executar em desenvolvimento

Abra **dois terminais** na raiz do repositório.

No primeiro, inicie a API e os pacotes partilhados:

```powershell
pnpm dev
```

No segundo, escolha como abrir a aplicação:

```powershell
# Navegador
pnpm --filter @nzila/mobile web

# Expo Go ou outro dispositivo/emulador
pnpm --filter @nzila/mobile start
```

Os comandos `android` e `ios` também estão disponíveis no pacote móvel:

```powershell
pnpm --filter @nzila/mobile android
pnpm --filter @nzila/mobile ios
```

A API fica, por predefinição, na porta `3333`. Pode confirmar que está ativa em
`http://localhost:3333/health`. O endpoint `/ready` também verifica a ligação à
base de dados.

## Verificações

Na raiz, pode executar:

```powershell
pnpm build
pnpm typecheck
pnpm test
pnpm lint
```

## Estrutura do repositório

```text
apps/
  api/       API Fastify, módulos de domínio e configuração da base de dados
  mobile/    Aplicação Expo para dispositivos móveis e web
packages/
  config/    Configuração TypeScript partilhada
  shared/    Tipos, schemas e lógica partilhada
```
