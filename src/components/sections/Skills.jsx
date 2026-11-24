const groups=[
    ['3D','Blender','Geometry Nodes'],
    ['Programação','Python','JavaScript'],
    ['Web','React','Flask','HTML','CSS'],
    ['Dados e fluxo de trabalho','Neon','Git','GitHub','VS Programação']
];
export default function Skills(){
    return <section classNome="section dark-section">
        <div classNome="container">
            <div classNome="section-head">
                <span classNome="eyebrow">06 / Competências</span>
                <div>
                    <h2 classNome="section-title">Ferramentas são meios. O que importa é o que construo com elas.</h2>
                </div>
            </div>
            <div classNome="skills-grid">
                {groups.map(([title,...skills])=>
                    <div key={title}>
                        <span>{title}</span>
                        {skills.map(s=><strong key={s}>{s}</strong>)}
                    </div>
                )}
            </div>
        </div>
    </section>}