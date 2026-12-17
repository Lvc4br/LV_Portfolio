const capabilities = [
  { mark:"◯", title:"3D & criação visual", copy:"Exploração de composição, forma, escala e luz para dar presença visual às ideias digitais." },
  { mark:"△", title:"Technical Art", copy:"Investigação do espaço entre intenção visual e pensamento técnico por meio de estudos direcionados." },
  { mark:"□", title:"Software development", copy:"Criação de interfaces e protótipos que tornam estruturas digitais mais claras e concretas." },
];
export default function Skills() {
  return <section className="section capabilities-section"><div className="container">
    <div className="capabilities-intro"><p className="eyebrow">Competências</p><h2 className="section-title">Onde a criação visual encontra a engenharia.</h2><p className="section-copy">Uma prática multidisciplinar construída pelas conexões entre essas áreas, sem apresentar sistemas inacabados como produtos concluídos ou exagerar resultados.</p></div>
    <div className="capability-columns">{capabilities.map(item=><article className="capability-item" key={item.title}><span className="capability-mark" aria-hidden="true">{item.mark}</span><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
  </div></section>;
}