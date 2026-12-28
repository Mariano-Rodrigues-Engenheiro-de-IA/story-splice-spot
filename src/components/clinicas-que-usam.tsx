/* /dentista, 28/12/2026, pedido dele: "clínicas que já usaram, que já destravaram conteúdo", passando em loop
   em cima dos depoimentos (os antigos são de outras áreas). São os dentistas para quem a Insta Odonto já fez
   vídeos; ele tem a autorização deles para usar como depoimento. Foto/logo: a que eles mandaram para os vídeos
   ou a do perfil do Instagram (public/img/clinicas/). Cliente novo autorizado: é só acrescentar aqui. */
import { Instagram } from 'lucide-react';

type Clinica = { nome: string; linha: string; perfil: string; foto: string };

const CLINICAS: Clinica[] = [
  { nome: 'Raphá Odontologia', linha: 'Barueri · SP', perfil: 'raphaodontologia', foto: 'rapha-odontologia' },
  { nome: 'Dr. Mateus Brandão', linha: 'Teresina · PI', perfil: 'paidalente', foto: 'mateus-brandao' },
  { nome: 'RS Odontologia', linha: 'Campo Grande · MS', perfil: 'rosasantosodonto', foto: 'rs-odontologia' },
  { nome: 'Dr. Denyson Marquezini', linha: 'Paraná', perfil: 'drdenyson_bucomaxilofacial', foto: 'denyson' },
  { nome: 'Dr. Ramon Moraes', linha: 'Campo Mourão · PR', perfil: 'ramon_mmoraes', foto: 'ramon-moraes' },
];

function Cartao({ c, copia }: { c: Clinica; copia: boolean }) {
  return <li className="dx-clin-card" aria-hidden={copia || undefined}>
    <span className="dx-clin-foto"><img src={`/img/clinicas/${c.foto}.webp`} alt="" width={160} height={160} loading="lazy" decoding="async" /></span>
    <span className="dx-clin-txt">
      <strong>{c.nome}</strong>
      <small>{c.linha}</small>
      <span className="dx-clin-perfil"><Instagram aria-hidden="true" />@{c.perfil}</span>
    </span>
  </li>;
}

export function ClinicasQueUsam() {
  // uma "volta" tem a lista duas vezes (larga o bastante para qualquer tela); a esteira repete a volta e anda -50 %
  const volta = [...CLINICAS, ...CLINICAS];
  return <section className="section dx-clin" aria-labelledby="dx-clin-titulo">
    <div className="container section-heading reveal">
      <span className="dx-bib-tag">Quem já usa</span>
      <h2 id="dx-clin-titulo">Clínicas que <em>já destravaram.</em></h2>
      <p>Dentistas de vários estados que já postam no Instagram vídeos feitos com a Insta Odonto.</p>
    </div>
    <div className="dx-clin-faixa">
      <ul className="dx-clin-esteira" style={{ animationDuration: `${CLINICAS.length * 7}s` }}>
        {[...volta, ...volta].map((c, k) => <Cartao key={`${c.perfil}-${k}`} c={c} copia={k >= CLINICAS.length} />)}
      </ul>
    </div>
  </section>;
}
