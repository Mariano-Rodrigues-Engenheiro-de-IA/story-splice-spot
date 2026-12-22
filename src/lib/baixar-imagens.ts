/* Baixar várias imagens de uma vez (22/12/2026), do jeito que funciona em cada aparelho:
   iPhone/iPad = janela do sistema com "Salvar imagens" (vai para as Fotos); Android = uma por uma, cai na galeria;
   computador = um arquivo .zip (uma imagem só vai direto). */

export type Aparelho = 'ios' | 'android' | 'computador';
export function aparelho(): Aparelho {
  if (typeof navigator === 'undefined') return 'computador';
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return /Android/.test(ua) ? 'android' : 'computador';
}

/** Busca antes do toque: o iPhone só abre a janela de salvar se o toque tiver acabado de acontecer. */
export async function buscar(urls: string[]): Promise<File[]> {
  return Promise.all(urls.map(async u => {
    const r = await fetch(u);
    if (!r.ok) throw new Error(`${r.status} ${u}`);
    return new File([await r.blob()], u.split('/').pop() ?? 'imagem.jpg', { type: 'image/jpeg' });
  }));
}

function salvar(b: Blob, nome: string) {
  const url = URL.createObjectURL(b);
  const a = document.createElement('a');
  a.href = url; a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function entregar(arquivos: File[], nome: string): Promise<'ok' | 'cancelou'> {
  const onde = aparelho();
  if (onde === 'ios' && navigator.canShare?.({ files: arquivos })) {
    try { await navigator.share({ files: arquivos }); return 'ok'; }
    catch (e) { if ((e as Error).name === 'AbortError') return 'cancelou'; throw e; }
  }
  if (arquivos.length > 1 && onde === 'computador') { salvar(await zip(arquivos), `${nome}.zip`); return 'ok'; }
  for (const [i, f] of arquivos.entries()) {
    if (i) await new Promise(r => setTimeout(r, 500));
    salvar(f, f.name);
  }
  return 'ok';
}

const TABELA = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(d: Uint8Array) { let c = 0xffffffff; for (const b of d) c = (TABELA[(c ^ b) & 255] ?? 0) ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

/** ZIP sem compressão (o JPG já é comprimido). */
export async function zip(arquivos: File[]): Promise<Blob> {
  const partes: BlobPart[] = []; const indice: BlobPart[] = [];
  let pos = 0; let tamIndice = 0;
  for (const f of arquivos) {
    const dados = new Uint8Array(await f.arrayBuffer()); const nome = new TextEncoder().encode(f.name); const crc = crc32(dados);
    const comum = (v: DataView, o: number) => {
      v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 4, 0, true); v.setUint16(o + 6, 0, true); v.setUint16(o + 8, 0x5c21, true);
      v.setUint32(o + 10, crc, true); v.setUint32(o + 14, dados.length, true); v.setUint32(o + 18, dados.length, true); v.setUint16(o + 22, nome.length, true);
    };
    const local = new DataView(new ArrayBuffer(30)); local.setUint32(0, 0x04034b50, true); comum(local, 4);
    const central = new DataView(new ArrayBuffer(46)); central.setUint32(0, 0x02014b50, true); central.setUint16(4, 20, true); comum(central, 6); central.setUint32(42, pos, true);
    partes.push(local.buffer, nome, dados); indice.push(central.buffer, nome);
    pos += 30 + nome.length + dados.length; tamIndice += 46 + nome.length;
  }
  const fim = new DataView(new ArrayBuffer(22)); fim.setUint32(0, 0x06054b50, true);
  fim.setUint16(8, arquivos.length, true); fim.setUint16(10, arquivos.length, true); fim.setUint32(12, tamIndice, true); fim.setUint32(16, pos, true);
  return new Blob([...partes, ...indice, fim.buffer], { type: 'application/zip' });
}
