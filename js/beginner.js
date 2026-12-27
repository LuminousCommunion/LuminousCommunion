(function(){
"use strict";
const DATA_URL="js/beginner-questions.json";
const API_URL="https://luminous-communion-bot.metunanews.workers.dev/api/question";
const el=id=>document.getElementById(id);
let data=null,current=null,selected="",used=[];
function pickQuestion(){
 const pool=data.questions.filter(q=>!used.includes(q.id));
 if(!pool.length)used=[];
 const choices=data.questions.filter(q=>!used.includes(q.id));
 current=choices[Math.floor(Math.random()*choices.length)];
 used.push(current.id);
 renderQuestion();
}
function renderQuestion(){
 el("question-theme").textContent=(data.themes.find(t=>t.id===current.theme)||{}).name||"ルミナスへの質問";
 el("question-text").textContent=current.question;
 el("question-count").textContent="全"+data.questions.length+"問からランダム";
 const list=el("choice-list");list.replaceChildren();selected="";
 current.choices.forEach((choice,i)=>{
  const label=document.createElement("label");label.className="choice-option";
  const radio=document.createElement("input");radio.type="radio";radio.name="beginner-choice";radio.value=choice;
  radio.addEventListener("change",()=>{selected=choice;list.querySelectorAll(".choice-option").forEach(n=>n.classList.remove("is-selected"));label.classList.add("is-selected");updateSubmit();});
  const text=document.createElement("span");text.textContent=choice;label.append(radio,text);list.append(label);
 });
 el("free-answer").value="";el("share-consent").checked=false;el("form-status").textContent="";el("welcome-panel").hidden=true;updateSubmit();
}
function updateSubmit(){el("submit-answer").disabled=!(selected||el("free-answer").value.trim())||!el("share-consent").checked;}
async function submit(){
 const free=el("free-answer").value.trim();
 if(!selected&&!free)return;
 if(!el("share-consent").checked)return;
 const btn=el("submit-answer");btn.disabled=true;btn.textContent="送信しています…";el("form-status").textContent="Discordへ回答を届けています。";
 try{
  const response=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:current.question,theme:(data.themes.find(t=>t.id===current.theme)||{}).name||"",selected,freeText:free})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.ok)throw new Error(result.message||"送信できませんでした。");
  el("welcome-message").textContent=data.welcomeMessages[Math.floor(Math.random()*data.welcomeMessages.length)];
  el("thread-link").href=result.threadUrl;
  el("welcome-panel").hidden=false;el("form-status").textContent="回答をDiscordに届けました。";
  el("welcome-panel").scrollIntoView({behavior:"smooth",block:"center"});selected="";el("free-answer").value="";el("share-consent").checked=false;
 }catch(error){el("form-status").textContent=error.message||"通信に失敗しました。時間をおいて再度お試しください。";btn.disabled=false;}
 finally{btn.textContent="回答を送る";updateSubmit();}
}
function renderThemes(){
 const grid=el("theme-grid");
 data.themes.forEach(theme=>{
  const a=document.createElement("a");a.className="theme-card";a.href=theme.link;
  const strong=document.createElement("strong");strong.textContent=theme.name;
  const desc=document.createElement("span");desc.textContent=theme.desc;
  const more=document.createElement("em");more.textContent=theme.linkText+" →";
  a.append(strong,desc,more);grid.append(a);
 });
}
async function init(){
 try{
  const response=await fetch(DATA_URL,{cache:"no-cache"});if(!response.ok)throw new Error("質問データを読み込めませんでした。");
  data=await response.json();if(!data.questions?.length)throw new Error("質問が登録されていません。");
  renderThemes();pickQuestion();
  el("next-question").addEventListener("click",pickQuestion);
  el("free-answer").addEventListener("input",updateSubmit);
  el("share-consent").addEventListener("change",updateSubmit);
  el("submit-answer").addEventListener("click",submit);
 }catch(error){el("question-text").textContent=error.message;el("form-status").textContent="ページを再読み込みしてください。";}
}
document.addEventListener("DOMContentLoaded",init);
})();