# DANFE — Conversor de NF-e (XML → PDF buscável)

Ferramenta **standalone** que converte um ou mais XMLs de NF-e (modelo 55, autorizada —
`nfeProc`) em **DANFE PDF com texto buscável/selecionável**.

Roda como um binário único: sobe um servidor **local** e abre o navegador com uma interface
simples para importar vários XMLs e escolher a pasta de destino. Não é um site publicado —
tudo roda na sua máquina.

## Como funciona

- **Runtime:** [Bun](https://bun.sh)
- **Geração do PDF:** [`nfe-danfe-pdf`](https://www.npmjs.com/package/nfe-danfe-pdf)
  (baseada em PDFKit → texto vetorial com `/ToUnicode`, portanto **buscável**, inclusive
  acentos)
- **Interface:** HTML servido em `localhost` (import múltiplo + campo de pasta de destino)
- Cada PDF é nomeado pela **chave de acesso** (44 dígitos) da nota: `<chave>.pdf`

## Uso (desenvolvimento)

```bash
bun install
bun run dev        # sobe o servidor e abre o navegador
```

Variáveis opcionais: `PORT` (porta inicial, padrão 3000) e `NO_OPEN=1` (não abrir o
navegador — útil em servidor headless).

## Gerar o binário standalone

```bash
bun run build      # gera ./danfe (Linux/macOS) — ~95 MB, sem dependências externas
./danfe
```

Para outros sistemas, use os alvos do Bun, por exemplo:

```bash
bun build ./src/index.ts --compile --target=bun-windows-x64 --outfile danfe.exe
bun build ./src/index.ts --compile --target=bun-darwin-arm64 --outfile danfe
```

## Estrutura

- `src/index.ts` — entrypoint: sobe o servidor e abre o navegador
- `src/server.ts` — `Bun.serve` (UI + rota `POST /convert`)
- `src/danfe.ts` — gera o DANFE de cada XML e grava na pasta de destino
- `src/ui.html` — interface (import múltiplo, pasta de destino, status por arquivo)
- `samples/exemplo.xml` — NF-e de amostra para testes

## Observações

- O XML de entrada deve ser a NF-e **autorizada** (envelope `nfeProc`, com `protNFe`) —
  é o XML que a SEFAZ retorna. Apenas modelo **55**.
- A pasta de destino é um caminho no sistema de arquivos local (padrão: `~/danfe-out`).
