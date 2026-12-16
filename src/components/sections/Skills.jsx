const capabilities = [
  { mark:"◯", title:"3D & visual creation", copy:"Exploring composition, form, scale and light to give digital ideas a visual presence." },
  { mark:"△", title:"Technical Art", copy:"Investigating the space between visual intent and technical thinking through focused studies." },
  { mark:"□", title:"Software development", copy:"Shaping interfaces and prototypes that make digital structures clearer and more tangible." },
];
export default function Skills() {
  return <section className="section capabilities-section"><div className="container">
    <div className="capabilities-intro"><p className="eyebrow">Capabilities</p><h2 className="section-title">Where image-making meets engineering.</h2><p className="section-copy">A multidisciplinary practice shaped by the connections between these areas, not by claims of finished systems or inflated outcomes.</p></div>
    <div className="capability-columns">{capabilities.map(item=><article className="capability-item" key={item.title}><span className="capability-mark" aria-hidden="true">{item.mark}</span><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
  </div></section>;
}