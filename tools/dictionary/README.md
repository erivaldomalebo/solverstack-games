# Dicionário e geração de pares

Ferramentas usadas para construir `apps/web/src/data/dictionary.json` e `apps/web/src/data/puzzles.json`.

## Fonte

- **Palavras**: Hunspell `pt_PT` (Natura, Universidade do Minho), publicado em [LibreOffice/dictionaries](https://github.com/LibreOffice/dictionaries/tree/master/pt_PT). Licença tripla GPL-2.0 / LGPL-2.1 / MPL-1.1 — ver `LICENSES.txt` e `README_pt_PT.txt`.
- **Frequência (palavras comuns)**: [FrequencyWords](https://github.com/hermitdave/FrequencyWords) `pt_50k.txt` (OpenSubtitles, CC BY-SA 4.0).

Os ficheiros originais não são versionados. Descarregue-os para uma pasta temporária:

```bash
mkdir -p /tmp/from-to-dict && cd /tmp/from-to-dict
curl -LO https://raw.githubusercontent.com/LibreOffice/dictionaries/master/pt_PT/pt_PT.dic
curl -LO https://raw.githubusercontent.com/LibreOffice/dictionaries/master/pt_PT/pt_PT.aff
curl -L -o pt_50k.txt https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/pt/pt_50k.txt
```

## Gerar os dados (na raiz do repositório)

```bash
bun run data:import -- --dic /tmp/from-to-dict/pt_PT.dic --aff /tmp/from-to-dict/pt_PT.aff
bun run data:puzzles -- --frequency /tmp/from-to-dict/pt_50k.txt
```

O importador expande raízes e afixos com `hunspell-reader`, exclui formas com maiúsculas (nomes próprios e siglas), ignora acentos e guarda apenas palavras de 4 e 5 letras. O gerador de pares verifica, para cada par curado em `src/curated-pairs.ts`:

1. as duas palavras existem no dicionário completo;
2. o caminho mais curto tem entre 3 e 7 passos;
3. existe um caminho só com palavras comuns (frequência ≥ 100 no `pt_50k`);
4. o par não está repetido (nem invertido).

O nível de dificuldade sai do número de passos: 3–4 `facil`, 5 `medio`, 6–7 `dificil`.

## Notas

- O dicionário tem ~8 800 palavras de 4 e 5 letras; o `pt_PT` do Hunspell tem poucas palavras de 4 letras (≈2 000), por isso os pares de 5 letras são mais abundantes.
- A licença do dicionário tem de ser confirmada antes de publicar o produto (ponto em aberto na especificação).
