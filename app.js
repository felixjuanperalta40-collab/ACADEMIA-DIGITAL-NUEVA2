const $=s=>document.querySelector(s);
const courses=window.ACADEMY_COURSES||[];
let current=null, pageIndex=0;
function renderCourses(filter=""){
 const grid=$("#courseGrid"); grid.innerHTML="";
 courses.filter(c=>(c.title+" "+c.description).toLowerCase().includes(filter.toLowerCase())).forEach(c=>{
  const el=document.createElement("article");el.className="course";
  el.innerHTML=`<div class="symbol">${c.icon}</div><h3>${c.title}</h3><p>${c.description}</p><small>100 páginas · 10 módulos · Audio</small><br><button data-id="${c.id}">Abrir curso →</button>`;
  grid.append(el);
 });
 grid.querySelectorAll("button").forEach(b=>b.onclick=()=>openCourse(b.dataset.id));
}
function openCourse(id){current=courses.find(c=>c.id===id);pageIndex=0;renderLesson();$("#aula").scrollIntoView({behavior:"smooth"});}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function stopAudio(){if("speechSynthesis" in window) speechSynthesis.cancel();}
function renderLesson(){
 if(!current)return;stopAudio();
 const l=current.lessons[pageIndex], c=l.content;
 const pct=Math.round((pageIndex+1)/100*100);
 const moduleButtons=(current.modules||[]).map(m=>{const i=current.lessons.findIndex(x=>x.module===m);return '<button type="button" class="secondary module-jump" data-page="'+i+'">'+escapeHtml(m)+'</button>';}).join("");
 $("#lessonArea").className="lesson-panel";
 $("#lessonArea").innerHTML=`
 <div class="lesson-top"><div><small>${escapeHtml(current.title)} · Página ${pageIndex+1} de 100</small><h3>${escapeHtml(l.title)}</h3><span class="module-tag">${escapeHtml(l.module)}</span></div><b>${pct}%</b></div>
 <div class="progress"><span style="width:${pct}%"></span></div>
 <nav class="module-navigation">${moduleButtons}</nav>
 <div class="lesson-actions"><button class="secondary" id="listen">🔊 Escuchar lección</button><button class="secondary" id="stop">■ Detener audio</button></div>
 <section class="lesson-block"><h4>🎯 Objetivo de aprendizaje</h4><p>${escapeHtml(c.objective)}</p></section>
 <section class="lesson-block"><h4>📘 Explicación</h4><p>${escapeHtml(c.explanation)}</p></section>
 <section class="illustration"><h4>🖼️ Esquema ilustrado</h4><svg viewBox="0 0 760 150" role="img" aria-label="Esquema: comprender, observar, practicar y revisar"><defs><linearGradient id="g" x1="0" x2="1"><stop stop-color="#e8c477"/><stop offset="1" stop-color="#9bb8e8"/></linearGradient></defs><path d="M110 72 H650" stroke="#9aa9c3" stroke-width="5" stroke-linecap="round"/><g font-family="Arial" text-anchor="middle"><g><circle cx="110" cy="72" r="34" fill="#172b50"/><text x="110" y="78" fill="white" font-size="22">1</text><text x="110" y="128" fill="#263b60" font-size="15">Comprender</text></g><g><circle cx="290" cy="72" r="34" fill="#31568f"/><text x="290" y="78" fill="white" font-size="22">2</text><text x="290" y="128" fill="#263b60" font-size="15">Observar</text></g><g><circle cx="470" cy="72" r="34" fill="#b78735"/><text x="470" y="78" fill="white" font-size="22">3</text><text x="470" y="128" fill="#263b60" font-size="15">Practicar</text></g><g><circle cx="650" cy="72" r="34" fill="#1d765d"/><text x="650" y="78" fill="white" font-size="22">4</text><text x="650" y="128" fill="#263b60" font-size="15">Revisar</text></g></g></svg><small>Ruta de aprendizaje para esta página.</small></section>
 <section class="lesson-block"><h4>💡 Ejemplo guiado</h4><p>${escapeHtml(c.example)}</p></section>
 <section class="lesson-block task"><h4>✍️ Actividad práctica</h4><p>${escapeHtml(c.practice)}</p></section>
 <section class="lesson-block"><h4>✅ Repaso</h4><p>${escapeHtml(c.review)}</p></section>
 <div class="lesson-nav"><button class="secondary" id="prev" ${pageIndex===0?"disabled":""}>← Anterior</button><span>Página ${pageIndex+1} / 100</span><button class="primary" id="next">${pageIndex===99?"Finalizar curso":"Siguiente →"}</button></div>
 <div id="pageNotice" class="form-status"></div>`;
 $("#listen").onclick=()=>{if(!("speechSynthesis" in window)){ $("#pageNotice").textContent="Tu navegador no admite narración de voz.";return;}stopAudio();const text=[l.title,c.objective,c.explanation,c.example,c.practice,c.review].join(". ");const utter=new SpeechSynthesisUtterance(text);utter.lang="es-ES";utter.rate=.93;speechSynthesis.speak(utter);};
 $("#stop").onclick=stopAudio;
 $("#prev").onclick=()=>{pageIndex--;renderLesson();};
 $("#next").onclick=()=>{if(pageIndex<99){pageIndex++;renderLesson();}else{$("#pageNotice").textContent="Has recorrido las 100 páginas de este curso. La evaluación y el registro oficial de aprobación se habilitarán en la fase de administración.";stopAudio();}};
}
$("#search").addEventListener("input",e=>renderCourses(e.target.value));
$("#loginBtn").onclick=()=>$("#loginDialog").showModal();
$("#year").textContent=new Date().getFullYear();
renderCourses();

const cfg=window.ACADEMIA_CONFIG||{};
const configured=cfg.supabaseUrl?.startsWith("https://")&&!cfg.supabaseUrl.includes("PON_AQUI")&&cfg.supabaseAnonKey&&!cfg.supabaseAnonKey.includes("PON_AQUI");
let supabaseClient=null;
if(configured&&window.supabase){supabaseClient=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);}
$("#paymentForm").addEventListener("submit",async e=>{
 e.preventDefault();const status=$("#paymentStatus");
 if(!supabaseClient){status.textContent="Falta configurar Supabase. Consulta CONFIGURACION.md.";return;}
 const data=new FormData(e.target),file=data.get("receipt");
 if(!file||!file.type.startsWith("image/")){status.textContent="Adjunta una imagen válida.";return;}
 status.textContent="Enviando comprobante…";
 try{
  const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_"),path=`${crypto.randomUUID()}-${safeName}`;
  const upload=await supabaseClient.storage.from("payment-receipts").upload(path,file,{contentType:file.type,upsert:false});
  if(upload.error)throw upload.error;
  const insert=await supabaseClient.from("payment_submissions").insert({student_name:data.get("student_name"),email:data.get("email"),payment_type:data.get("payment_type"),reference:data.get("reference"),receipt_path:path,status:"pending"});
  if(insert.error)throw insert.error;e.target.reset();status.textContent="Comprobante recibido. Pendiente de revisión administrativa.";
 }catch(err){status.textContent="No se pudo enviar: "+(err.message||"revisa la configuración de Supabase y sus políticas.");}
});
