{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const pct=v=>(v*100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%';
const PC=0.0925,RED=0.6,FAIXA=0.005;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* tema */
function tema(m){if(m==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme',m);for(const b of document.querySelectorAll('.tema button'))b.setAttribute('aria-pressed',b.dataset.t===m);store.set('tema',m)}
document.querySelector('.tema').addEventListener('click',e=>{const b=e.target.closest('button');if(b)tema(b.dataset.t)});
tema(store.get('tema','light'));

/* abas */
const tabs={'t-consulta':'consulta','t-calc':'calc','t-rel':'rel','t-ajuda':'ajuda'};
function show(t){for(const b in tabs){$(b).setAttribute('aria-selected',b===t);$(tabs[b]).classList.toggle('on',b===t)}store.set('tab',t)}
for(const b in tabs)$(b).addEventListener('click',()=>show(b));

/* consulta */
const pisCls={'Tributado':'trib','Alíquota zero':'zero','Monofásico':'mono','Monofásico s/ crédito':'mono'};
const pisTxt={'Tributado':'TEM PIS/COFINS 9,25%','Alíquota zero':'SEM PIS/COFINS (ALÍQ. ZERO)','Monofásico':'MONOFÁSICO (PAGO NA INDÚSTRIA)','Monofásico s/ crédito':'MONOFÁSICO, SEM CRÉDITO PRESUMIDO'};
const cbsNome={zero:'zero',red:'reduzida 60%',full:'cheia'};
const cen=x=>x.h+' → CBS '+cbsNome[x.c];
const filtros=[['todos','Todos'],['I','Anexo I · Zero'],['VII','Anexo VII · 60%'],['VIII','Anexo VIII · 60%'],['Geral','Regra geral · cheia'],['IS','⚠️ Com Imposto Seletivo'],['Tributado','Tem PIS/COFINS hoje'],['Alíquota zero','Sem PIS/COFINS hoje'],['Monofásico','Monofásico']];
let filtro='todos';
$('chips').innerHTML=filtros.map(([k,t])=>`<button data-k="${esc(k)}" class="${k==='todos'?'on':''}">${esc(t)}</button>`).join('');
$('chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;filtro=b.dataset.k;for(const c of $('chips').children)c.classList.toggle('on',c===b);lista()});
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function lista(){
const q=norm($('q').value.trim()),qd=q.replace(/\D/g,'');
const r=ITENS.map((x,i)=>({...x,idx:i})).filter(x=>(filtro==='todos'||x.a===filtro||(filtro==='IS'&&x.s)||x.h===filtro||(filtro==='Monofásico'&&x.h.startsWith('Monofásico')))&&(!q||norm(x.p).includes(q)||(qd&&x.n.replace(/\D/g,'').includes(qd))));
$('count').textContent=r.length+' de '+ITENS.length+' produtos';
$('lista').innerHTML=r.length?r.map(x=>`<div class="ncm ${x.c}">
<div class="top"><span class="ax">${x.s?'IMPOSTO SELETIVO':x.a==='Geral'?'FORA DOS ANEXOS':'ANEXO '+esc(x.a)+' · ITEM '+esc(x.i)}</span><div class="cod">NCM ${esc(x.n)}</div>
<div class="nome">${esc(x.p)}</div><div class="ncms">${esc(x.o)}</div>
${x.s?`<div class="row"><em>Imposto Seletivo (02/02/27)</em><span class="isb">IS ${esc(x.s)}</span></div>`:''}<div class="row"><em>Após 2027</em><span class="cbs-${x.c}">${{zero:'CBS ZERO',red:'CBS 4,16% (−60%)',full:'CBS 10,4% (CHEIA)'}[x.c]}</span></div></div>
<div class="hoje ${pisCls[x.h]}"><span>HOJE: ${esc(pisTxt[x.h])}</span></div>
<button class="go" data-i="${x.idx}">👉 CLIQUE P/ CALCULAR</button></div>`).join(''):'<p class="empty">Nenhum resultado encontrado.</p>';
}
$('q').addEventListener('input',lista);
$('lista').addEventListener('click',e=>{const b=e.target.closest('.go');if(!b)return;escolher(+b.dataset.i);show('t-calc');window.scrollTo({top:0})});

/* calculadora */
const rot=x=>(x.s?'Imposto Seletivo':x.a==='Geral'?'Regra geral':'Anexo '+x.a+' · item '+x.i)+' · NCM '+x.n;
let sel=0,achados=[];
function sugerir(){
const q=norm($('busca').value.trim()),qd=q.replace(/\D/g,'');
achados=ITENS.map((x,i)=>i).filter(i=>{const x=ITENS[i];return !q||norm(x.p+' '+x.o).includes(q)||(qd.length>=2&&x.n.replace(/\D/g,'').includes(qd))}).slice(0,12);
sel=0;
$('sug').innerHTML=achados.length?achados.map((i,k)=>`<button type="button" role="option" data-i="${i}" class="${k===0?'on':''}"><b>${esc(ITENS[i].p)}</b><small>${esc(rot(ITENS[i]))}</small></button>`).join(''):'<p class="vazio">Nenhum produto encontrado.</p>';
$('sug').classList.add('on');$('busca').setAttribute('aria-expanded','true');
}
function fechar(){$('sug').classList.remove('on');$('busca').setAttribute('aria-expanded','false')}
function escolher(i){$('prod').value=i;$('busca').value=ITENS[i].p;fechar();pickProd()}
$('busca').addEventListener('input',sugerir);
$('busca').addEventListener('focus',()=>{$('busca').select();sugerir()});
$('busca').addEventListener('click',()=>{if($('prod').value!==''&&$('busca').value===atual().p){$('busca').select();sugerir()}});
$('busca').addEventListener('keydown',e=>{
const bs=[...$('sug').querySelectorAll('button')];
if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!bs.length)return;sel=(sel+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length;bs.forEach((b,k)=>b.classList.toggle('on',k===sel));bs[sel].scrollIntoView({block:'nearest'})}
else if(e.key==='Enter'){e.preventDefault();if(bs[sel])escolher(+bs[sel].dataset.i)}
else if(e.key==='Escape'){fechar();$('busca').value=atual()?atual().p:''}});
$('sug').addEventListener('mousedown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();escolher(+b.dataset.i)}});
$('busca').addEventListener('blur',()=>setTimeout(()=>{fechar();if($('prod').value!=='')$('busca').value=atual().p},150));
const ids=['prod','qtd','icmsRD','pisIn','nfD','ipiD','isJ','nfJ','stD','stJ','icD','icJ','icmsN','rep','cf','meses','ref','mono','desc','icmsV','pisV','marg','desp'];
const n=id=>parseFloat($(id).value)||0;
const opt=id=>{const v=$(id).value;return v===''?null:parseFloat(v)};
const f6=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:6,maximumFractionDigits:6});
const f2=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
function pickProd(){const x=ITENS[+$('prod').value];$('pisV').value=x.h==='Tributado'?9.25:0;for(const id of ['nfJ','stJ','icJ','isJ','icmsRD','pisIn'])$(id).value='';calc()}
function atual(){return $('prod').value===''?null:ITENS[+$('prod').value]}
function conta(x,inp){
const {nfD,ipiD=0,stD,icD,icmsN,rep,cf,meses,ref,mono,desc,icmsV,pisV,marg,desp,qtd}=inp;
const d=desc||1e-9,vp=(1-(1+d)**-12)/(d*12)/(1+d);
const fat={zero:0,red:1-RED,full:1}[x.c],cbsA=(ref-0.001)*fat,ibsA=0.001*fat;
const icmsRD=inp.icmsRD!=null?inp.icmsRD:(stD>0?nfD*icmsN:icD),ir=nfD?icmsRD/nfD:icmsN;
const baseD=nfD-icmsRD;
const crCalc=x.h==='Tributado'?baseD*PC:0,crPis=inp.pisIn!=null?inp.pisIn:crCalc;
const erpD=nfD+ipiD+stD-icD-crPis;
const pres=x.h==='Monofásico'?nfD*PC*vp:0;
const fin=nfD*cf*meses;
const totD=erpD-pres+fin;
const ratio=1+(x.h==='Tributado'?-rep*(1-ir)*PC:x.h.startsWith('Monofásico')?-rep*mono:0);
const est=inp.nfJ==null;
const nfJ=est?nfD*ratio:inp.nfJ,k=nfD?nfJ/nfD:1;
const stJ=inp.stJ==null?stD*k:inp.stJ,icJ=inp.icJ==null?icD*k:inp.icJ;
const isJ=inp.isJ!=null?inp.isJ:(x.sv?nfJ*x.sv/100:0);
const icmsRJ=nfJ*ir;
const base=nfJ+isJ-icmsRJ,cbsJ=base*cbsA,ibsJ=base*ibsA;
const erpJ=nfJ+isJ+stJ+cbsJ+ibsJ-icJ-(cbsJ+ibsJ),totJ=erpJ;
const dif=totJ-totD,tot=dif*qtd;
const rec=Math.abs(dif)<=totD*FAIXA?'Indiferente':dif>0?'Comprar agora':'Comprar em 2027';
/* equilibrio: nota jan que faz totJ = totD (st e icms acompanham a nota se estimados) */
const per=1+(inp.stJ==null?stD/nfD:0)-(inp.icJ==null?icD/nfD:0);
const eq=(totD-(inp.stJ==null?0:stJ)+(inp.icJ==null?0:icJ)-isJ)/per;
const p26=erpD/(1-icmsV-pisV-marg-desp),p27=erpJ/(1-icmsV-marg-desp);
const iv27=(p27-p27*icmsV)*(cbsA+ibsA);
return{crCalc,icmsRD,icmsRJ,baseD,isJ,cbsA,ibsA,crPis,erpD,pres,fin,totD,est,nfJ,stJ,icJ,cbsJ,ibsJ,erpJ,totJ,dif,tot,rec,eq,p26,p27,iv27,pf26:p26,pf27:p27+iv27};
}
function lerInp(){return{pisIn:opt('pisIn'),icmsRD:opt('icmsRD'),nfD:n('nfD'),ipiD:n('ipiD'),isJ:opt('isJ'),stD:n('stD'),icD:n('icD'),nfJ:opt('nfJ'),stJ:opt('stJ'),icJ:opt('icJ'),icmsN:n('icmsN')/100,rep:n('rep')/100,cf:n('cf')/100,meses:n('meses'),ref:n('ref')/100,mono:n('mono')/100,desc:n('desc')/100,icmsV:n('icmsV')/100,pisV:n('pisV')/100,marg:n('marg')/100,desp:n('desp')/100,qtd:n('qtd')}}
const set=(id,t)=>{$(id).textContent=t};
const SAIDAS=['cbsJ','ibsJ','crIvaJ','baseD','icmsRJ','erpD','erpJ','presD','finD','totD','totJ','r-d','r-j','pc26','pc27','pi26','pi27','ps26','ps27','iv26','iv27','pf26','pf27','g26','g27','gv','r-eq'];
function vazio(x){
for(const id of SAIDAS)set(id,'—');
for(const id of ['nfJ','isJ','stJ','icJ','pisIn','icmsRD'])$(id).placeholder='auto';
set('pisRegra','(base × 9,25%)');set('icmsRegra','');set('r-orig','');set('r-rec','');$('r-rec').className='';$('r-tot').innerHTML='';
set('r-txt',x?'Preencha o Custo Nota Fiscal de dez/26 para ver o resultado.':'Escolha o produto e preencha o Custo Nota Fiscal de dez/26.');
if(!x){set('b26','Nenhum produto escolhido');$('b27').className='b27';set('b27','')}
}
function selos(x){
set('b26','2026: '+({'Tributado':'PIS/COFINS 9,25%','Alíquota zero':'PIS/COFINS zero','Monofásico':'PIS/COFINS monofásico','Monofásico s/ crédito':'PIS/COFINS monofásico (sem crédito presumido)'}[x.h]));
$('b27').className='b27'+(x.c==='zero'?' z':'');set('b27','2027: '+{zero:'CBS zero (Anexo I)',red:'CBS 4,16% (Anexo '+x.a+', −60%)',full:'CBS 10,4% + IBS 0,1% (regra geral)'}[x.c]+(x.s?' + IS '+x.s+' a partir de 02/02/27':''));
}
function calc(){
const x=atual();if(x)selos(x);
if(!x||!(n('nfD')>0)){vazio(x);return}
const inp=lerInp(),r=conta(x,inp);
$('nfJ').placeholder='auto: '+f6(r.nfJ);$('isJ').placeholder='auto: '+f6(r.isJ);$('stJ').placeholder='auto: '+f6(r.stJ);$('icJ').placeholder='auto: '+f6(r.icJ);
set('cbsJ',f6(r.cbsJ));set('ibsJ',f6(r.ibsJ));set('crIvaJ',f6(r.cbsJ+r.ibsJ));
$('pisIn').placeholder='auto: '+f6(r.crCalc);set('pisRegra',inp.pisIn!=null?'(valor do ERP)':'(base × 9,25%; digite o do ERP para bater 100%)');set('baseD',x.h==='Tributado'?f6(r.baseD):'— (sem crédito)');set('icmsRJ',f6(r.icmsRJ));const comST=inp.stD>0;$('icmsRD').placeholder='auto: '+f6(r.icmsRD);set('icmsRegra',inp.icmsRD!=null?'(valor digitado)':comST?'(item com ST: nota × alíquota)':'(sem ST: = Crédito ICMS)');set('erpD',f6(r.erpD));set('erpJ',f6(r.erpJ));
set('presD',f6(r.pres));set('finD',f6(r.fin));set('totD',f6(r.totD));set('totJ',f6(r.totJ));
set('r-d',brl(r.totD));set('r-j',brl(r.totJ));set('r-orig',r.est?'estimado pelo repasse':'proposta do fornecedor');
const s=$('r-rec');s.textContent=r.rec.toUpperCase();s.className=r.rec==='Comprar agora'?'agora':r.rec==='Comprar em 2027'?'depois':'';
$('r-tot').innerHTML='<span>R$</span>'+esc(f2(Math.abs(r.tot)));
set('r-txt',r.rec==='Indiferente'?'Diferença menor que 0,5% do custo. Decida pelo giro e pelo caixa.':(r.dif>0?'mais barato comprando em dez/26':'mais barato comprando em jan/27')+' · '+f2(inp.qtd)+' un');
set('g26',brl(r.pf26));set('g27',brl(r.pf27));set('gv',pct(r.pf27/r.pf26-1));set('r-eq','R$ '+f6(r.eq));
set('pc26',f6(r.erpD));set('pc27',f6(r.erpJ));set('pi26',pct(inp.icmsV+inp.pisV));set('pi27',pct(inp.icmsV));
set('ps26',f6(r.p26));set('ps27',f6(r.p27));set('iv26','0,00 (teste)');set('iv27',f6(r.iv27));set('pf26',f6(r.pf26));set('pf27',f6(r.pf27));
}
$('calc').addEventListener('input',e=>{if(e.target.id!=='prod'&&e.target.id!=='busca')calc()});

/* relatorio */
let rel=store.get('rel2',[]);
function linha(x,inp){const r=conta(x,inp);return{p:x.p,a:x.a,cen:cen(x),qtd:inp.qtd,cd:r.totD,cj:r.totJ,tot:r.tot,pf26:r.pf26,pf27:r.pf27,rec:r.rec}}
function render(){
const pc={'Comprar agora':'p-agora','Comprar em 2027':'p-depois','Indiferente':'p-ind'};
$('tb').innerHTML=rel.length?rel.map((x,i)=>`<tr><td>${esc(x.p)}</td><td>${esc(x.a)}</td><td>${esc(x.cen)}</td><td class="n">${f2(x.qtd)}</td><td class="n">${brl(x.cd)}</td><td class="n">${brl(x.cj)}</td><td class="n">${brl(x.tot)}</td><td class="n">${brl(x.pf26)} → ${brl(x.pf27)}</td><td><span class="pill ${pc[x.rec]}">${esc(x.rec)}</span></td><td><button class="x" data-i="${i}" aria-label="Remover">✕</button></td></tr>`).join(''):'<tr><td colspan="10" class="empty">Nenhum item salvo ainda.</td></tr>';
const t=rel.reduce((s,x)=>s+x.tot,0);
$('tf').innerHTML=rel.length?`<tr><td colspan="6">TOTAL GERAL (${rel.length} itens) · diferença do lote</td><td class="n">${brl(t)}</td><td colspan="3">${t>0?'dez/26 mais barato':'jan/27 mais barato'}</td></tr>`:'';
store.set('rel2',rel);
}
const flash=t=>{$('msg').textContent=t;setTimeout(()=>$('msg').textContent='',2500)};
$('save').addEventListener('click',()=>{if(!atual()||!(n('nfD')>0)){set('r-txt','Escolha o produto e preencha o Custo Nota Fiscal antes de salvar.');return}rel.push(linha(atual(),lerInp()));render();show('t-rel');flash('Item salvo.')});
$('all').addEventListener('click',()=>{const b=lerInp();rel=ITENS.map(x=>linha(x,{...b,pisIn:null,icmsRD:null,ipiD:0,isJ:null,nfD:10,stD:0,icD:10*b.icmsN,nfJ:null,stJ:null,icJ:null,qtd:1000,pisV:x.h==='Tributado'?PC:0}));render();flash(ITENS.length+' produtos simulados: nota de R$ 10,00 por unidade, 1.000 unidades, jan/27 estimado pelo repasse.')});
$('tb').addEventListener('click',e=>{const b=e.target.closest('.x');if(!b)return;rel.splice(+b.dataset.i,1);render()});
let armado=false;
$('clear').addEventListener('click',()=>{if(!armado){armado=true;$('clear').textContent='CLIQUE DE NOVO P/ CONFIRMAR';setTimeout(()=>{armado=false;$('clear').textContent='🗑️ LIMPAR'},3000);return}rel=[];render();armado=false;$('clear').textContent='🗑️ LIMPAR';flash('Relatório limpo.')});
$('copy').addEventListener('click',async()=>{
const g=v=>v.toFixed(2).replace('.',',');
const txt=['Produto\tAnexo\tCenário\tQtd\tCusto líq. dez/26\tCusto líq. jan/27\tDiferença lote\tPreço final 2026\tPreço final 2027\tRecomendação',...rel.map(x=>[x.p,x.a,x.cen,x.qtd,g(x.cd),g(x.cj),g(x.tot),g(x.pf26),g(x.pf27),x.rec].join('\t'))].join('\n');
try{await navigator.clipboard.writeText(txt);flash('Copiado. Cole no Excel com Ctrl+V.')}catch(e){flash('Não deu para copiar neste navegador.')}
});

/* inicio */
/* a calculadora sempre abre em branco; só o relatório fica guardado */
try{localStorage.removeItem('form2')}catch(e){}
for(const id of ids)$(id).value=$(id).defaultValue;
$('prod').value='';$('busca').value='';calc();
lista();render();show(store.get('tab','t-consulta'));
}
