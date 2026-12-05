const COOKIE = "wall_session";
const SESSION_DAYS = 7;

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta name="theme-color" content="#f4f8ff">
<title>校园留言墙</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f3f7ff;color:#24334d;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
header{background:linear-gradient(120deg,#1769dc,#65a7ff);color:white;padding:30px 20px 36px}
.wrap{max-width:850px;margin:auto}
h1{margin:0;font-size:30px;letter-spacing:1px}
.sub{opacity:.9;margin-top:9px}
main{max-width:850px;margin:22px auto;padding:0 14px}
.panel,.post{background:white;border:1px solid #e4ebf6;border-radius:18px;padding:18px;margin-bottom:16px;box-shadow:0 5px 20px #193d7010}
input,textarea,select{width:100%;padding:13px;border:1px solid #dce5f2;border-radius:11px;font:inherit;margin:7px 0 12px;background:#fbfdff}
textarea{min-height:105px;resize:vertical}
button{border:0;border-radius:11px;padding:11px 17px;background:#246fe0;color:white;font-size:14px;font-weight:600;cursor:pointer}
button.secondary{background:#edf3ff;color:#2866c5}
button.danger{background:#fff0f0;color:#c33}
.row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}
.muted{color:#8290a5;font-size:13px}
.post h3{margin:8px 0 12px;white-space:pre-wrap;overflow-wrap:anywhere}
.postbody{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7}
.meta{font-size:12px;color:#8996a8}
.owner{border:2px solid #e7bd63;background:linear-gradient(145deg,#fffaf0,#fff 65%);box-shadow:0 8px 28px #c48d2520}
.owner .tag{display:inline-block;background:#fff0c9;color:#91610c;padding:5px 10px;border-radius:20px;font-size:12px;font-weight:bold}
.comments{border-top:1px solid #edf0f5;margin-top:14px;padding-top:12px}
.comment{font-size:14px;padding:8px 0;border-bottom:1px solid #f0f2f6;white-space:pre-wrap}
.hidden{display:none}
#status{margin:10px 0;color:#2866c5;font-size:13px}
footer{text-align:center;color:#98a4b5;font-size:12px;padding:25px}
</style>
</head>
<body>
<header><div class="wrap">
<h1>校园留言墙</h1>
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
</select>
<textarea id="content" maxlength="2000" placeholder="想说些什么？请友善表达……"></textarea>
<button onclick="publish()">发布留言</button>
</section>

<div class="row" style="justify-content:space-between;margin:20px 3px">
<strong>最新留言</strong>
<button class="secondary" onclick="loadPosts()">刷新</button>
</div>
<div id="posts"></div>
</main>
<footer>校园留言墙 · 请尊重他人，文明交流</footer>

<script>
let me={type:"anonymous",label:"匿名访客"};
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
function updateIdentity(){
 $("identity").textContent="当前身份："+me.label;
 $("logout").style.display=me.type==="anonymous"?"none":"inline-block";
}
async function login(){
 const account=$("account").value.trim();
 const nickname=$("nickname").value.trim();
 const password=$("password").value;
 if(!account){msg("请填写学号或账号编号");return}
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
 }catch(e){msg(e.message)}
}
async function logout(){
 try{await api("logout",{})}catch(e){}
 me={type:"anonymous",label:"匿名访客"};
 $("loginArea").classList.remove("hidden");
 updateIdentity();msg("已退出登录");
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
async function comment(id){
 const el=$("comment-"+id);
 const content=el.value.trim();
 if(!content)return;
 try{await api("comments",{id,content});el.value="";loadPosts()}catch(e){msg(e.message)}
}
function esc(s){
 return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
async function loadPosts(){
 try{
  const d=await api("posts");
  $("posts").innerHTML=d.posts.map(p=>{
   const owner=p.author_type==="owner";
   return '<article class="post '+(owner?'owner':'')+'">'+
    (owner?'<span class="tag">✦ 帖主专属</span>':'')+
    '<div class="row" style="justify-content:space-between;margin-top:8px">'+
    '<strong>'+esc(p.nickname)+'</strong><span class="meta">'+esc(p.category)+' · '+esc(p.created_at)+'</span></div>'+
    '<div class="postbody">'+esc(p.content)+'</div>'+
    '<div class="row" style="margin-top:13px"><button class="secondary" onclick="like('+p.id+')">♥ '+p.likes+'</button>'+
    ((me.type==="owner"||me.type==="admin")?'<button class="danger" onclick="del('+p.id+')">删除</button>':'')+
    '</div><div class="comments"><strong>评论</strong>'+
    (p.comments||[]).map(c=>'<div class="comment"><b>'+esc(c.nickname)+'</b>：'+esc(c.content)+'</div>').join('')+
    '<textarea id="comment-'+p.id+'" maxlength="500" placeholder="写下评论……" style="min-height:55px"></textarea>'+
    '<button class="secondary" onclick="comment('+p.id+')">发送评论</button></div></article>';
  }).join("")||'<div class="panel muted">还没有留言，来发布第一条吧！</div>';
 }catch(e){msg(e.message)}
}
updateIdentity();
loadPosts();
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
 const m=s.match(new RegExp("(?:^|;\\s*)"+name+"=([^;]*)"));
 return m?m[1]:null;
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
function userOf(s) {
 return {type:s.actor_type,label:s.actor_label||"匿名访客"};
}
async function handle(request,env) {
 const url=new URL(request.url),path=url.pathname;
 if(path==="/"&&request.method==="GET")
  return new Response(html,{headers:{"Content-Type":"text/html;charset=UTF-8","Cache-Control":"no-store"}});
 if(!path.startsWith("/api/")) {
  if(env.ASSETS) return env.ASSETS.fetch(request);
  return new Response("Not found",{status:404});
 }
 if(request.method==="POST"){
  const origin=request.headers.get("Origin");
  if(origin&&origin!==url.origin)return json({error:"请求来源不合法"},403);
 }
 const route=path.slice(5);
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
   if(password)return json({error:"普通学生请留空管理密码"},400);
   if(!nickname)return json({error:"普通学生需要填写昵称"},400);
   if(account.length>40)return json({error:"学号格式不正确"},400);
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
 if(route==="posts"&&request.method==="GET"){
  const rows=await env.DB.prepare(
   "SELECT id,nickname,category,content,created_at,likes,author_type FROM posts ORDER BY CASE WHEN author_type='owner' THEN 0 ELSE 1 END,created_at DESC LIMIT 100"
  ).all();
  const posts=[];
  for(const p of rows.results||[]){
   const cs=await env.DB.prepare(
    "SELECT nickname,content,created_at FROM comments WHERE post_id=? ORDER BY created_at ASC LIMIT 50"
   ).bind(p.id).all();
   posts.push({...p,comments:cs.results||[]});
  }
  return json({posts});
 }
 const session=await getSession(request,env);
 if(route==="posts"&&request.method==="POST"){
  const b=await body(request),content=String(b.content||"").trim();
  if(!content||content.length>2000)return json({error:"留言不能为空，且不能超过2000字"},400);
  const type=session?.actor_type||"anonymous";
  const label=session?.actor_label||"匿名同学";
  await env.DB.prepare(
   "INSERT INTO posts(nickname,category,content,author_type,author_id) VALUES(?,?,?,?,?)"
  ).bind(label,String(b.category||"其他").slice(0,30),content,type,session?.actor_id||null).run();
  return json({ok:true});
 }
 if(route==="comments"&&request.method==="POST"){
  const b=await body(request),id=Number(b.id),content=String(b.content||"").trim();
  if(!Number.isInteger(id)||id<1||!content||content.length>500)return json({error:"评论内容不正确"},400);
  const exists=await env.DB.prepare("SELECT id FROM posts WHERE id=?").bind(id).first();
  if(!exists)return json({error:"帖子不存在"},404);
  await env.DB.prepare(
   "INSERT INTO comments(post_id,nickname,content,author_type,author_id) VALUES(?,?,?,?,?)"
  ).bind(id,session?.actor_label||"匿名同学",content,session?.actor_type||"anonymous",session?.actor_id||null).run();
  return json({ok:true});
 }
 if(route==="like"&&request.method==="POST"){
  const b=await body(request),id=Number(b.id);
  if(!Number.isInteger(id)||id<1)return json({error:"帖子编号无效"},400);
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
