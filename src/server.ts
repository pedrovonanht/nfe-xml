import { resolve } from "node:path";
import { homedir } from "node:os";
import indexHtml from "./ui.html" with { type: "text" };
import { converterXml, type ResultadoConversao } from "./danfe";

export const PASTA_PADRAO = resolve(homedir(), "danfe-out");

export function iniciarServidor(porta = 3000) {
  return Bun.serve({
    port: porta,
    async fetch(req) {
      const url = new URL(req.url);

      if (req.method === "GET" && url.pathname === "/") {
        return new Response(indexHtml, {
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }

      if (req.method === "GET" && url.pathname === "/pasta-padrao") {
        return Response.json({ pasta: PASTA_PADRAO });
      }

      if (req.method === "POST" && url.pathname === "/convert") {
        const form = await req.formData();
        const pastaDestino = resolve(
          (form.get("outputDir")?.toString() || "").trim() || PASTA_PADRAO,
        );

        const arquivos = form.getAll("xmls").filter((f): f is File => f instanceof File);
        if (arquivos.length === 0) {
          return Response.json({ erro: "Nenhum XML enviado." }, { status: 400 });
        }

        const resultados: ResultadoConversao[] = [];
        for (const file of arquivos) {
          const xml = await file.text();
          resultados.push(await converterXml(xml, file.name, pastaDestino));
        }

        return Response.json({ pasta: pastaDestino, resultados });
      }

      return new Response("Not found", { status: 404 });
    },
  });
}
