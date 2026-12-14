import { useMemo, useState } from "react";

const examples = {
  projetos: {
    label: "01 / Catálogo",
    file: "project-filter.html",
    description: "Filtre cartões demonstrativos por área e observe como a interface responde sem consultar um backend.",
    code: `<main class="demo">
  <header><span>LV / PROJETOS SELECIONADOS</span><h1>Projetos<span>.</span></h1>
    <p>Filtre uma pequena amostra do portfólio.</p></header>
  <nav aria-label="Filtrar projetos">
    <button class="active" data-filter="all">Todos</button>
    <button data-filter="3d">3D</button>
    <button data-filter="code">Código</button>
  </nav>
  <section class="projects" aria-live="polite">
    <article data-type="3d"><small>3D / BLENDER</small><h2>ATEM Mini Pro</h2><p>Visualização de produto e estudo de materiais.</p></article>
    <article data-type="3d"><small>3D / BLENDER</small><h2>Console Playdate</h2><p>Modelagem de produto, iluminação e animação.</p></article>
    <article data-type="code"><small>WEB / UI</small><h2>Estudo de interação web</h2><p>Estrutura de interface e interações front-end.</p></article>
    <article data-type="code"><small>PROGRAMAÇÃO / LÓGICA</small><h2>Exercícios de console</h2><p>Entrada de dados, cálculos e tomada de decisão.</p></article>
  </section>
  <p class="count" role="status">Exibindo 4 projetos</p>
</main>
<style>
  *{box-sizing:border-box}body{margin:0;padding:clamp(20px,5vw,42px);background:#17191C;color:#F0F2F4;font:14px/1.6 system-ui}
  header>span,small,.count{font:10px ui-monospace,monospace;letter-spacing:.12em;color:#C5CCD3}
  h1{font-size:clamp(36px,7vw,64px);line-height:1;margin:18px 0 8px;letter-spacing:-.06em}h1 span{color:#C5CCD3}
  header p{color:#B3BAC2;margin:0 0 24px}
  nav{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
  button{border:1px solid #3A4047;background:transparent;color:#F0F2F4;padding:9px 14px;cursor:pointer}
  button.active,button:hover{background:#C5CCD3;border-color:#C5CCD3;color:#17191C}
  .projects{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  article{padding:18px;border:1px solid #3A4047;background:#25292E;min-width:0}
  article h2{font-size:18px;margin:12px 0 4px}article p{color:#B3BAC2;margin:0}
  .count{margin-top:18px;color:#B3BAC2}
  @media(max-width:520px){.projects{grid-template-columns:1fr}}
</style>
<script>
  const buttons=[...document.querySelectorAll('button[data-filter]')];
  const cards=[...document.querySelectorAll('article[data-type]')];
  const count=document.querySelector('.count');
  buttons.forEach(button=>button.addEventListener('click',()=>{
    const filter=button.dataset.filter;
    buttons.forEach(item=>item.classList.toggle('active',item===button));
    let visible=0;
    cards.forEach(card=>{const show=filter==='all'||card.dataset.type===filter;card.hidden=!show;if(show)visible++});
    count.textContent='Exibindo '+visible+' projetos';
  }));
</script>`,
  },
  product: {
    label: "02 / Produto",
    file: "product-configurator.html",
    description: "Ajuste a quantidade e acompanhe um total ilustrativo atualizado em tempo real.",
    code: `<main class="product">
  <span class="eyebrow">ESTUDO DE INTERAÇÃO / 002</span>
  <p class="category">VISUALIZAÇÃO DE PRODUTO</p>
  <h1>Forma e<br><em>função.</em></h1>
  <p class="copy">Um cartão de produto compacto com seletor de quantidade funcional e total atualizado em tempo real.</p>
  <div class="order">
    <label for="quantity">Quantidade</label>
    <div class="stepper"><button id="minus" aria-label="Diminuir quantidade">−</button><output id="quantity">1</output><button id="plus" aria-label="Aumentar quantidade">+</button></div>
    <div class="total"><span>Total estimado</span><strong id="total">R$ 249,00</strong></div>
  </div>
</main>
<style>
  *{box-sizing:border-box}body{margin:0;padding:clamp(24px,6vw,52px);background:#F0EFEC;color:#24272B;font:15px/1.55 system-ui}
  .product{max-width:540px;margin:auto}.eyebrow,.category{font:10px ui-monospace,monospace;letter-spacing:.13em}
  .eyebrow{color:#58616B}.category{margin-top:48px;color:#626A72}
  h1{font-size:clamp(42px,8vw,76px);line-height:.95;letter-spacing:-.07em;margin:14px 0}
  em{color:#58616B;font-style:normal}.copy{max-width:390px;color:#555D65}
  .order{margin-top:38px;padding:22px;border:1px solid #D2D0CA;background:#FAF9F6}
  label,.total span{font:11px ui-monospace,monospace;color:#555D65}
  .stepper{display:flex;align-items:center;gap:18px;margin:12px 0 24px}
  button{width:42px;height:42px;border:1px solid #B8B6B0;background:transparent;font-size:20px;cursor:pointer}
  button:hover{background:#58616B;color:#FFFFFF;border-color:#58616B}
  output{font-size:20px;font-variant-numeric:tabular-nums}
  .total{display:flex;justify-content:space-between;align-items:center;padding-top:18px;border-top:1px solid #E3E1DC}
  .total strong{font-size:20px}
</style>
<script>
  let quantity=1;const output=document.querySelector('#quantity');const total=document.querySelector('#total');
  function update(){output.textContent=quantity;total.textContent=(quantity*249).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
  document.querySelector('#minus').addEventListener('click',()=>{quantity=Math.max(1,quantity-1);update()});
  document.querySelector('#plus').addEventListener('click',()=>{quantity=Math.min(12,quantity+1);update()});
</script>`,
  },
  interaction: {
    label: "03 / Interação",
    file: "motion-study.html",
    description: "Alterne a atmosfera visual e teste uma interação animada que respeita a preferência por movimento reduzido.",
    code: `<main class="stage">
  <span class="eyebrow">ESTUDO DE INTERAÇÃO / 003</span>
  <div class="orb" aria-hidden="true"></div>
  <h1>Pequenos detalhes.<br><em>Respostas claras.</em></h1>
  <p>Alterne o tema da cena ou mova o ponteiro sobre o objeto.</p>
  <button id="toggle" aria-pressed="false">Mudar atmosfera</button>
</main>
<style>
  *{box-sizing:border-box}body{margin:0;min-height:100vh;padding:clamp(24px,6vw,48px);background:#17191C;color:#F0F2F4;font:14px/1.6 system-ui;transition:background .35s,color .35s}
  .stage{max-width:600px;margin:auto}.eyebrow{font:10px ui-monospace,monospace;letter-spacing:.12em;color:#C5CCD3}
  .orb{width:clamp(110px,22vw,180px);aspect-ratio:1;margin:34px auto;border-radius:50%;background:radial-gradient(circle at 32% 28%,#17191C 0 2%,#E3E6E8 8%,#B7BEC5 35%,#737D87 72%,#25292E 100%);box-shadow:0 0 70px #B7BEC540;transition:transform .5s}
  .orb:hover{transform:rotate(18deg) scale(1.08)}
  h1{font-size:clamp(38px,7vw,64px);line-height:1;letter-spacing:-.06em}em{color:#C5CCD3;font-style:normal}
  p{color:#B3BAC2}button{margin-top:18px;padding:12px 16px;border:1px solid #C5CCD3;background:transparent;color:inherit;cursor:pointer}
  body.light{background:#F0EFEC;color:#24272B}body.light p{color:#555D65}body.light .orb{box-shadow:0 0 70px #B7BEC560}
  @media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important}}
</style>
<script>
  const button=document.querySelector('#toggle');
  button.addEventListener('click',()=>{const enabled=document.body.classList.toggle('light');button.setAttribute('aria-pressed',String(enabled));button.textContent=enabled?'Voltar ao tema escuro':'Mudar atmosfera'});
</script>`,
  },
};

const initialExample = "projetos";

export default function CodePlayground() {
  const [selected, setSelected] = useState(initialExample);
  const [source, setSource] = useState(examples[initialExample].code);
  const [preview, setPreview] = useState(examples[initialExample].code);
  const [revision, setRevision] = useState(0);
  const [hasUnappliedChanges, setHasUnappliedChanges] = useState(false);
  const documentSource = useMemo(
    () => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'"></head><body>${preview}</body></html>`,
    [preview]
  );

  function chooseExample(next) {
    setSelected(next);
    setSource(examples[next].code);
    setPreview(examples[next].code);
    setHasUnappliedChanges(false);
    setRevision((value) => value + 1);
  }

  function runPreview() {
    setPreview(source);
    setHasUnappliedChanges(false);
    setRevision((value) => value + 1);
  }

  function updateSource(value) {
    setSource(value);
    setHasUnappliedChanges(true);
  }

  return (
    <section className="playground" aria-labelledby="playground-title">
      <header className="playground__hero">
        <div className="playground__hero-copy">
          <span className="eyebrow">LABORATÓRIO INTERATIVO / 01</span>
          <p className="playground__kicker">CÓDIGO AO VIVO <span> / </span> AMBIENTE DE TESTE</p>
          <h2 id="playground-title">Do primeiro ajuste ao resultado em tela.</h2>
          <p className="playground__lead">
            Um espaço seguro para experimentar interfaces. Escolha um exemplo, explore o código
            e execute alterações sem afetar o restante do portfólio.
          </p>
        </div>
        <div className="playground__hero-meta" aria-label="Características do ambiente">
          <div><strong>03</strong><span>experimentos</span></div>
          <div><strong>HTML</strong><span>CSS + JavaScript</span></div>
          <div><strong>01</strong><span>quadro isolado</span></div>
        </div>
      </header>

      <div className="playground__toolbar">
        <div className="playground__presets" role="group" aria-label="Escolher um exemplo de código">
          {Object.entries(examples).map(([key, example]) => (
            <button key={key} type="button" className={selected === key ? "is-active" : ""} aria-pressed={selected === key} onClick={() => chooseExample(key)}>
              <span>{example.label}</span>
            </button>
          ))}
        </div>
        <div className="playground__actions">
          <button className="button" type="button" onClick={() => chooseExample(selected)}>Restaurar</button>
          <button className="button button--solid" type="button" onClick={runPreview}>Executar alterações ↗</button>
        </div>
      </div>

      <div className="playground__description">
        <div><span className="eyebrow">EXPERIMENTO SELECIONADO</span><strong>{examples[selected].label}</strong></div>
        <p>{examples[selected].description}</p>
      </div>

      <div className="playground__workspace">
        <label className="playground__editor">
          <span className="playground__panel-heading"><span><i aria-hidden="true" /> EDITOR / {examples[selected].file}</span><small>{source.split("\n").length} linhas</small></span>
          <textarea spellCheck="false" value={source} onChange={(event) => updateSource(event.target.value)} aria-label="Código editável em HTML, CSS e JavaScript" />
        </label>
        <div className="playground__output">
          <div className="playground__bar"><span><i aria-hidden="true" /> PRÉVIA EXECUTÁVEL</span><span>IFRAME SANDBOX</span></div>
          <iframe key={revision} title="Prévia isolada do código" sandbox="allow-scripts" referrerPolicy="no-referrer" loading="lazy" srcDoc={documentSource} />
        </div>
      </div>
      <div className="playground__footer">
        <p className={hasUnappliedChanges ? "is-pending" : ""} role="status">
          <span aria-hidden="true">{hasUnappliedChanges ? "●" : "✓"}</span>
          {hasUnappliedChanges ? "Há alterações no editor que ainda não foram executadas." : "Prévia atualizada. As alterações só aparecem após executar."}
        </p>
        <small>Execução local e isolada · Sem acesso à rede ou aos dados do portfólio</small>
      </div>
      <p className="playground__note">Não cole senhas, tokens, chaves privadas ou código confidencial neste ambiente. A prévia é isolada por iframe com sandbox e política de segurança de conteúdo.</p>
    </section>
  );
}
