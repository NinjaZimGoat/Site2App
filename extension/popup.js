const $=id=>document.getElementById(id);let tab;
chrome.tabs.query({active:true,currentWindow:true},tabs=>{tab=tabs&&tabs[0];if(!tab||!tab.url||!/^https:\/\//i.test(tab.url)){$("site").textContent="Open an HTTPS website first.";$("build").disabled=true;return;}$("site").textContent=tab.title||tab.url;$("appName").value=(tab.title||new URL(tab.url).hostname).replace(/[^\w .-]/g,"").slice(0,40)||"My Website";});
function validPackage(p){return p.length<=120&&/^(?=.{3,120}$)[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*){2,}$/.test(p);}
$("build").addEventListener("click",async()=>{$("build").disabled=true;$("status").textContent="Starting GitHub Actions…";try{
 const c=await new Promise(r=>chrome.storage.local.get(["owner","repo","branch","workflow","token"],r));if(!c.token)throw Error("Open connection settings and save your GitHub token first.");
 const u=new URL(tab.url);if(u.protocol!=="https:")throw Error("Only HTTPS websites are supported.");
 const n=$("appName").value.trim(),p=$("packageId").value.trim();if(!n||n.length>40||/[^a-zA-Z0-9 ._-]/.test(n))throw Error("App name: use 1–40 letters, numbers, spaces, dots, _ or -.");
 if(!validPackage(p))throw Error("Package ID must look like com.example.myapp.");
 const api=`https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/actions/workflows/${encodeURIComponent(c.workflow)}/dispatches`;
 const res=await fetch(api,{method:"POST",headers:{"Accept":"application/vnd.github+json","Authorization":`Bearer ${c.token}`,"X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},body:JSON.stringify({ref:c.branch,inputs:{site_url:u.href,app_name:n,package_id:p}})});
 if(res.status!==204){const d=await res.text();throw Error(`GitHub returned ${res.status}. Check token permissions, repo, branch and workflow filename. ${d.slice(0,200)}`);}
 $("status").textContent="Build requested. Opening GitHub Actions…";chrome.tabs.create({url:`https://github.com/${c.owner}/${c.repo}/actions`});
 }catch(e){$("status").textContent=e.message;}finally{$("build").disabled=false;}});
