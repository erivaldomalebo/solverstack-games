# Trilha do Louco (From-To)— Especificação de Software

Versão 0.1 · 24 de dezembro de 2026

**Legenda:** **[D]** decidido no documento de design · **[P]** proposta técnica por aprovar · **[A]** em aberto

---

## 1. Visão

Jogo de escada de palavras: transformar uma palavra inicial numa final, trocando uma letra por jogada, com palavras existentes. A mecânica não é nova. A aposta é o português de Angola, o tema (Arcanos Maiores) e o jogo social presencial. **A aposta ainda não está validada.**

- Público: 16 anos ou mais; primeiro país: Angola **[D]**
- Idioma inicial: português; dicionário revisto pelo desenvolvedor **[D]**

## 2. Âmbito

| Fase | Entrega | Porta de saída |
|---|---|---|
| Papel | Teste com 10 pessoas | Pelo menos 6 pedem para repetir sem convite **[D]** |
| 0 | Desafio diário web, treino contra o computador | Regresso ao 7.º dia ≥ 15% **[A]** |
| 1 | Salas em modo corrida (começar com 2, suportar até 6), ligação e QR | Taxa de desforra ≥ 30% **[P]** |
| 2 | Conta, níveis, um estádio angolano | Retenção acima da fase 1 **[P]** |
| Depois | Turnos, Arcanos, classes, excursões, rankings, loja, offline por proximidade | Só com utilizadores ativos |

**Fora do MVP:** pagamentos, sorteios pagos (nunca **[D]**), app nativa.

## 3. Atores

| Ator | Pode | Não pode |
|---|---|---|
| Convidado | Jogar o diário, treinar, entrar em salas | Ter progressão entre dispositivos |
| Jogador registado (fase 2) | Progressão e histórico | Alterar dicionário |
| Anfitrião | Criar, configurar e iniciar a sala | Ver a solução |
| Administrador | Rever palavras e contestações, publicar dicionário | Alterar resultados sem registo de auditoria |

## 4. Regras de negócio

| ID | Regra | Estado |
|---|---|---|
| RN-01 | Cada jogada altera exatamente uma letra, na mesma posição; o tamanho não muda | D |
| RN-02 | A palavra tem de existir no dicionário; sem gírias, nomes próprios, siglas ou abreviaturas | D |
| RN-03 | Acentos ignorados; Ç equivale a C | D |
| RN-04 | Não se repete uma palavra na mesma partida | D |
| RN-05 | 5 vidas; cada palavra inexistente retira uma | D |
| RN-06 | Repetida, ou com zero ou várias letras trocadas: rejeitada sem perder vida | P |
| RN-07 | Corrida: 90 s por nível | D |
| RN-08 | Mais de 30 s offline numa sala é derrota | D |
| RN-09 | Só há pontos para quem chega à palavra final | D |
| RN-10 | Treino obrigatório no primeiro início de sessão | D |
| RN-11 | Empate: ronda especial; novo empate, meio ponto a cada um | D |
| RN-12 | Correções ao dicionário não afetam partidas em curso | D |

### Pontuação

```
pontos = 100 × (passos_mínimos / passos_usados) + 20 × (segundos_restantes / 90)
```

`passos_mínimos` é calculado no **dicionário completo aceite**, não só nas palavras comuns. Caso contrário, um jogador pode usar um atalho com uma palavra rara e passar os 100 pontos de base. O caminho com palavras comuns serve apenas para garantir que o par é jogável **[P]**.

Arredondamento a 2 casas; empate é igualdade após arredondar **[P]**.

## 5. Requisitos funcionais

### RF-01 Validar jogada (Must)
- Dado a palavra atual `PATO`, quando envio `PATA`, então é aceite e passa a ser a atual.
- Quando envio `PXTO`, então é rejeitada e perco 1 vida.
- Quando envio `GATA`, então é rejeitada por trocar 2 letras, sem perder vida.
- Quando a vida chega a 0, então a partida termina como derrota.

### RF-02 Desfazer (Should) **[P]**
- Remove o último passo do caminho; o passo desfeito não conta em `passos_usados`; as vidas não são devolvidas.
- Na corrida, o relógio não para.

### RF-03 Desafio diário (Must)
- Todos recebem o mesmo par; muda às 00:00 de `Africa/Luanda` **[P]**.
- Só o primeiro resultado conta.
- A partilha mostra passos e tempo, sem revelar palavras.

### RF-04 Treino contra o computador (Must)
- O bot segue o caminho mais curto com atraso e taxa de desvio configuráveis por dificuldade **[P]**.

### RF-05 Criar e entrar em sala (Must, fase 1)
- O anfitrião recebe um código de 6 caracteres, ligação e QR Code.
- O código expira após 10 minutos sem início **[P]**.
- Sala cheia, iniciada ou expirada: erro explícito.

### RF-06 Corrida (Must, fase 1)
- Todos recebem o par no mesmo evento, com `deadline` definido pelo servidor.
- Os adversários veem o número de passos, nunca as palavras.
- A partida termina quando todos acabam, são eliminados ou expira o tempo.

### RF-07 Reconexão (Must, fase 1)
- Voltar em 30 s ou menos repõe o estado; depois disso é derrota.

### RF-08 Contestar palavra (Should)
- A contestação fica `pendente` até ser aceite ou recusada pelo administrador.

## 6. Requisitos não funcionais **[P]**

| Área | Meta |
|---|---|
| Validação de jogada | p95 < 100 ms no servidor |
| Ida e volta em rede móvel | p95 < 800 ms, a medir em Angola |
| Primeiro carregamento | < 200 KB de JS comprimido; utilizável em 3G |
| Concorrência inicial | 500 jogadores ligados numa instância |
| Disponibilidade | 99% mensal |
| Backup | Diário; RPO 24 h, RTO 4 h |
| Acessibilidade | Contraste WCAG AA; estado nunca indicado só por cor |
| Compatibilidade | Chrome Android e Safari iOS, 2 últimas versões |

## 7. Arquitetura

```
PWA (Next.js) ──HTTPS / WebSocket──> Fastify ──> PostgreSQL
      │                                 │
      └── packages/game-core <──────────┘   (dicionário em memória)
```

```
apps/web            Next.js
apps/api            Fastify (REST e WebSocket)
packages/game-core  regras puras: normalizar, validar, BFS, pontuar
packages/contracts  esquemas Zod partilhados
packages/db         esquema e migrações
tools/dictionary    importação e geração de pares
```

Stack: TypeScript, Turborepo, Bun, Biome.

| Decisão | Porquê | Vantagens | Desvantagens |
|---|---|---|---|
| PWA antes de app nativa | Validar depressa | Entra por ligação; sem loja | Sem proximidade offline; notificações limitadas |
| Servidor autoritativo | Há competição | Relógio e solução protegidos | Depende da rede |
| Socket.IO | Salas e reconexão | Menos código próprio | Protocolo próprio e mais peso que WebSocket puro |
| PostgreSQL com Drizzle | Dados relacionais | SQL explícito e leve | Menos abstração que Prisma |
| Salas em memória | Uma instância chega no início | Simples e rápido | Reiniciar perde partidas; Redis para escalar |

A fase 0 pode sair sem base de dados: pares pré-gerados em ficheiros estáticos. A validação fica no cliente e **é possível fazer batota**, o que só se aceita enquanto não houver rankings.

## 8. Núcleo do jogo

```ts
export const normalize = (w: string) =>
  w.normalize("NFD").replace(/\p{Diacritic}/gu, "").toUpperCase();

export const oneLetterApart = (a: string, b: string) =>
  a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1;

export type Graph = Map<string, string[]>;

export function buildGraph(words: Set<string>): Graph {
  const buckets = new Map<string, string[]>();
  const keys = (w: string) =>
    [...w].map((_, i) => `${w.slice(0, i)}*${w.slice(i + 1)}`);

  for (const w of words)
    for (const k of keys(w)) {
      const bucket = buckets.get(k);
      if (bucket) bucket.push(w);
      else buckets.set(k, [w]);
    }

  return new Map(
    [...words].map((w) => [
      w,
      keys(w).flatMap((k) => buckets.get(k)!.filter((n) => n !== w)),
    ]),
  );
}

export function minSteps(g: Graph, from: string, to: string): number | null {
  const dist = new Map([[from, 0]]);
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    const word = queue[i]!;
    if (word === to) return dist.get(word)!;
    for (const next of g.get(word) ?? []) {
      if (dist.has(next)) continue;
      dist.set(next, dist.get(word)! + 1);
      queue.push(next);
    }
  }
  return null;
}
```

### Dicionário

- Referência proposta: Hunspell `pt_PT` anterior ao Acordo, do projeto Natura (GPL, LGPL ou MPL) **[P]**.
- **[A]** Confirmar a licença dos ficheiros concretos a distribuir.
- **[A]** O Hunspell guarda raízes e regras de afixos. É preciso expandi-las e validar o resultado; testar a ferramenta antes de assumir que funciona.
- Excluir nomes próprios, siglas e gírias; acrescentar angolanismos dicionarizados.
- Guardar a forma normalizada e uma forma de apresentação.
- Cada publicação tem versão; cada partida guarda a versão usada.

### Geração de pares

1. Escolher duas palavras comuns do mesmo tamanho (4 letras no início) **[P]**.
2. Exigir um caminho só com palavras comuns.
3. Exigir mínimo entre 3 e 7 passos no dicionário completo **[P]**.
4. Rever manualmente os pares dos primeiros 30 dias.

## 9. Modelo de dados

```sql
CREATE TABLE dictionary_version (
  id          int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  published_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE word (
  version_id  int NOT NULL REFERENCES dictionary_version,
  normalized  varchar(8) NOT NULL,
  display     varchar(8) NOT NULL,
  is_common   boolean NOT NULL DEFAULT false,
  PRIMARY KEY (version_id, normalized)
);

CREATE TABLE puzzle (
  id          int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  version_id  int NOT NULL,
  start_word  varchar(8) NOT NULL,
  target_word varchar(8) NOT NULL,
  min_steps   smallint NOT NULL CHECK (min_steps > 0),
  daily_date  date UNIQUE,
  FOREIGN KEY (version_id, start_word) REFERENCES word,
  FOREIGN KEY (version_id, target_word) REFERENCES word
);

CREATE TABLE player (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname    varchar(24) NOT NULL,
  is_guest    boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE match (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  puzzle_id   int NOT NULL REFERENCES puzzle,
  mode        varchar(10) NOT NULL CHECK (mode IN ('daily','practice','race')),
  started_at  timestamptz,
  finished_at timestamptz
);

CREATE TABLE match_player (
  match_id    uuid NOT NULL REFERENCES match ON DELETE CASCADE,
  player_id   uuid NOT NULL REFERENCES player,
  path        text[] NOT NULL DEFAULT '{}',
  lives       smallint NOT NULL DEFAULT 5 CHECK (lives BETWEEN 0 AND 5),
  status      varchar(10) NOT NULL DEFAULT 'playing'
              CHECK (status IN ('playing','solved','eliminated','timeout')),
  score       numeric(5,2),
  elapsed_ms  int,
  PRIMARY KEY (match_id, player_id)
);

CREATE INDEX match_player_history ON match_player (player_id);

CREATE TABLE word_report (
  id          int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  player_id   uuid NOT NULL REFERENCES player,
  word        varchar(8) NOT NULL,
  status      varchar(10) NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending','accepted','rejected')),
  created_at  timestamptz NOT NULL DEFAULT now()
);
```

A regra "um só resultado diário por jogador" é verificada na aplicação, dentro de uma transação **[P]**.

## 10. API

### REST

| Método | Rota | Função |
|---|---|---|
| POST | `/v1/sessions/guest` | Criar sessão de convidado |
| GET | `/v1/daily` | Par do dia, sem solução |
| POST | `/v1/matches` | Iniciar diário ou treino |
| POST | `/v1/matches/:id/moves` | Submeter `{ word, seq }` |
| DELETE | `/v1/matches/:id/moves/last` | Desfazer |
| POST | `/v1/rooms` | Criar sala |
| POST | `/v1/word-reports` | Contestar palavra |

### WebSocket

| Direção | Evento | Dados |
|---|---|---|
| Cliente | `room:join` | `code` |
| Cliente | `room:start` | (anfitrião) |
| Cliente | `move:submit` | `word`, `seq` |
| Servidor | `room:state` | jogadores, estado |
| Servidor | `match:started` | par, `deadline` |
| Servidor | `move:result` | aceite, motivo, vidas |
| Servidor | `player:progress` | jogador, passos |
| Servidor | `match:finished` | classificação |

`seq` torna o reenvio idempotente: uma rede instável não pode custar duas vidas.

Estados da sala: `lobby → playing → finished`, ou `lobby → expired`.

Erros: `{ code, message }`, com `INVALID_WORD`, `NOT_ONE_LETTER`, `REPEATED_WORD`, `ROOM_FULL`, `ROOM_EXPIRED`, `TIME_UP`.

## 11. Segurança e privacidade

- Validar todas as entradas com Zod; limitar pedidos por IP e jogador.
- Cookies `HttpOnly`, `Secure`, `SameSite`; verificar a origem no WebSocket.
- Códigos de sala aleatórios, com limite de tentativas.
- Recolher o mínimo: alcunha e identificador. Sem localização no MVP.
- **[A]** Confirmar com um jurista as obrigações da lei angolana de proteção de dados (Lei n.º 22/11).
- Batota: um programa resolve o jogo num instante. O servidor autoritativo **não impede** isso. Sem prémios em dinheiro.

## 12. Testes

- Unitários em `game-core`: normalização, uma letra, BFS sem caminho, pontuação nos limites.
- Integração: jogada duplicada, fim do tempo, reconexão aos 29 s e 31 s.
- Carga: 500 ligações simultâneas.
- Manual: Android de gama baixa em rede móvel.

## 13. Observabilidade e entrega

- Logs JSON com `matchId`, sem dados pessoais.
- Métricas: regresso em D1 e D7, partidas concluídas, desforras, palavras rejeitadas mais frequentes.
- CI: Biome, tipos, testes e build em cada PR; migrações antes do deploy.

## 14. Riscos

| Risco | Prob. | Impacto | Mitigação |
|---|---|---|---|
| Jogo pouco viciante | Alta | Fatal | Testar em papel antes de programar |
| Âmbito excessivo | Alta | Alto | Respeitar as portas de cada fase |
| Palavras válidas rejeitadas | Alta | Alto | Registar rejeições e rever semanalmente |
| Batota | Alta | Médio | Sem prémios nem ranking cedo |
| Sem forma de cobrar na loja | Ver nota | Alto | Patrocínios faturados pela empresa |

**Nota:** o documento de design indica que, em dezembro de 2026, um programador registado em Angola não pode registar-se como comerciante no Google Play.

## 15. Pontos em aberto

1. Meta de regresso ao 7.º dia: 15% (design) ou 20% (plano por fases)?
2. Os angolanismos necessários estão no dicionário?
3. A licença do dicionário é compatível com a aplicação?
4. A regra de desfazer (RF-02) fica como proposta?
5. Quantas horas por semana há para o projeto?
