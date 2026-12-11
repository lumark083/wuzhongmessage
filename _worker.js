const COOKIE = "wall_session";
const SESSION_DAYS = 7;

const FORCE_MAINTENANCE = true;

function isMaintenance(env){
 if(FORCE_MAINTENANCE===true)return true;
 if(FORCE_MAINTENANCE===false)return false;
 const v=String((env&&env.MAINTENANCE)||"").toLowerCase();
 return v==="1"||v==="true"||v==="on"||v==="yes";
}

const maintenanceHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta name="theme-color" content="#f5f5f7">
<title>五中留言墙 · 系统维护中</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f5f5f7;color:#1d1d1f;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.card{background:#fff;border-radius:20px;padding:32px;max-width:400px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.06)}
h1{margin:0 0 6px;font-size:22px;letter-spacing:-.4px}
.sub{color:#86868b;font-size:13px;line-height:1.7;margin-bottom:22px}
input{width:100%;padding:14px;border:1px solid #dedee3;border-radius:12px;font:inherit;margin:0 0 12px;background:#fff;color:#1d1d1f;outline:none}
input:focus{border-color:#0071e3;box-shadow:0 0 0 3px rgba(0,113,227,.1)}
button{width:100%;border:0;border-radius:12px;padding:14px;background:#0071e3;color:#fff;font-size:15px;font-weight:600;cursor:pointer}
button:disabled{opacity:.55;cursor:default}
#mStatus{margin-top:12px;font-size:13px;color:#c33;min-height:18px;text-align:center;line-height:1.6}
.tip{margin-top:16px;font-size:12px;color:#a1a1a6;text-align:center;line-height:1.7}
.notice-link{display:inline-block;margin-top:14px;font-size:13px;color:#0071e3;text-decoration:none;line-height:1.7;text-align:center;width:100%}
.notice-link:hover{text-decoration:underline}
</style>
</head>
<body>
<div class="card">
<h1>系统维护中</h1>
<div class="sub">留言墙暂时关闭，仅管理员和帖主可登录访问。</div>
<input id="mAccount" placeholder="管理员 / 帖主账号" autocomplete="username">
<input id="mPassword" type="password" placeholder="密码" autocomplete="current-password">
<button id="mBtn" type="button" onclick="doLogin()">登录</button>
<div id="mStatus"></div>
<div class="tip">普通同学请稍后再来</div>
<a class="notice-link" href="https://message-wall-baibai.pages.dev/">该网站已永久维护，具体请看此处</a>
</div>
<script>
const $=id=>document.getElementById(id);
async function doLogin(){
 const account=$("mAccount").value.trim();
 const password=$("mPassword").value;
 if(!account){$("mStatus").textContent="请填写账号";return}
 if(!password){$("mStatus").textContent="请填写密码";return}
 $("mBtn").disabled=true;
 $("mStatus").textContent="";
 try{
  const r=await fetch("/api/login",{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   credentials:"same-origin",
   body:JSON.stringify({account,password})
  });
  const d=await r.json().catch(()=>({error:"服务器返回异常"}));
  if(!r.ok)throw Error(d.error||"登录失败");
  if(d.user&&(d.user.type==="owner"||d.user.type==="admin")){
   location.reload();
  }else{
   $("mStatus").textContent="仅管理员和帖主可访问";
   $("mBtn").disabled=false;
  }
 }catch(e){
  $("mStatus").textContent=e.message;
  $("mBtn").disabled=false;
 }
}
$("mPassword").addEventListener("keydown",e=>{
 if(e.key==="Enter")doLogin();
});
</script>
</body>
</html>`;

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta name="theme-color" content="#f5f5f7">
<title>五中留言墙</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:light;--blue:#0071e3;--text:#1d1d1f;--muted:#86868b;--line:#e8e8ed}
body{margin:0;background:#f5f5f7;color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
header{background:rgba(255,255,255,.88);backdrop-filter:blur(18px);border-bottom:1px solid var(--line);padding:25px 20px 22px}
.wrap{max-width:820px;margin:auto}
h1{margin:0;font-size:28px;font-weight:700;letter-spacing:-.7px}
.xmas-hat{font-size:.85em;vertical-align:middle}
.sub{color:var(--muted);margin-top:7px;font-size:14px}
main{max-width:820px;margin:25px auto;padding:0 16px}
.panel,.post{background:#fff;border:1px solid #ededf0;border-radius:20px;padding:20px;margin-bottom:16px;box-shadow:0 3px 14px rgba(0,0,0,.035)}
h2{font-size:19px;letter-spacing:-.3px}
input,textarea,select{width:100%;padding:14px;border:1px solid #dedee3;border-radius:12px;font:inherit;margin:7px 0 12px;background:#fff;color:var(--text);outline:none}
input:focus,textarea:focus,select:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(0,113,227,.1)}
textarea{min-height:105px;resize:vertical}
button{border:0;border-radius:12px;padding:11px 17px;background:var(--blue);color:white;font-size:14px;font-weight:600;cursor:pointer}
button:disabled{opacity:.55;cursor:default}
button.secondary{background:#f1f1f5;color:#333}
button.danger{background:#fff0f0;color:#c33}
button.bump{background:#fff4d8;color:#946200}
.row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}
.muted{color:var(--muted);font-size:13px;line-height:1.6}
.post h3{margin:8px 0 12px;white-space:pre-wrap;overflow-wrap:anywhere}
.postbody{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.75;margin-top:12px}
.meta{font-size:12px;color:var(--muted)}
.owner{border:1.5px solid #e6c77d;background:linear-gradient(145deg,#fffaf0,#fff 75%);box-shadow:0 5px 20px rgba(180,130,30,.08)}
.owner .tag{display:inline-block;background:#fff0c9;color:#91610c;padding:5px 10px;border-radius:20px;font-size:12px;font-weight:700}
.comments{border-top:1px solid var(--line);margin-top:16px;padding-top:13px}
.comment{font-size:14px;padding:10px 11px;margin:7px 0;border-radius:10px;background:#f7f7f9;overflow-wrap:anywhere}
.comment-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px}
.comment-text{white-space:pre-wrap;line-height:1.6}
.owner-comment{background:#fff8e8;border:1px solid #f1dfb5;color:#684b12}
.owner-comment .owner-comment-tag{display:inline-block;font-size:11px;color:#91610c;background:#ffedc2;border-radius:20px;padding:3px 7px;font-weight:700}
.reply-tag{font-size:11px;color:#8a6d1f;background:#fff5d8;border-radius:6px;padding:1px 6px}
button.reply-btn{background:transparent!important;color:var(--blue);padding:1px 5px!important;font-size:12px;font-weight:500}
.reply-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:#555;background:#eef4ff;border:1px solid #dbe7ff;border-radius:8px;padding:6px 9px;margin:10px 0 0}
.reply-bar button{padding:2px 8px;font-size:12px}
.hidden{display:none}
#status{margin:10px 0;color:var(--blue);font-size:13px;min-height:18px}
footer{text-align:center;color:#a1a1a6;font-size:12px;padding:28px}
.section-title{font-size:15px;font-weight:700}
.top-note{font-size:12px;color:#946200}
#snow{position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden}
.snowflake{position:absolute;top:-24px;color:#bfdbfe;text-shadow:0 0 6px rgba(96,165,250,.85);animation-name:snowfall;animation-timing-function:linear;animation-iteration-count:infinite;will-change:transform}
@keyframes snowfall{
 0%{transform:translate3d(0,-24px,0) rotate(0deg)}
 100%{transform:translate3d(var(--drift,0px),105vh,0) rotate(360deg)}
}
.notice-modal{position:fixed;inset:0;background:rgba(0,0,0,.45);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:10000;padding:20px}
.notice-modal.hidden{display:none}
.notice-box{background:#fff;border-radius:20px;max-width:520px;width:100%;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,.2);max-height:88vh;display:flex;flex-direction:column}
.notice-box h2{margin:0 0 12px;font-size:19px;letter-spacing:-.3px}
.notice-content{max-height:55vh;overflow:auto;color:#444;line-height:1.8;font-size:14px;margin-bottom:12px;padding-right:4px}
.notice-content p{margin:0 0 10px}
.notice-content strong{color:#1d1d1f}
.notice-countdown{font-size:12px;color:#946200;margin-bottom:10px;min-height:16px;text-align:center}
.notice-box .row{justify-content:flex-end}
@media(max-width:520px){
 .panel,.post{padding:16px;border-radius:17px}
 h1{font-size:25px}
 main{margin-top:17px}
 .notice-box{padding:20px}
}
</style>
</head>
<body>
<div id="deviceCheckMask" style="position:fixed;inset:0;background:#f5f5f7;display:flex;align-items:center;justify-content:center;z-index:99999;font-size:15px;color:#86868b;font-family:-apple-system,sans-serif">正在验证设备…</div>

<div id="noticeModal" class="notice-modal hidden">
  <div class="notice-box">
    <h2>📢 免责声明</h2>
    <div class="notice-content">
      <p><strong>免责声明</strong></p>
      <p>该网站不属于五中！不属于任何学校！开发者非校内学生！请注意！若出现任何问题，站主和任何学校官方没有任何责任！</p>
      <p><strong>关于审核的问题</strong></p>
      <p>该网站已经内置违禁词检测，并且配有三个真人审核员，帖主也会时不时进行审核，无需担心不良内容出现。</p>
      <p><strong>关于挂人的问题</strong></p>
      <p>该网站审核可能不够及时，不能在相关内容刚出现时就删除，但任何一个有删除权限的人发现后都会第一时间删除。</p>
      <p><strong>对用户的一些话</strong></p>
      <p>网址可以传播，建议是私下告诉同学或者微信上讲。</p>
    </div>
    <div id="noticeCountdown" class="notice-countdown">请阅读 10 秒后可操作</div>
    <div class="row">
      <button id="noticeAckBtn" onclick="ackNotice()" disabled>不再提示</button>
      <button id="noticeCloseBtn" class="secondary" onclick="closeNotice()" disabled>关闭</button>
    </div>
  </div>
</div>

<header><div class="wrap">
<h1>五中留言墙 <span class="xmas-hat">🎄</span></h1>
<div class="sub">让每一份心声，都有被看见的机会。</div>
</div></header>
<main>
<section class="panel">
<div class="row" style="justify-content:space-between">
<strong id="identity">当前身份：访客</strong>
<button class="secondary" id="logout" onclick="logout()" style="display:none">退出登录</button>
</div>
<div id="loginArea">
<p class="muted">普通学生可使用学号和昵称；帖主及管理员需要额外验证。</p>
<input id="account" placeholder="学号或特殊账号编号">
<input id="nickname" placeholder="你的昵称（普通学生必填）">
<input id="password" type="password" placeholder="特殊账号管理密码（普通学生留空）">
<button onclick="login()">进入留言墙</button>
<button class="secondary" onclick="anonymous()">以匿名访客身份浏览</button>
</div>
<div id="status"></div>
</section>

<section class="panel">
<h2 style="margin-top:0">写下你的留言</h2>
<select id="category">
<option value="校园生活">校园生活</option>
<option value="学习交流">学习交流</option>
<option value="建议反馈">建议反馈</option>
<option value="心情随笔">心情随笔</option>
<option value="其他">其他</option>
<option value="圣诞专区">圣诞专区 🎄</option>
</select>
<textarea id="content" maxlength="2000" placeholder="想说些什么？请友善表达……"></textarea>
<button onclick="publish()">发布留言</button>
</section>

<div class="row" style="justify-content:space-between;margin:20px 3px">
<strong class="section-title">留言广场</strong>
<button class="secondary" onclick="loadPosts()">刷新</button>
</div>
<div id="posts"></div>
</main>
<footer>五中留言墙 · 请尊重他人，文明交流</footer>

<div id="snow" aria-hidden="true"></div>

<script>
let me={type:"anonymous",label:"匿名访客"};
let replyState={};
let noticeTimer=null;
const NOTICE_KEY="wall_notice_ack_v1";
const DEVICE_KEY="wall_device_id";
const $=id=>document.getElementById(id);

function msg(t){$("status").textContent=t}

async function api(path,body){
 const r=await fetch("/api/"+path,{
  method:body?"POST":"GET",
  headers:body?{"Content-Type":"application/json"}:{},
  body:body?JSON.stringify(body):undefined,
  credentials:"same-origin"
 });
 const d=await r.json().catch(()=>({error:"服务器返回异常"}));
 if(!r.ok)throw Error(d.error||"请求失败");
 return d;
}

function normalizeNickname(s){
 return String(s||"").normalize("NFKC").toLowerCase()
  .replace(/[\\s\\p{P}\\p{S}\\p{Z}\\p{Cf}]/gu,"");
}

const forbiddenNames=[
 "帖主","墙主","校长","副校长","管理员","超级管理员",
 "版主","站长","官方账号","官方人员","校方","教务处","管理团队"
];

function isForbiddenNickname(name){
 const n=normalizeNickname(name);
 return forbiddenNames.some(word=>n.includes(normalizeNickname(word)));
}

function updateIdentity(){
 $("identity").textContent="当前身份："+me.label;
 $("logout").style.display=me.type==="anonymous"?"none":"inline-block";
}

async function login(){
 const account=$("account").value.trim();
 const nickname=$("nickname").value.trim();
 const password=$("password").value;
 if(!account){msg("请填写学号或账号编号");return}
 if(!password&&isForbiddenNickname(nickname)){
  msg("这个昵称可能冒充特殊身份，请更换昵称");
  return;
 }
 try{
  const d=await api("login",{account,nickname,password});
  me=d.user;updateIdentity();msg("登录成功！");
  $("loginArea").classList.add("hidden");
  loadPosts();
 }catch(e){msg(e.message)}
}

async function anonymous(){
 try{
  await api("logout",{});
  me={type:"anonymous",label:"匿名访客"};
  $("loginArea").classList.remove("hidden");
  updateIdentity();msg("已进入匿名访客模式");
  loadPosts();
 }catch(e){msg(e.message)}
}

async function logout(){
 try{await api("logout",{})}catch(e){}
 me={type:"anonymous",label:"匿名访客"};
 $("loginArea").classList.remove("hidden");
 updateIdentity();msg("已退出登录");
 loadPosts();
}

async function publish(){
 const content=$("content").value.trim();
 if(!content){msg("请先填写留言内容");return}
 try{
  await api("posts",{content,category:$("category").value});
  $("content").value="";msg("发布成功！");
  loadPosts();
 }catch(e){msg(e.message)}
}

async function like(id){
 try{await api("like",{id});loadPosts()}catch(e){msg(e.message)}
}

async function del(id){
 if(!confirm("确定永久删除这条帖子及其评论吗？"))return;
 try{await api("delete",{id});msg("删除成功");loadPosts()}catch(e){msg(e.message)}
}

async function bump(id){
 try{
  const d=await api("bump",{id});
  msg(d.top?"这条帖子已经登顶！":"帖子已向前移动一位");
  loadPosts();
 }catch(e){msg(e.message)}
}

async function comment(id){
 const el=$("comment-"+id);
 const content=el.value.trim();
 if(!content)return;
 const reply=replyState[id]||null;
 try{
  await api("comments",{
   id,content,
   reply_to_id:reply?reply.id:null,
   reply_to_nickname:reply?reply.nickname:null
  });
  el.value="";
  delete replyState[id];
  loadPosts();
 }catch(e){msg(e.message)}
}

function startReply(postId,commentId,nickname){
 replyState[postId]={id:commentId,nickname:nickname};
 const bar=document.getElementById("replybar-"+postId);
 if(bar){
  bar.innerHTML='回复 <b>@'+esc(nickname)+'</b> <button type="button" class="secondary" onclick="cancelReply('+postId+')">取消</button>';
  bar.classList.remove("hidden");
 }
 const ta=document.getElementById("comment-"+postId);
 if(ta)ta.focus();
}

function cancelReply(postId){
 delete replyState[postId];
 const bar=document.getElementById("replybar-"+postId);
 if(bar){bar.innerHTML="";bar.classList.add("hidden")}
}

function esc(s){
 return String(s??"").replace(/[&<>"']/g,c=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
 }[c]));
}

async function loadPosts(){
 try{
  const draft={};
  document.querySelectorAll("textarea[id^='comment-']").forEach(t=>{
   if(t.value)draft[t.id]=t.value;
  });

  const d=await api("posts");
  $("posts").innerHTML=d.posts.map(p=>{
   const owner=p.author_type==="owner";
   const isXmas=p.category==="圣诞专区";
   const bumpCount=Number(p.bump_count||0);

   const commentsHtml=(p.comments||[]).map(c=>{
    const isOwnerComment=c.author_type==="owner";
    return '<div class="comment '+(isOwnerComment?'owner-comment':'')+'">'+
     '<div class="comment-head">'+
      '<b>'+esc(c.nickname)+'</b>'+
      (isOwnerComment?'<span class="owner-comment-tag">✦ 帖主回复</span>':'')+
      (c.reply_to_nickname?'<span class="reply-tag">回复了 '+esc(c.reply_to_nickname)+' 的评论</span>':'')+
      '<button class="reply-btn" data-post="'+p.id+'" data-cid="'+c.id+'" data-nick="'+esc(c.nickname)+'">回复</button>'+
     '</div>'+
     '<div class="comment-text">'+esc(c.content)+'</div>'+
    '</div>';
   }).join("");

   const rp=replyState[p.id];
   const replyBar='<div class="reply-bar'+(rp?'':' hidden')+'" id="replybar-'+p.id+'">'+
    (rp?'回复 <b>@'+esc(rp.nickname)+'</b> <button type="button" class="secondary" onclick="cancelReply('+p.id+')">取消</button>':'')+
   '</div>';

   const bumpButton=me.type==="owner"&&!owner
    ?(p.is_top
      ?'<button class="bump" disabled>✦ 已登顶</button>'
      :'<button class="bump" onclick="bump('+p.id+')">↑ 顶</button>')
    :'';

   const bumpInfo=bumpCount>0
    ?'<span class="top-note">✦ 帖主顶了 '+bumpCount+' 次</span>'
    :'';

   return '<article class="post '+(owner?'owner':'')+'">'+
    (owner?'<span class="tag">✦ 帖主专属</span>':'')+
    '<div class="row" style="justify-content:space-between;margin-top:8px">'+
    '<strong>'+esc(p.nickname)+'</strong>'+
    '<span class="meta">'+(isXmas?'🎄 ':'')+esc(p.category)+' · '+esc(p.created_at)+'</span></div>'+
    '<div class="postbody">'+esc(p.content)+'</div>'+
    '<div class="row" style="margin-top:13px">'+
    '<button class="secondary" onclick="like('+p.id+')">♥ '+p.likes+'</button>'+
    bumpButton+bumpInfo+
    ((me.type==="owner"||me.type==="admin")?'<button class="danger" onclick="del('+p.id+')">删除</button>':'')+
    '</div><div class="comments"><strong>评论</strong>'+
    commentsHtml+
    replyBar+
    '<textarea id="comment-'+p.id+'" maxlength="500" placeholder="写下评论……" style="min-height:55px"></textarea>'+
    '<button class="secondary" onclick="comment('+p.id+')">发送评论</button></div></article>';
  }).join("")||'<div class="panel muted">还没有留言，来发布第一条吧！</div>';

  for(const k in draft){
   const el=document.getElementById(k);
   if(el)el.value=draft[k];
  }
 }catch(e){msg(e.message)}
}

async function collectDeviceInfo(){
 const info={
  ua:navigator.userAgent||"",
  platform:navigator.platform||"",
  maxTouchPoints:navigator.maxTouchPoints||0,
  screenW:screen.width||0,
  screenH:screen.height||0,
  dpr:window.devicePixelRatio||1
 };
 if(navigator.userAgentData){
  info.uaData={
   platform:navigator.userAgentData.platform||"",
   mobile:!!navigator.userAgentData.mobile,
   brands:(navigator.userAgentData.brands||[]).map(b=>b.brand+"/"+b.version).join(",")
  };
  try{
   const h=await navigator.userAgentData.getHighEntropyValues(["model","platformVersion","architecture"]);
   info.uaData.model=h.model||"";
   info.uaData.platformVersion=h.platformVersion||"";
   info.uaData.architecture=h.architecture||"";
  }catch(e){}
 }
 return info;
}

async function deviceCheck(){
 const mask=document.getElementById("deviceCheckMask");
 const ctrl=new AbortController();
 const timer=setTimeout(()=>ctrl.abort(),5000);
 try{
  const info=await collectDeviceInfo();
  const r=await fetch("/api/device-check",{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   credentials:"same-origin",
   body:JSON.stringify(info),
   signal:ctrl.signal
  });
  clearTimeout(timer);
  const d=await r.json().catch(()=>({ok:true}));
  if(d&&d.ok===false){
   const reason=String(d.reason||"未知设备").replace(/[<>&"]/g,"");
   document.body.innerHTML='<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:-apple-system,sans-serif;background:#f5f5f7"><div><h1 style="font-size:22px;margin:0 0 14px;color:#1d1d1f">访问受限</h1><p style="color:#86868b;line-height:1.8;max-width:420px;margin:0 auto">当前设备（'+reason+'）暂不支持访问本留言墙。<br>请更换其他设备后再试。</p></div></div>';
   return false;
  }
  if(mask)mask.remove();
  return true;
 }catch(e){
  clearTimeout(timer);
  if(mask)mask.remove();
  return true;
 }
}

function getDeviceId(){
 let id=null;
 try{id=localStorage.getItem(DEVICE_KEY)}catch(e){}
 if(!id){
  try{
   const m=document.cookie.match(/(?:^|;\\s*)wall_device=([^;]+)/);
   if(m)id=decodeURIComponent(m[1]);
  }catch(e){}
 }
 if(!id){
  const a=new Uint8Array(32);
  crypto.getRandomValues(a);
  id=Array.from(a,x=>x.toString(16).padStart(2,"0")).join("");
 }
 try{localStorage.setItem(DEVICE_KEY,id)}catch(e){}
 try{
  const exp=new Date(Date.now()+365*24*3600*1000).toUTCString();
  const secure=location.protocol==="https:"?"; Secure":"";
  document.cookie="wall_device="+encodeURIComponent(id)+"; Path=/; Expires="+exp+"; SameSite=Lax"+secure;
 }catch(e){}
 return id;
}

async function checkNotice(){
 const m=$("noticeModal");
 if(!m)return;
 const deviceId=getDeviceId();
 let acked=false;
 try{
  const d=await api("notice-status",{device_id:deviceId});
  acked=!!d.acked;
 }catch(e){
  try{acked=localStorage.getItem(NOTICE_KEY)==="1"}catch(err){}
 }
 if(acked){
  m.classList.add("hidden");
  return;
 }
 m.classList.remove("hidden");
 startNoticeCountdown();
}

function startNoticeCountdown(){
 const closeBtn=$("noticeCloseBtn");
 const ackBtn=$("noticeAckBtn");
 const tip=$("noticeCountdown");
 let remain=10;
 closeBtn.disabled=true;
 ackBtn.disabled=true;
 if(tip)tip.textContent="请阅读 "+remain+" 秒后可操作";
 if(noticeTimer){clearInterval(noticeTimer);noticeTimer=null}
 noticeTimer=setInterval(()=>{
  remain--;
  if(remain<=0){
   clearInterval(noticeTimer);noticeTimer=null;
   closeBtn.disabled=false;
   ackBtn.disabled=false;
   if(tip)tip.textContent="";
  }else{
   if(tip)tip.textContent="请阅读 "+remain+" 秒后可操作";
  }
 },1000);
}

async function ackNotice(){
 const deviceId=getDeviceId();
 try{
  await api("notice-ack",{device_id:deviceId});
  try{localStorage.setItem(NOTICE_KEY,"1")}catch(e){}
 }catch(e){}
 const m=$("noticeModal");
 if(m)m.classList.add("hidden");
 if(noticeTimer){clearInterval(noticeTimer);noticeTimer=null}
}

function closeNotice(){
 const m=$("noticeModal");
 if(m)m.classList.add("hidden");
 if(noticeTimer){clearInterval(noticeTimer);noticeTimer=null}
}

async function loadMe(){
 try{
  const d=await api("me");
  if(d&&d.user)me=d.user;
 }catch(e){}
}

deviceCheck().then(ok=>{
 if(ok){
  loadMe().then(()=>{
   updateIdentity();
   loadPosts();
   checkNotice();
  });
 }
});

document.addEventListener("click",function(e){
 const btn=e.target.closest("button.reply-btn");
 if(!btn)return;
 e.preventDefault();
 startReply(Number(btn.dataset.post),Number(btn.dataset.cid),btn.dataset.nick||"匿名");
});

(function makeSnow(){
 const c=document.getElementById("snow");
 if(!c)return;
 const count=window.innerWidth<600?26:46;
 const frag=document.createDocumentFragment();
 for(let i=0;i<count;i++){
  const s=document.createElement("span");
  s.className="snowflake";
  s.textContent="❄";
  s.style.left=(Math.random()*100).toFixed(2)+"vw";
  s.style.fontSize=(7+Math.random()*11).toFixed(1)+"px";
  s.style.animationDuration=(6+Math.random()*9).toFixed(1)+"s";
  s.style.animationDelay=(-Math.random()*12).toFixed(1)+"s";
  s.style.opacity=(0.3+Math.random()*0.55).toFixed(2);
  s.style.setProperty("--drift",(Math.random()*120-60).toFixed(0)+"px");
  frag.appendChild(s);
 }
 c.appendChild(frag);
})();
</script>
</body>
</html>`;

function json(data,status=200,headers={}) {
 return new Response(JSON.stringify(data),{
  status,headers:{"Content-Type":"application/json;charset=UTF-8","Cache-Control":"no-store",...headers}
 });
}

function cookie(request,name) {
 const s=request.headers.get("Cookie")||"";
 const item=s.split(";")
  .map(v=>v.trim())
  .find(v=>v.startsWith(name+"="));
 return item?item.slice(name.length+1):null;
}

function randomToken() {
 const a=new Uint8Array(32);
 crypto.getRandomValues(a);
 return Array.from(a,x=>x.toString(16).padStart(2,"0")).join("");
}

async function hash(s) {
 const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));
 return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
}

function safeEqual(a,b) {
 if(typeof a!=="string"||typeof b!=="string")return false;
 let diff=a.length^b.length;
 const n=Math.max(a.length,b.length);
 for(let i=0;i<n;i++)diff|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);
 return diff===0;
}

function cookieHeader(value,maxAge) {
 return COOKIE+"="+value+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+maxAge;
}

function clearCookie() {
 return COOKIE+"=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
}

async function body(request) {
 try{return await request.json()}catch{return {}}
}

async function getSession(request,env) {
 const token=cookie(request,COOKIE);
 if(!token)return null;
 const h=await hash(token);
 const row=await env.DB.prepare(
  "SELECT actor_type,actor_id,actor_label FROM sessions WHERE session_hash=? AND expires_at>datetime('now')"
 ).bind(h).first();
 return row||null;
}

async function createSession(env,type,id,label) {
 const token=randomToken(),h=await hash(token);
 await env.DB.prepare(
  "INSERT INTO sessions(actor_type,actor_id,actor_label,session_hash,expires_at) VALUES(?,?,?,?,datetime('now','+7 days'))"
 ).bind(type,id,label,h).run();
 return token;
}

function normalizeNickname(s) {
 return String(s||"").normalize("NFKC").toLowerCase()
  .replace(/[\s\p{P}\p{S}\p{Z}\p{Cf}]/gu,"");
}
const forbiddenNames=[
 "帖主","墙主","校长","副校长","管理员","超级管理员",
 "版主","站长","官方账号","官方人员","校方","教务处","管理团队"
];

function isForbiddenNickname(name) {
 const n=normalizeNickname(name);
 return forbiddenNames.some(word=>n.includes(normalizeNickname(word)));
}

let schemaPromise=null;
async function ensureSchema(env){
 if(schemaPromise)return schemaPromise;
 schemaPromise=(async()=>{
  try{
   const cols=(await env.DB.prepare("PRAGMA table_info(posts)").all()).results||[];
   if(cols.length&&!cols.some(c=>c.name==="bump_count")){
    await env.DB.prepare("ALTER TABLE posts ADD COLUMN bump_count INTEGER DEFAULT 0").run();
   }
   const ccols=(await env.DB.prepare("PRAGMA table_info(comments)").all()).results||[];
   if(ccols.length){
    if(!ccols.some(c=>c.name==="reply_to_id"))
     await env.DB.prepare("ALTER TABLE comments ADD COLUMN reply_to_id INTEGER").run();
    if(!ccols.some(c=>c.name==="reply_to_nickname"))
     await env.DB.prepare("ALTER TABLE comments ADD COLUMN reply_to_nickname TEXT").run();
   }
   await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS notice_acks(" +
    "device_hash TEXT PRIMARY KEY," +
    "acked_at TEXT DEFAULT (datetime('now'))" +
    ")"
   ).run();
  }catch(e){console.error("ensureSchema failed:",e)}
 })();
 return schemaPromise;
}

function detectBlockedDevice(info){
 const ua=String(info&&info.ua||"");
 const uaData=(info&&info.uaData)||{};
 const platform=String(uaData.platform||"");
 const pv=String(uaData.platformVersion||"");
 const model=String(uaData.model||"");

 if(/Windows NT 10\.0/.test(ua)||platform==="Windows"){
  if(pv){
   const major=parseInt(pv.split(".")[0],10)||0;
   if(major>=13)return "Windows 11";
   if(major>=1&&major<=10)return "Windows 10";
  }
  return "Windows 10/11";
 }

 if(/^iPhone1[789],/i.test(model))return "iPhone 17/18 系列";
 if(/^MI ?1[78](\s|$)/i.test(model))return "小米 17/18 系列";

 return null;
}

async function handle(request,env) {
 const url=new URL(request.url),path=url.pathname;
 const maintenance=isMaintenance(env);

 // 首页：维护模式下只有管理员/帖主能看到完整页面
 if(path==="/"&&request.method==="GET"){
  let session=null;
  try{session=await getSession(request,env)}catch(e){}
  const privileged=!!(session&&(session.actor_type==="owner"||session.actor_type==="admin"));
  if(maintenance&&!privileged){
   return new Response(maintenanceHtml,{headers:{"Content-Type":"text/html;charset=UTF-8","Cache-Control":"no-store"}});
  }
  return new Response(html,{headers:{"Content-Type":"text/html;charset=UTF-8","Cache-Control":"no-store"}});
 }

 if(!path.startsWith("/api/")) {
  if(env.ASSETS)return env.ASSETS.fetch(request);
  return new Response("Not found",{status:404});
 }

 if(request.method==="POST"){
  const origin=request.headers.get("Origin");
  if(origin&&origin!==url.origin)return json({error:"请求来源不合法"},403);
 }

 await ensureSchema(env);

 const route=path.slice(5);
 const session=await getSession(request,env);
 const privileged=!!(session&&(session.actor_type==="owner"||session.actor_type==="admin"));

 // 设备检测：管理员/帖主直接放行
 if(route==="device-check"&&request.method==="POST"){
  if(privileged)return json({ok:true});
  const b=await body(request);
  const blocked=detectBlockedDevice(b);
  if(blocked)return json({ok:false,reason:blocked});
  return json({ok:true});
 }

 // 声明状态：管理员/帖主视为已确认，不弹声明
 if(route==="notice-status"&&request.method==="POST"){
  if(privileged)return json({acked:true});
  const b=await body(request);
  const did=String(b.device_id||"");
  if(!did)return json({acked:false});
  const h=await hash(did);
  const row=await env.DB.prepare(
   "SELECT 1 AS x FROM notice_acks WHERE device_hash=?"
  ).bind(h).first();
  return json({acked:!!row});
 }

 if(route==="notice-ack"&&request.method==="POST"){
  const b=await body(request);
  const did=String(b.device_id||"");
  if(!did)return json({error:"设备编号缺失"},400);
  const h=await hash(did);
  await env.DB.prepare(
   "INSERT OR IGNORE INTO notice_acks(device_hash) VALUES(?)"
  ).bind(h).run();
  return json({ok:true});
 }

 if(route==="login"&&request.method==="POST"){
  const b=await body(request);
  const account=String(b.account||"").trim();
  const nickname=String(b.nickname||"").trim().slice(0,30);
  const password=String(b.password||"");

  if(!account)return json({error:"请填写账号"},400);

  const special=await env.DB.prepare(
   "SELECT student_no,display_name,role FROM student_accounts WHERE student_no=? AND status='active' AND role IN ('owner','admin')"
  ).bind(account).first();

  let type,id,label;

  if(special){
   if(!env.ADMIN_PASSWORD||!safeEqual(password,env.ADMIN_PASSWORD))
    return json({error:"账号或管理密码不正确"},401);
   type=special.role;id=special.student_no;label=special.display_name;
  }else{
   if(maintenance)
    return json({error:"系统维护中，仅管理员和帖主可登录"},403);
   if(password)return json({error:"普通学生请留空管理密码"},400);
   if(!nickname)return json({error:"普通学生需要填写昵称"},400);
   if(account.length>40)return json({error:"学号格式不正确"},400);
   if(isForbiddenNickname(nickname))
    return json({error:"该昵称包含特殊身份称谓，请更换昵称"},400);

   type="student";id=account;label=nickname;
  }

  const token=await createSession(env,type,id,label);
  return json({ok:true,user:{type,label}},200,{"Set-Cookie":cookieHeader(token,604800)});
 }

 if(route==="logout"&&request.method==="POST"){
  const token=cookie(request,COOKIE);
  if(token)await env.DB.prepare("DELETE FROM sessions WHERE session_hash=?").bind(await hash(token)).run();
  return json({ok:true},200,{"Set-Cookie":clearCookie()});
 }

 // 维护模式：非管理员/帖主的后续接口全部拦截
 if(maintenance&&!privileged){
  return json({error:"系统维护中，请稍后再试"},403);
 }

 // 当前登录身份（刷新页面后恢复前端状态）
 if(route==="me"&&request.method==="GET"){
  if(session)return json({user:{type:session.actor_type,label:session.actor_label}});
  return json({user:{type:"anonymous",label:"匿名访客"}});
 }

 if(route==="posts"&&request.method==="GET"){
  const rows=await env.DB.prepare(
"SELECT id,nickname,category,content,strftime('%Y-%m-%d %H:%M:%S',created_at,'+8 hours') AS created_at,likes,author_type,sort_order,bump_count,"+
   "CASE WHEN author_type<>'owner' AND sort_order=(SELECT MIN(sort_order) FROM posts WHERE author_type<>'owner') THEN 1 ELSE 0 END AS is_top "+
   "FROM posts ORDER BY CASE WHEN author_type='owner' THEN 0 ELSE 1 END,"+
   "CASE WHEN author_type='owner' THEN created_at END DESC,"+
   "CASE WHEN author_type<>'owner' THEN sort_order END ASC,created_at DESC,id DESC LIMIT 100"
  ).all();

  const posts=[];
  for(const p of rows.results||[]){
   const cs=await env.DB.prepare(
    "SELECT id,nickname,content,created_at,author_type,reply_to_id,reply_to_nickname FROM comments WHERE post_id=? ORDER BY created_at ASC,id ASC LIMIT 50"
   ).bind(p.id).all();
   posts.push({...p,comments:cs.results||[]});
  }
  return json({posts});
 }

 if(route==="posts"&&request.method==="POST"){
  const b=await body(request),content=String(b.content||"").trim();
  if(!content||content.length>2000)
   return json({error:"留言不能为空，且不能超过2000字"},400);

  const type=session?.actor_type||"anonymous";
  const label=session?.actor_label||"匿名同学";

  await env.DB.prepare(
   "INSERT INTO posts(nickname,category,content,author_type,author_id,sort_order) "+
   "VALUES(?,?,?,?,?,CASE WHEN ?='owner' THEN 0 ELSE (SELECT COALESCE(MIN(sort_order),0)-1 FROM posts WHERE author_type<>'owner') END)"
  ).bind(label,String(b.category||"其他").slice(0,30),content,type,session?.actor_id||null,type).run();

  return json({ok:true});
 }

 if(route==="comments"&&request.method==="POST"){
  const b=await body(request),id=Number(b.id),content=String(b.content||"").trim();
  if(!Number.isInteger(id)||id<1||!content||content.length>500)
   return json({error:"评论内容不正确"},400);

  const exists=await env.DB.prepare("SELECT id FROM posts WHERE id=?").bind(id).first();
  if(!exists)return json({error:"帖子不存在"},404);

  let replyToId=null,replyToNick=null;
  if(b.reply_to_id!=null&&b.reply_to_id!==""){
   const rid=Number(b.reply_to_id);
   if(Number.isInteger(rid)&&rid>0){
    const rc=await env.DB.prepare(
     "SELECT nickname FROM comments WHERE id=? AND post_id=?"
    ).bind(rid,id).first();
    if(rc){replyToId=rid;replyToNick=rc.nickname}
   }
  }

  await env.DB.prepare(
   "INSERT INTO comments(post_id,nickname,content,author_type,author_id,reply_to_id,reply_to_nickname) VALUES(?,?,?,?,?,?,?)"
  ).bind(id,session?.actor_label||"匿名同学",content,session?.actor_type||"anonymous",session?.actor_id||null,replyToId,replyToNick).run();

  return json({ok:true});
 }

 if(route==="bump"&&request.method==="POST"){
  if(!session||session.actor_type!=="owner")
   return json({error:"只有帖主拥有顶帖权限"},403);

  const b=await body(request),id=Number(b.id);
  if(!Number.isInteger(id)||id<1)
   return json({error:"帖子编号无效"},400);

  const target=await env.DB.prepare(
   "SELECT id,author_type,sort_order,bump_count FROM posts WHERE id=?"
  ).bind(id).first();

  if(!target)return json({error:"帖子不存在"},404);
  if(target.author_type==="owner")
   return json({error:"帖主自己的帖子已经优先展示"},400);

  const previous=await env.DB.prepare(
   "SELECT id,sort_order FROM posts WHERE author_type<>'owner' AND id<>? AND sort_order<? ORDER BY sort_order DESC,id DESC LIMIT 1"
  ).bind(id,target.sort_order).first();

  if(!previous){
   return json({ok:true,top:true,bump_count:Number(target.bump_count||0)});
  }

  await env.DB.batch([
   env.DB.prepare("UPDATE posts SET sort_order=?,bump_count=COALESCE(bump_count,0)+1 WHERE id=?").bind(previous.sort_order,id),
   env.DB.prepare("UPDATE posts SET sort_order=? WHERE id=?").bind(target.sort_order,previous.id)
  ]);

  const minRow=await env.DB.prepare(
   "SELECT MIN(sort_order) AS m FROM posts WHERE author_type<>'owner'"
  ).first();

  return json({ok:true,top:!!(minRow&&minRow.m===previous.sort_order),bump_count:Number(target.bump_count||0)+1});
 }

 if(route==="like"&&request.method==="POST"){
  const b=await body(request),id=Number(b.id);
  if(!Number.isInteger(id)||id<1)return json({error:"帖子编号无效"},400);

  const exists=await env.DB.prepare("SELECT id FROM posts WHERE id=?").bind(id).first();
  if(!exists)return json({error:"帖子不存在"},404);

  const voter=cookie(request,"wall_voter")||randomToken();
  const vh=await hash(voter);

  const result=await env.DB.prepare(
   "INSERT OR IGNORE INTO likes(post_id,voter_hash) VALUES(?,?)"
  ).bind(id,vh).run();

  if(result.meta?.changes){
   await env.DB.prepare("UPDATE posts SET likes=likes+1 WHERE id=?").bind(id).run();
  }

  const headers=cookie(request,"wall_voter")?{}:{"Set-Cookie":"wall_voter="+voter+"; Path=/; Secure; SameSite=Lax; Max-Age=31536000"};
  return json({ok:true},200,headers);
 }

 if(route==="delete"&&request.method==="POST"){
  if(!session||!["owner","admin"].includes(session.actor_type))
   return json({error:"没有删除权限"},403);

  const b=await body(request),id=Number(b.id);
  if(!Number.isInteger(id)||id<1)return json({error:"帖子编号无效"},400);

  await env.DB.prepare("DELETE FROM posts WHERE id=?").bind(id).run();
  return json({ok:true});
 }

 return json({error:"接口不存在"},404);
}

export default {
 async fetch(request,env) {
  try{return await handle(request,env)}
  catch(e){
   console.error("Pages Worker error:",e);
   return json({error:"服务器暂时出现问题，请稍后重试"},500);
  }
 }
};
