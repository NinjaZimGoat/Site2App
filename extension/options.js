const $=id=>document.getElementById(id);
chrome.storage.local.get(["owner","repo","branch","workflow","token"],v=>{for(const k of ["owner","repo","branch","workflow","token"])if(v[k])$(k).value=v[k];});
$("save").addEventListener("click",()=>{const v=Object.fromEntries(["owner","repo","branch","workflow","token"].map(k=>[k,$(k).value.trim()]));if(Object.values(v).some(x=>!x)){$("status").textContent="Fill in every field.";return;}chrome.storage.local.set(v,()=>$("status").textContent="Settings saved on this device.");});
