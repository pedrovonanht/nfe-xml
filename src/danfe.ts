import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { gerarPDF } from "nfe-danfe-pdf";

export type ResultadoConversao = {
  arquivo: string;
  ok: boolean;
  pdf?: string;
  erro?: string;
};

/**
 * Extrai a chave de acesso (44 digitos) do atributo Id="NFe..." do infNFe.
 * Serve para nomear o PDF de saida. Cai para nNF/timestamp se nao achar.
 */
function nomeArquivoSaida(xml: string, nomeOriginal: string): string {
  const chave = xml.match(/Id="NFe(\d{44})"/i)?.[1];
  if (chave) return `${chave}.pdf`;

  const nNF = xml.match(/<nNF>(\d+)<\/nNF>/i)?.[1];
  if (nNF) return `nfe-${nNF}.pdf`;

  const base = nomeOriginal.replace(/\.xml$/i, "");
  return `${base || "danfe"}.pdf`;
}

/**
 * Gera o DANFE de um XML de NF-e (nfeProc, modelo 55) e grava na pastaDestino.
 * O texto do PDF e vetorial (PDFKit) => buscavel/selecionavel.
 */
export async function converterXml(
  xml: string,
  nomeOriginal: string,
  pastaDestino: string,
): Promise<ResultadoConversao> {
  try {
    await mkdir(pastaDestino, { recursive: true });

    const doc = await gerarPDF(xml);
    const nomeSaida = nomeArquivoSaida(xml, nomeOriginal);
    const caminho = join(pastaDestino, nomeSaida);

    await new Promise<void>((resolve, reject) => {
      const ws = createWriteStream(caminho);
      ws.on("finish", () => resolve());
      ws.on("error", reject);
      doc.on("error", reject);
      doc.pipe(ws);
    });

    return { arquivo: nomeOriginal, ok: true, pdf: caminho };
  } catch (err) {
    return {
      arquivo: nomeOriginal,
      ok: false,
      erro: err instanceof Error ? err.message : String(err),
    };
  }
}
