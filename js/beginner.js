(function(){
"use strict";
const DATA_URL="js/beginner-questions.json";
const API_URL="https://luminous-communion-bot.metunanews.workers.dev/api/question";
const el=id=>document.getElementById(id);
let data=null,current=null,selected="",used=new Set(),activeSet=null,articleTitle="",articleUrl="",requestedSet="";
function getArticleContext(){
 const p=new URLSearchParams(location.search);
 articleTitle=(p.get("articleTitle")||p.get("title")||p.get("article")||"").trim().slice(0,180);\n requestedSet=(p.get("topic")||"").trim().toLowerCase();
 articleUrl=(p.get("articleUrl")||p.get("url")||"").trim();
 if(articleUrl){try{const u=new URL(articleUrl);if(!["http:","https:"].includes(u.protocol))articleUrl="";else articleUrl=u.href;}catch{articleUrl="";}}
 if(articleTitle){
  el("article-context").hidden=false;el("article-title").textContent=articleTitle;
  if(articleUrl){el("article-source").href=articleUrl;el("article-source").hidden=false;}
 }else{el("manual-article").hidden=false;}
}
function getTitleForMatching(){return (articleTitle||el("article-title-input")?.value||"").toLowerCase();}
function chooseSet(){
 const title=getTitleForMatching();
 const ranked=data.questionSets.filter(s=>s.id!=="general-news").map(s=>({set:s,score:s.match.reduce((n,k)=>n+(title.includes(k.toLowerCase())?1:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
 return ranked[0]?.set||data.questionSets.find(s=>s.id==="general-news")||data.questionSets[0];
}
function pickQuestion(){
 activeSet=chooseSet();
 let pool=activeSet.questions.filter(q=>!used.has(q.id));
 if(!pool.length){used.clear();pool=activeSet.questions.slice();}
 current=pool[Math.floor(Math.random()*pool.length)];used.add(current.id);
 renderQuestion();
}
function renderQuestion(){
 const theme=data.themes.find(t=>t.id===current.theme)||{};
 el("question-theme").textContent=theme.name||activeSet.label;
 el("question-count").textContent=activeSet.label+"・何度でも回答できます";
 el("question-text").textContent=current.question;
 const list=el("choice-list");list.replaceChildren();selected="";
 current.choices.forEach(choice=>{
  const label=document.createElement("label");label.className="choice-option";
  const radio=document.createElement("input");radio.type="radio";radio.name="beginner-choice";radio.value=choice;
  radio.addEventListener("change",()=>{selected=choice;list.querySelectorAll(".choice-option").forEach(n=>n.classList.remove("is-selected"));label.classList.add("is-selected");updateSubmit();});
  const span=document.createElement("span");span.textContent=choice;label.append(radio,span);list.append(label);
 });
 el("free-answer").value="";el("share-consent").checked=false;el("form-status").textContent="";el("welcome-panel").hidden=true;updateSubmit();
}
function updateSubmit(){el("submit-answer").disabled=!(selected||el("free-answer").value.trim())||!el("share-consent").checked;}
async function submit(){
 const free=el("free-answer").value.trim();
 if(!selected&&!free)return;
 if(!el("share-consent").checked)return;
 const btn=el("submit-answer");btn.disabled=true;btn.textContent="送信しています…";el("form-status").textContent="Discordへ回答を届けています。";
 const contextTitle=articleTitle||el("article-title-input").value.trim();
 const questionContext=contextTitle?"読んだ記事："+contextTitle+"\n質問："+current.question:current.question;
 try{
  const response=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:current.question,theme:themeContext||((data.themes.find(t=>t.id===current.theme)||{}).name||activeSet.label),selected,freeText:free})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.ok)throw new Error(result.message||"送信できませんでした。");
  el("welcome-message").textContent=data.welcomeMessages[Math.floor(Math.random()*data.welcomeMessages.length)];
  el("thread-link").href=result.threadUrl||"https://discord.gg/euntJc2Sx";
  el("welcome-panel").hidden=false;el("form-status").textContent="回答をDiscordに届けました。";
  el("welcome-panel").scrollIntoView({behavior:"smooth",block:"center"});
  selected="";el("free-answer").value="";el("share-consent").checked=false;
 }catch(error){el("form-status").textContent=error.message||"通信に失敗しました。時間をおいて再度お試しください。";}
 finally{btn.textContent="この回答を届ける";updateSubmit();}
}
function renderThemes(){
 const grid=el("theme-grid");
 data.themes.forEach(theme=>{
  const card=document.createElement("button");card.type="button";card.className="theme-card";
  const strong=document.createElement("strong");strong.textContent=theme.name;
  const desc=document.createElement("span");desc.textContent=theme.desc;
  const more=document.createElement("em");more.textContent="このテーマの質問に進む →";
  card.append(strong,desc,more);
  card.addEventListener("click",()=>{
   const set=data.questionSets.find(s=>s.questions.some(q=>q.theme===theme.id));
   if(!set)return;
   requestedSet=set.id;used.clear();activeSet=set;pickQuestion();
   el("question-area").scrollIntoView({behavior:"smooth",block:"start"});
  });
  grid.append(card);
 });
}
async function init(){
 try{
  getArticleContext();
  const response=await fetch(DATA_URL,{cache:"no-cache"});if(!response.ok)throw new Error("質問データを読み込めませんでした。");
  data=await response.json();if(!data.questionSets?.length)throw new Error("質問が登録されていません。");
  renderThemes();pickQuestion();
  el("next-question").addEventListener("click",pickQuestion);
  el("continue-question").addEventListener("click",()=>{pickQuestion();el("question-area").scrollIntoView({behavior:"smooth"});});
  el("free-answer").addEventListener("input",updateSubmit);
  el("share-consent").addEventListener("change",updateSubmit);
  el("submit-answer").addEventListener("click",submit);
  el("article-title-input")?.addEventListener("input",()=>{const next=chooseSet();if(next.id!==activeSet.id){used.clear();pickQuestion();}});
 }catch(error){el("question-text").textContent=error.message;el("form-status").textContent="ページを再読み込みしてください。";}
}
document.addEventListener("DOMContentLoaded",init);
})();