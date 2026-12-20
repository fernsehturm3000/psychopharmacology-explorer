'use strict';
const byId=id=>document.getElementById(id);
let en=typeof navigator!=="undefined" && typeof document!=="undefined" && !navigator.language.startsWith("de"), endpoint=0;
const t=(de,english)=>en?english:de;
const num=(v,digits)=>v.toLocaleString(t('de-DE','en-US'),{minimumFractionDigits:digits,maximumFractionDigits:digits??2});
const names=()=>({ssri:t('SSRI · gepoolt','SSRIs · pooled'),ven:t('Venlafaxin','Venlafaxine'),mirt:t('Mirtazapin','Mirtazapine')});
const outcomes=()=>[t('Ansprechen','Response'),t('Abbruch wegen Nebenwirkungen','Dropout due to adverse effects'),t('Alle Abbrüche','All-cause dropout')];
const selected={ssri:0,ven:0,mirt:0};
function points(key,e){
  if(!Object.hasOwn(tables,key)||!Number.isInteger(e)||e<0||e>2)throw RangeError('Selection');
  return tables[key].map(row=>{
    const [rr,low,high]=row.slice(1+3*e,4+3*e);
    if(![row[0],rr,low,high].every(Number.isFinite)||!(row[0]>0&&low>0&&low<=rr&&rr<=high))throw RangeError('Interval');
    return {dose:row[0],rr,low,high};
  });
}
function put(parent,tag,text=''){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
}
function draw(){
  byId('charts').replaceChildren();
  byId('interpret').textContent=outcomes()[endpoint]+' · '+(endpoint===0?
    t('RR über 1 bedeutet häufigeres Ansprechen als unter Placebo.','RR above 1 means more responses than with placebo.'):
    t('RR über 1 bedeutet mehr Abbrüche als unter Placebo.','RR above 1 means more dropouts than with placebo.'));
  const [min,max]=[[.5,2.5],[0,7],[0,6]][endpoint];
  const y=v=>154-136*(v-min)/(max-min);
  for(const [key,name] of Object.entries(names())){
    const rows=points(key,endpoint);
    const unit=key==='ssri'?t('mg Fluoxetin-Äquivalente/Tag','mg fluoxetine equivalents/day'):t('mg/Tag','mg/day');
    const card=put(byId('charts'),'article');
    put(card,'h2',name);put(card,'small',unit);
    const figure=put(card,'div');
    const range=put(card,'input');
    range.type='range';range.min=0;range.max=rows.length-1;range.step=1;range.value=selected[key];
    range.setAttribute('aria-label',name+' · '+unit);
    const out=put(card,'output');out.setAttribute('aria-live','polite');
    const table=put(card,'table');
    table.setAttribute('aria-label',name+' · '+outcomes()[endpoint]+' · '+unit);
    const head=put(put(table,'thead'),'tr');
    const ci=t('95%-KI','95% CI');
    for(const h of [t('Dosis','Dose'),'RR',ci])put(head,'th',h).scope='col';
    const body=put(table,'tbody');
    const interval=p=>num(p.low,2)+'–'+num(p.high,2);
    const trs=rows.map(p=>{
      const tr=put(body,'tr');put(tr,'th',num(p.dose)).scope='row';
      put(tr,'td',num(p.rr,2));put(tr,'td',interval(p));return tr;
    });
    function update(){
      const i=Number(range.value),p=rows[i];selected[key]=i;
      trs.forEach((tr,j)=>tr.setAttribute('aria-current',String(i===j)));
      range.setAttribute('aria-valuetext',num(p.dose)+' '+unit);
      out.textContent=num(p.dose)+' '+unit+' · RR '+num(p.rr,2)+' · '+ci+' '+interval(p);
      const x=r=>40+239*(r.dose-rows[0].dose)/(rows.at(-1).dose-rows[0].dose);
      figure.innerHTML=`<svg viewBox="0 0 302 184" role="img" aria-label="${name} · ${outcomes()[endpoint]} · RR · ${ci}">
      <path d="M37 12V154H289" stroke="currentColor" fill="none"/>
      <path d="M37 ${y(1)}H289" stroke="currentColor" stroke-dasharray="4 4"/>
      ${[min,1,max].map(v=>`<text x="30" text-anchor="end" y="${y(v)+4}">${num(v)}</text>`).join('')}
      <polyline points="${rows.map(r=>x(r)+','+y(r.rr)).join(' ')}"/>
      ${rows.map((r,j)=>`<g transform="translate(${x(r)},0)"><title>${num(r.dose)} ${unit} · RR ${num(r.rr,2)} · ${ci} ${interval(r)}</title>
      <path class="bars" d="M0 ${y(r.low)}V${y(r.high)} M-4 ${y(r.low)}h8 M-4 ${y(r.high)}h8"/>
      <circle cy="${y(r.rr)}" r="${i===j?6:3}" class="${i===j?'selected':''}"/>
      <text y="175" text-anchor="${j?'middle':'end'}">${num(r.dose)}</text></g>`).join('')}</svg>`;
    }
    range.oninput=update;update();
  }
}
function language(){
  document.documentElement.lang=t('de','en');
  byId('lang').lang=t('en','de');
  const copy={
    lang:t('English','Deutsch'),theme:t('Dunkel','Dark'),print:t('Drucken','Print'),
    tag:t('Furukawa et al. 2019 · Akutstudien','Furukawa et al. 2019 · Acute trials'),
    headline:t('Dosis und Wirkung bei Antidepressiva','Antidepressant dose and response'),
    aim:t('Erwachsene mit Major Depression · Forschung und Lehre. Keine klinische Validierung, individuelle Vorhersage oder Dosisempfehlung.','Adults with major depression · Research and education. No clinical validation, individual prediction or dosing advice.'),
    legend:t('Klinischer Endpunkt','Clinical outcome'),
    note:t('Relatives Risiko gegenüber Placebo. Balken zeigen punktweise 95%-Konfidenzintervalle. Die Linien verbinden Schätzwerte ohne Berechnung von Zwischenwerten. Jede Dosisachse ist eigenständig.','Risk ratios versus placebo. Bars show pointwise 95% confidence intervals. Lines connect estimates without inferring intermediate values. Dose axes are independent.'),
    methods:t('Methode und Grenzen','Methods and limitations'),
    limits:t('Ansprechen bezeichnet mindestens 50 % Symptomrückgang. Studienabbrüche erfassen nicht alle Nebenwirkungen. Der SSRI-Pool fasst Citalopram, Escitalopram, Fluoxetin, Paroxetin und Sertralin zusammen. Er liefert keine Einzelschätzungen. Keine direkten Präparatevergleiche. Studienwerte können über zugelassenen Dosen liegen.','Response means at least 50% symptom reduction. Dropout does not capture all adverse effects. The SSRI pool combines citalopram, escitalopram, fluoxetine, paroxetine and sertraline. No individual SSRI estimates or head-to-head comparisons. Study doses may exceed approved doses.'),
    conflict:t('Venlafaxin, 300 mg/Tag, Ansprechen. Die obere Intervallgrenze beträgt 1,95 in Tabelle 2 und 1,92 im Rechenprotokoll. Die Grafik folgt Tabelle 2. Die Ursache ist offen.','Venlafaxine, 300 mg/day, response. The upper limit is 1.95 in Table 2 and 1.92 in the analysis log. We use Table 2. The reason remains unresolved.'),
    credit:t('Quelle und Bearbeitung · Aus Tabelle 2 wurden Dosisstufen, RR und Intervallgrenzen ausgewählt, neu angeordnet, zweisprachig beschriftet und als eigene Grafiken dargestellt.','Source and adaptation · Dose levels, risk ratios and interval limits from Table 2 were selected, rearranged, labelled in two languages and plotted in original charts.')
  };
  for(const [id,text] of Object.entries(copy))byId(id).textContent=text;
  byId('options').replaceChildren();
  outcomes().forEach((text,i)=>{
    const label=put(byId('options'),'label'),button=put(label,'input');
    button.type='radio';button.name='endpoint';button.checked=i===endpoint;
    button.onchange=()=>{endpoint=i;draw()};put(label,'span',' '+text);
  });
  draw();
}
if(typeof module!=='undefined') module.exports={points};
if(typeof document!=='undefined'){
  byId('lang').onclick=()=>{en=!en;language()};
  byId('theme').onclick=()=>byId('theme').setAttribute('aria-pressed',String(document.body.classList.toggle('dark')));
  byId('print').onclick=()=>window.print();
  language();
}
if(typeof window!=='undefined'){
  const methods=document.querySelector('details');
  let wasOpen=true;
  window.addEventListener('beforeprint',()=>{wasOpen=methods.open;methods.open=true});
  window.addEventListener('afterprint',()=>{methods.open=wasOpen});
}
