// Página de diagnóstico: abra /api/status para ver se o armazenamento (Blob) está funcionando.
// Pode apagar este arquivo depois que tudo estiver funcionando.
import { put, list, del } from "@vercel/blob";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const r = {
    variaveis: {
      BLOB_READ_WRITE_TOKEN: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      BLOB_STORE_ID: Boolean(process.env.BLOB_STORE_ID),
      VERCEL_OIDC_TOKEN: Boolean(process.env.VERCEL_OIDC_TOKEN),
    },
    node: process.version,
    ler: "não testado",
    escrever: "não testado",
  };
  try {
    const { blobs } = await list({ limit: 1 });
    r.ler = "ok (" + blobs.length + " arquivo(s) encontrado(s))";
  } catch (e) {
    r.ler = "ERRO: " + String(e && e.message ? e.message : e).slice(0, 300);
  }
  try {
    const b = await put("teste/diagnostico.txt", "ok", { access: "public", addRandomSuffix: true, contentType: "text/plain" });
    await del(b.url);
    r.escrever = "ok";
  } catch (e) {
    r.escrever = "ERRO: " + String(e && e.message ? e.message : e).slice(0, 300);
  }
  r.conclusao = r.ler.startsWith("ok") && r.escrever === "ok" ? "O Blob está funcionando." : "O Blob NÃO está funcionando: veja as mensagens acima.";
  return res.status(200).json(r);
}
