import { iniciarServidor, PASTA_PADRAO } from "./server";

const PORTA_INICIAL = Number(process.env.PORT) || 3000;

/** Sobe o servidor tentando portas sequenciais caso a inicial esteja ocupada. */
function subir(porta: number, tentativas = 10): ReturnType<typeof iniciarServidor> {
  try {
    return iniciarServidor(porta);
  } catch (err) {
    if (tentativas > 0 && String(err).includes("EADDRINUSE")) {
      return subir(porta + 1, tentativas - 1);
    }
    throw err;
  }
}

/** Abre a URL no navegador padrao do SO. */
function abrirNavegador(url: string) {
  const cmd =
    process.platform === "darwin"
      ? ["open", url]
      : process.platform === "win32"
        ? ["cmd", "/c", "start", "", url]
        : ["xdg-open", url];
  try {
    Bun.spawn(cmd, { stdout: "ignore", stderr: "ignore" });
  } catch {
    // sem navegador (ex.: servidor headless): apenas informa a URL
  }
}

const server = subir(PORTA_INICIAL);
const url = `http://localhost:${server.port}`;

console.log(`\n  DANFE  —  conversor de NF-e (modelo 55) em PDF buscavel`);
console.log(`  Servidor local:  ${url}`);
console.log(`  Pasta padrao de saida:  ${PASTA_PADRAO}`);
console.log(`  (Ctrl+C para encerrar)\n`);

if (!process.env.NO_OPEN) abrirNavegador(url);
