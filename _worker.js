const COOKIE = "wall_session";
const DEVICE_COOKIE = "wall_device";
const SWITCH_COOLDOWN_SECONDS = 600;

const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f5f7fb"><title>五中留言墙</title>
<style>
:root{color-scheme:light;--blue:#1677ff;--ink:#202633;--muted:#8993a3;--line:#e8ebf1;--bg:#f5f7fb}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}header{padding:38px 20px 30px;background:rgba(255,255,255,.88);border-bottom:1px solid var(--line)}.wrap,main{max-width:820px;margin:auto}h1{font-size:30px;letter-spacing:-1px;margin:0;font-weight:750}.sub{margin-top:8px;color:var(--muted);font-size:14px}main{padding:22px 15px 10px}.panel,.post{background:#fff;border:1px solid var(--line);border-radius:20px;padding:19px;margin-bottom:15px;box-shadow:0 4px 18px #17233b08}.row{display:flex;align-items:center;gap:9px;flex-wrap:wrap}.between{justify-content:space-between}.muted{font-size:13px;color:var(--muted);line-height:1.6}input,textarea,select{width:100%;border:1px solid #e3e7ee;border-radius:12px;padding:13px 14px;font:inherit;font-size:15px;margin:7px 0 11px;background:#fafbfc;color:var(--ink);outline:none}input:focus,textarea:focus,select:focus{border-color:#8bbcff;background:#fff}textarea{min-height:105px;resize:vertical}button{border:0;border-radius:12px;padding:11px 16px;background:var(--blue);color:white;font-size:14px;font-weight:650;cursor:pointer;min-height:42px}button.secondary{background:#eff5ff;color:#1769d2}button.danger{background:#fff0f0;color:#c43d3d}.hidden{display:none}#status{min-height:18px;color:#1769d2;font-size:13px;margin-top:9px}.section-title{font-size:17px;font-weight:700;margin:0}.post{padding:19px}.owner{border:1.5px solid #e9c777;background:linear-gradient(145deg,#fffaf0,#fff 75%)}.tag{display:inline-block;background:#fff0c8;color:#91610c;padding:5px 10px;border-radius:20px;font-size:12px;font-weight:700}.postbody{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.75;margin:14px 0}.meta{font-size:12px;color:var(--muted)}.comments{border-top:1px solid #eff1f4;margin-top:14px;padding-top:13px}.comment{font-size:14px;padding:8px 0;border-bottom:1px solid #f1f2f5;white-space:pre-wrap;overflow-wrap:anywhere}.comment textarea{min-height:58px}footer{text-align:center;color:#a0a8b5;font-size:12px;padding:28px 15px}.sort-note{color:var(--muted);font-size:12px;margin-top:5px}
</style></head><body><header><div class="wrap"><h1>五中留言墙</h1><div class="sub">让每一份心声，都有被看见的机会。</div></div></header><main>
<section class="panel"><div class="row between"><strong id="identity">当前身份：访客</strong><button class="secondary" id="logout" onclick="logout()" style="display:none">退出登录</button></div><div id="loginArea"><p class="muted">普通学生使用学号和昵称；帖主及管理员需要管理密码验证。</p><input id="account" placeholder="学号或特殊账号编号" autocomplete="username"><input id="nickname" placeholder="你的昵称（普通学生必填）"><input id="password" type="password" placeholder="特殊账号管理密码（普通学生留空）" autocomplete="current-password"><div class="row"><button onclick="login()">进入留言墙</button><button class="secondary" onclick="anonymous()">匿名浏览</button></div></div><div id="status"></div></section>
<section class="panel"><h2 class="section-title">写下你的留言</h2><select id="category"><option>校园生活</option><option>学习交流</option><option>建议反馈</option><option>心情随笔</option><option>其他</option></select><textarea id="content" maxlength="2000" placeholder="想说些什么？请友善表达……"></textarea><button onclick="publish()">发布留言</button></section>
<div class="row between" style="margin:20px 3px 12px"><div><strong>留言广场</strong><div class="sort-note">综合热度排序 · 兼顾新鲜度与点赞</div></div><button class="secondary" onclick="loadPosts()">刷新</button></div><div id="posts"></div></main><footer>五中留言墙 · 请尊重他人，文明交流</footer>
<script>
let me={type:"anonymous",label:"匿名访客"};const $=id=>document.getElementById(id);function msg(t){$("status").textContent=t}
async function api(path,body){const r=await fetch("/api/"+path,{method:body?"POST":"GET",headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined,credentials:"same-origin"});const d=await r.json().catch(()=>({error:"服务器返回异常"}));if(!r.ok)throw Error(d.error||"请求失败");return d}
function updateIdentity(){$("identity").textContent="当前身份："+me.label;$ ("logout").style.display=me.type==="anonymous"?"none":"inline-block"}
async function restoreSession(){try{const d=await api("me");if(d.user){me=d.user;$("loginArea").classList.add("hidden")}updateIdentity()}catch(e){} }
async function login(){const account=$("account").value.trim(),nickname=$("nickname").value.trim(),password=$("password").value;if(!account){msg("请填写学号或账号编号");return}try{const d=await api("login",{account,nickname,password});me=d.user;updateIdentity();$("loginArea").classList.add("hidden");msg("登录成功！");loadPosts()}catch(e){msg(e.message)}}
async function anonymous(){try{await api("logout",{});me={type:"anonymous",label:"匿名访客"};$("loginArea").classList.remove("hidden");updateIdentity();msg("已进入匿名访客模式")}catch(e){msg(e.message)}}
async function logout(){try{await api("logout",{})}catch(e){}me={type:"anonymous",label:"匿名访客"};$("loginArea").classList.remove("hidden");updateIdentity();msg("已退出登录")}
async function publish(){const content=$("content").value.trim();if(!content){msg("请先填写留言内容");return}try{await api("posts",{content,category:$("category").value});$("content").value="";msg("发布成功！");loadPosts()}catch(e){msg(e.message)}}
async function like(id){try{await api("like",{id});loadPosts()}catch(e){msg(e.message)}}async function del(id){if(!confirm("确定永久删除这条帖子及其评论吗？"))return;try{await api("delete",{id});msg("删除成功");loadPosts()}catch(e){msg(e.message)}}async function comment(id){const el=$("comment-"+id),content=el.value.trim();if(!content)return;try{await api("comments",{id,content});el.value="";loadPosts()}catch(e){msg(e.message)}}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function loadPosts(){try{const d=await api("posts");$("posts").innerHTML=d.posts.map(p=>{const owner=p.author_type==="owner";return '<article class="post '+(owner?'owner':'')+'">'+(owner?'<span class="tag">✦ 帖主专属</span>':'')+'<div class="row between" style="margin-top:8px"><strong>'+esc(p.nickname)+'</strong><span class="meta">'+esc(p.category)+' · '+esc(p.created_at)+'</span></div><div class="postbody">'+esc(p.content)+'</div><div class="row" style="margin-top:13px"><button class="secondary" onclick="like('+p.id+')">♥ '+p.likes+'</button>'+((me.type==="owner"||me.type==="admin")?'<button class="danger" onclick="del('+p.id+')">删除</button>':'')+'</div><div class="comments"><strong>评论</strong>'+(p.comments||[]).map(c=>'<div class="comment"><b>'+esc(c.nickname)+'</b>：'+esc(c.content)+'</div>').join('')+'<textarea id="comment-'+p.id+'" maxlength="500" placeholder="写下评论……"></textarea><button class="secondary" onclick="comment('+p.id+')">发送评论</button></div></article>'}).join("")||'<div class="panel muted">还没有留言，来发布第一条吧！</div>'}catch(e){msg(e.message)}}
updateIdentity();restoreSession().then(loadPosts);
</script></body></html>`;
function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json;charset=UTF-8","Cache-Control":"no-store",...headers}})}
function cookie(request,name){const s=request.headers.get("Cookie")||"";const m=s.match(new RegExp("(?:^|;\\s*)"+name+"=([^;]*)"));return m?m[1]:null}
function randomToken(){const a=new Uint8Array(32);crypto.getRandomValues(a);return Array.from(a,x=>x.toString(16).padStart(2,"0")).join("")}
async function hash(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("")}
function safeEqual(a,b){if(typeof a!=="string"||typeof b!=="string")return false;let diff=a.length^b.length;const n=Math.max(a.length,b.length);for(let i=0;i<n;i++)diff|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return diff===0}
function sessionCookie(v,age=604800){return COOKIE+"="+v+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+age}
function deviceCookie(v){return DEVICE_COOKIE+"="+v+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000"}
function clearSessionCookie(){return COOKIE+"=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"}
async function body(r){try{return await r.json()}catch{return {}}}
async function getSession(request,env){const token=cookie(request,COOKIE);if(!token)return null;const h=await hash(token);return await env.DB.prepare("SELECT actor_type,actor_id,actor_label FROM sessions WHERE session_hash=? AND expires_at>datetime('now')").bind(h).first()}
async function createSession(env,type,id,label){const token=randomToken(),h=await hash(token);await env.DB.prepare("INSERT INTO sessions(actor_type,actor_id,actor_label,session_hash,expires_at) VALUES(?,?,?,?,datetime('now','+7 days'))").bind(type,id,label,h).run();return token}
async function handle(request,env){const url=new URL(request.url),path=url.pathname;if(path==="/"&&request.method==="GET")return new Response(html,{headers:{"Content-Type":"text/html;charset=UTF-8","Cache-Control":"no-store"}});if(!path.startsWith("/api/")){if(env.ASSETS)return env.ASSETS.fetch(request);return new Response("Not found",{status:404})}if(request.method==="POST"){const origin=request.headers.get("Origin");if(origin&&origin!==url.origin)return json({error:"请求来源不合法"},403)}const route=path.slice(5);

if(route==="login"&&request.method==="POST"){
const b=await body(request),account=String(b.account||"").trim(),nickname=String(b.nickname||"").trim(),password=String(b.password||"");
if(!account)return json({error:"请填写账号编号"},400);
let type="student",label=nickname||"匿名同学",actorId=await hash(account);
const special=await env.DB.prepare("SELECT student_no,display_name,role,status FROM student_accounts WHERE student_no=?").bind(account).first();
if(special){
if(special.status!=="active")return json({error:"该账号暂不可用"},403);
if(!env.ADMIN_PASSWORD||!safeEqual(password,env.ADMIN_PASSWORD))return json({error:"管理密码不正确"},401);
type=special.role==="owner"?"owner":"admin";
label=special.display_name;
}else{
if(!nickname)return json({error:"普通学生请填写昵称"},400);
if(nickname.length>20)return json({error:"昵称不能超过20个字"},400);
}
const deviceToken=cookie(request,DEVICE_COOKIE)||randomToken();
const deviceHash=await hash(deviceToken);
const previous=await env.DB.prepare("SELECT last_actor_type,last_actor_id,last_switch_at,MAX(0,600-(unixepoch('now')-unixepoch(last_switch_at))) AS remaining FROM device_account_switches WHERE device_hash=?").bind(deviceHash).first();
if(previous&&(previous.last_actor_type!==type||previous.last_actor_id!==actorId)){
const remaining=Number(previous.remaining)||0;
if(remaining>0)return json({error:"这台设备刚刚登录过其他账号，请等待约"+Math.ceil(remaining/60)+"分钟后再切换。"},429);
}
await env.DB.prepare("INSERT INTO device_account_switches(device_hash,last_actor_type,last_actor_id,last_switch_at) VALUES(?,?,?,datetime('now')) ON CONFLICT(device_hash) DO UPDATE SET last_actor_type=excluded.last_actor_type,last_actor_id=excluded.last_actor_id,last_switch_at=datetime('now')").bind(deviceHash,type,actorId).run();
const token=await createSession(env,type,actorId,label);
const headers=new Headers();
headers.append("Set-Cookie",sessionCookie(token));
headers.append("Set-Cookie",deviceCookie(deviceToken));
return new Response(JSON.stringify({ok:true,user:{type,label}}),{status:200,headers});
}
if(route==="me"&&request.method==="GET"){
const s=await getSession(request,env);
return json({user:s?{type:s.actor_type,label:s.actor_label}:{type:"anonymous",label:"匿名访客"}});
}
if(route==="logout"&&request.method==="POST"){
const token=cookie(request,COOKIE);
if(token)await env.DB.prepare("DELETE FROM sessions WHERE session_hash=?").bind(await hash(token)).run();
return json({ok:true},200,{"Set-Cookie":clearSessionCookie()});
}
if(route==="posts"&&request.method==="GET"){
const s=await getSession(request,env);
const rows=await env.DB.prepare("SELECT id,nickname,category,content,created_at,likes,author_type,author_id FROM posts ORDER BY created_at DESC").all();
const posts=(rows.results||[]).map(p=>{
const age=Math.max(0,(Date.now()-new Date(p.created_at.replace(" ","T")+"Z").getTime())/3600000);
return {...p,_score:Math.pow(2,-age/72)};
});
const maxLikes=Math.max(1,...posts.map(p=>Number(p.likes)||0));
for(const p of posts){
const freshness=p._score;
const popularity=Math.log1p(Math.max(0,Number(p.likes)||0))/Math.log1p(maxLikes);
p._score=.7*freshness+.3*popularity;
}
posts.sort((a,b)=>{
if(a.author_type==="owner"&&b.author_type!=="owner")return -1;
if(b.author_type==="owner"&&a.author_type!=="owner")return 1;
return b._score-a._score;
});
const limited=posts.slice(0,100);
for(const p of limited){
const c=await env.DB.prepare("SELECT id,nickname,content,created_at FROM comments WHERE post_id=? ORDER BY created_at ASC").bind(p.id).all();
p.comments=c.results||[];
delete p._score;
}
return json({posts:limited});
}

if(route==="posts"&&request.method==="POST"){
const b=await body(request),content=String(b.content||"").trim(),category=String(b.category||"其他").trim();
if(!content)return json({error:"留言内容不能为空"},400);
if(content.length>2000)return json({error:"留言不能超过2000字"},400);
const s=await getSession(request,env);
const type=s?s.actor_type:"anonymous";
const nickname=s?s.actor_label:"匿名同学";
const authorId=s?s.actor_id:null;
await env.DB.prepare("INSERT INTO posts(nickname,category,content,author_type,author_id) VALUES(?,?,?,?,?)").bind(nickname,category,content,type,authorId).run();
return json({ok:true});
}
if(route==="comments"&&request.method==="POST"){
const b=await body(request),id=Number(b.id),content=String(b.content||"").trim();
if(!Number.isInteger(id)||id<1)return json({error:"帖子编号不正确"},400);
if(!content)return json({error:"评论不能为空"},400);
if(content.length>500)return json({error:"评论不能超过500字"},400);
const exists=await env.DB.prepare("SELECT id FROM posts WHERE id=?").bind(id).first();
if(!exists)return json({error:"这条帖子不存在"},404);
const s=await getSession(request,env);
await env.DB.prepare("INSERT INTO comments(post_id,nickname,content,author_type,author_id) VALUES(?,?,?,?,?)").bind(id,s?s.actor_label:"匿名同学",content,s?s.actor_type:"anonymous",s?s.actor_id:null).run();
return json({ok:true});
}
if(route==="like"&&request.method==="POST"){
const b=await body(request),id=Number(b.id);
if(!Number.isInteger(id)||id<1)return json({error:"帖子编号不正确"},400);
const exists=await env.DB.prepare("SELECT id FROM posts WHERE id=?").bind(id).first();
if(!exists)return json({error:"这条帖子不存在"},404);
let voter=cookie(request,"wall_voter");
const headers={};
if(!voter){voter=randomToken();headers["Set-Cookie"]="wall_voter="+voter+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000";}
const voterHash=await hash(voter);
const result=await env.DB.prepare("INSERT OR IGNORE INTO likes(post_id,voter_hash) VALUES(?,?)").bind(id,voterHash).run();
if(result.meta&&result.meta.changes){
await env.DB.prepare("UPDATE posts SET likes=likes+1 WHERE id=?").bind(id).run();
}
return json({ok:true},200,headers);
}
if(route==="delete"&&request.method==="POST"){
const s=await getSession(request,env);
if(!s||!["owner","admin"].includes(s.actor_type))return json({error:"只有帖主或管理员可以删除帖子"},403);
const b=await body(request),id=Number(b.id);
if(!Number.isInteger(id)||id<1)return json({error:"帖子编号不正确"},400);
await env.DB.prepare("DELETE FROM posts WHERE id=?").bind(id).run();
return json({ok:true});
}
return json({error:"接口不存在"},404);
}
return new Response("Not Found",{status:404});
}
export default {fetch:handle};
