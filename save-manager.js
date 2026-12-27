/* MITOSIS — local save-slot manager */
(() => {
  const SLOTS_KEY='mitosis-saves-v1',ACTIVE_KEY='mitosis-active-save-v1',LEGACY_KEY='mitosis-save';
  const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key)||'null');return value??fallback;}catch{return fallback;}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(error){console.warn('Mitosis storage write failed',error);return false;}};
  const slots=()=>{const value=read(SLOTS_KEY,[]);return Array.isArray(value)?value.filter(s=>s&&typeof s.id==='string'&&s.data&&typeof s.data==='object'):[];};
  const activeId=()=>localStorage.getItem(ACTIVE_KEY)||'';
  const ensure=()=>{let all=slots();if(!all.length){const legacy=read(LEGACY_KEY,null);if(legacy&&typeof legacy==='object'){const slot={id:'save-'+Date.now(),name:'Recovered save',updatedAt:Date.now(),data:legacy};all=[slot];write(SLOTS_KEY,all);localStorage.setItem(ACTIVE_KEY,slot.id);}}if(!all.length){const slot={id:'save-'+Date.now(),name:'Save 1',updatedAt:Date.now(),data:null};all=[slot];write(SLOTS_KEY,all);localStorage.setItem(ACTIVE_KEY,slot.id);}if(!all.some(s=>s.id===activeId()))localStorage.setItem(ACTIVE_KEY,all[0].id);return all;};
  const getActive=()=>{const all=ensure(),slot=all.find(s=>s.id===activeId())||all[0];return slot?.data||null;};
  const save=(data)=>{const all=ensure(),id=activeId(),slot=all.find(s=>s.id===id)||all[0];if(!slot)return false;slot.data=data;slot.updatedAt=Date.now();return write(SLOTS_KEY,all);};
  const create=(name,data)=>{const all=ensure(),slot={id:'save-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:(String(name||'New save').trim().slice(0,32)||'New save'),updatedAt:Date.now(),data:data||null};all.push(slot);if(!write(SLOTS_KEY,all))return false;localStorage.setItem(ACTIVE_KEY,slot.id);return slot.id;};
  const activate=(id)=>{const slot=ensure().find(s=>s.id===id);if(!slot)return false;localStorage.setItem(ACTIVE_KEY,id);return true;};
  const remove=(id)=>{const all=ensure();if(all.length<=1)return false;const next=all.filter(s=>s.id!==id);if(next.length===all.length)return false;if(!write(SLOTS_KEY,next))return false;if(activeId()===id)localStorage.setItem(ACTIVE_KEY,next[0].id);return true;};
  window.MITOSIS_SAVES={list:ensure,activeId,getActive,save,create,activate,remove};
})();