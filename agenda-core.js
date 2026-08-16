(function(){
  'use strict';
  const cfg=window.PL_MECHANIC_AGENDA_CONFIG||{};
  const site=window.PLMechanicSite||{};
  const K={appointments:'plmec_appointments_v4',services:'plmec_services_v4',hours:'plmec_hours_v4',settings:'plmec_schedule_settings_v4'};
  const BLOCKING_STATUSES=new Set(['SOLICITADO','AGENDADO','CONFIRMADO','AGUARDANDO_CLIENTE','CHEGOU','EM_ATENDIMENTO']);
  const clone=(v)=>JSON.parse(JSON.stringify(v));
  const uid=()=>('ag_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,9));
  const esc=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  const pad=(n)=>String(n).padStart(2,'0');
  const isoDate=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const minutes=(t)=>{const [h,m]=String(t||'00:00').split(':').map(Number);return h*60+m;};
  const hhmm=(m)=>`${pad(Math.floor(m/60))}:${pad(m%60)}`;
  const brDate=(v)=>{const p=String(v||'').split('-');return p.length===3?`${p[2]}/${p[1]}/${p[0]}`:String(v||'');};
  function defaultsServices(){
    return (site.services||[]).map((s,i)=>({id:s.id||`local_service_${i+1}`,name:s.title,description:s.text||'',durationMinutes:Number(s.durationMinutes||60),active:s.active!==false,sortOrder:i+1}));
  }
  function defaultsHours(){
    const configured=site.schedule?.businessHours||{};const rows=[];
    Object.entries(configured).forEach(([weekday,windows])=>(windows||[]).forEach((w,i)=>rows.push({id:`local_h_${weekday}_${i}`,weekday:Number(weekday),openTime:w[0],closeTime:w[1],active:true})));
    return rows;
  }
  function settings(){return {...{slotStepMinutes:30,minLeadMinutes:60,maxAdvanceDays:60},...(site.schedule||{}),...read(K.settings,{})};}
  function read(key,fallback){try{const x=JSON.parse(localStorage.getItem(key)||'null');return x??clone(fallback);}catch{return clone(fallback);}}
  function write(key,value){localStorage.setItem(key,JSON.stringify(value));return value;}
  function localServices(){const v=read(K.services,null);return Array.isArray(v)?v:write(K.services,defaultsServices());}
  function localHours(){const v=read(K.hours,null);return Array.isArray(v)?v:write(K.hours,defaultsHours());}
  function localAppointments(){return read(K.appointments,[]);}
  function online(){return Boolean(cfg.enabled&&cfg.url&&cfg.publishableKey&&cfg.companySlug);}
  async function coreSession(){if(!cfg.useCoreSupabaseSession||!window.PLCloud?.getSession)return null;try{return await window.PLCloud.getSession();}catch{return null;}}
  async function rpc(name,body={},authenticated=false){
    if(!online())throw new Error('Agenda online ainda não configurada.');
    const headers={'Content-Type':'application/json','apikey':cfg.publishableKey};
    if(authenticated){const s=await coreSession();if(!s?.access_token)throw new Error('Entre novamente no sistema para administrar a agenda.');headers.Authorization=`Bearer ${s.access_token}`;}
    const r=await fetch(`${cfg.url.replace(/\/$/,'')}/rest/v1/rpc/${name}`,{method:'POST',headers,body:JSON.stringify(body)});
    const text=await r.text();let data=null;try{data=text?JSON.parse(text):null;}catch{data=text;}
    if(!r.ok)throw new Error(data?.message||data?.hint||String(data||`Erro ${r.status}`));return data;
  }
  async function bootstrap(){
    if(online()){const data=await rpc('public_booking_bootstrap',{p_company_slug:cfg.companySlug});if(data)return data;}
    return {company:{name:site.businessName||'Sua Oficina',slug:cfg.companySlug},services:localServices().filter(s=>s.active!==false),hours:localHours().filter(h=>h.active!==false),settings:settings(),mode:'LOCAL'};
  }
  function isBlocking(status){return BLOCKING_STATUSES.has(String(status||'').toUpperCase());}
  function localAvailable(serviceId,date,ignoreAppointmentId=''){
    const services=localServices(),service=services.find(s=>String(s.id)===String(serviceId));if(!service)return [];
    const dateObj=new Date(`${date}T12:00:00`);if(Number.isNaN(dateObj.getTime()))return [];
    const s=settings(),today=isoDate();const max=new Date();max.setDate(max.getDate()+Number(s.maxAdvanceDays||60));if(date<today||date>isoDate(max))return [];
    const weekday=dateObj.getDay(),windows=localHours().filter(h=>h.active!==false&&Number(h.weekday)===weekday);
    const appts=localAppointments().filter(a=>a.date===date&&String(a.id)!==String(ignoreAppointmentId)&&isBlocking(a.status));
    const duration=Math.max(5,Number(service.durationMinutes||60)),step=Math.max(5,Number(s.slotStepMinutes||30)),now=new Date(),result=[];
    for(const w of windows){const start=minutes(w.openTime),end=minutes(w.closeTime);for(let m=start;m+duration<=end;m+=step){const endM=m+duration;const collision=appts.some(a=>{const a0=minutes(a.startTime),a1=minutes(a.endTime);return m<a1&&endM>a0;});if(collision)continue;if(date===today){const candidate=new Date(`${date}T${hhmm(m)}:00`);if(candidate.getTime()<now.getTime()+Number(s.minLeadMinutes||0)*60000)continue;}result.push({startTime:hhmm(m),endTime:hhmm(endM)});}}
    return result;
  }
  async function availableSlots(serviceId,date,ignoreAppointmentId=''){
    if(online())return (await rpc('get_public_available_slots',{p_company_slug:cfg.companySlug,p_service_id:serviceId,p_date:date}))||[];
    return localAvailable(serviceId,date,ignoreAppointmentId);
  }
  function normalizePhone(v){return String(v||'').replace(/\D/g,'').slice(0,15);}
  function whatsappPhone(v){const n=normalizePhone(v);if(!n)return '';if(n.startsWith('55'))return n;if(n.length===10||n.length===11)return '55'+n;return n;}
  function whatsappUrl(phone,message){const p=whatsappPhone(phone);return p?`https://wa.me/${p}?text=${encodeURIComponent(message)}`:'';}
  function confirmationMessage(a){return `Olá, ${a.customerName||a.customer_name||'cliente'}! 👋\n\nSeu horário foi *confirmado* pela oficina.\n\n🚗 ${a.vehicleModel||a.vehicle_model||a.vehicleType||a.vehicle_type||'Veículo'}${a.plate?` · ${a.plate}`:''}\n🔧 ${a.serviceName||a.service_name||'Atendimento'}\n📅 ${brDate(a.date||a.appointment_date)}\n🕐 ${a.startTime||a.start_time}${(a.endTime||a.end_time)?` às ${a.endTime||a.end_time}`:''}\n\nSe precisar alterar o horário, fale com a gente por aqui.`;}
  function rejectionMessage(a){return `Olá, ${a.customerName||a.customer_name||'cliente'}! 👋\n\nRecebemos sua solicitação de horário para ${brDate(a.date||a.appointment_date)} às ${a.startTime||a.start_time}, mas infelizmente não conseguimos confirmar esse horário.\n\nFale com a gente por aqui e vamos encontrar outro horário para você.`;}
  function suggestionMessage(a,newStart,newEnd){return `Olá, ${a.customerName||a.customer_name||'cliente'}! 👋\n\nRecebemos sua solicitação, mas não conseguimos confirmar o horário original. Temos disponibilidade em:\n\n🚗 ${a.vehicleModel||a.vehicle_model||a.vehicleType||a.vehicle_type||'Veículo'}${a.plate?` · ${a.plate}`:''}\n🔧 ${a.serviceName||a.service_name||'Atendimento'}\n📅 ${brDate(a.date||a.appointment_date)}\n🕐 *${newStart}${newEnd?` às ${newEnd}`:''}*\n\nPode nos responder por aqui confirmando se esse novo horário funciona para você.`;}
  async function createAppointment(data){
    if(online())return await rpc('create_public_appointment',{p_company_slug:cfg.companySlug,p_service_id:data.serviceId,p_date:data.date,p_start_time:data.startTime,p_customer_name:data.customerName,p_phone:normalizePhone(data.phone),p_vehicle_type:data.vehicleType||'Carro',p_vehicle_model:data.vehicleModel||'',p_plate:String(data.plate||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,7),p_notes:data.notes||''});
    const service=localServices().find(s=>String(s.id)===String(data.serviceId));if(!service)throw new Error('Serviço não encontrado.');
    if(!localAvailable(data.serviceId,data.date).some(s=>s.startTime===data.startTime))throw new Error('Este horário acabou de ficar indisponível. Escolha outro.');
    const endTime=hhmm(minutes(data.startTime)+Number(service.durationMinutes||60));
    const item={id:uid(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),date:data.date,startTime:data.startTime,endTime,serviceId:service.id,serviceName:service.name,durationMinutes:service.durationMinutes,customerName:data.customerName,phone:normalizePhone(data.phone),vehicleType:data.vehicleType||'Carro',vehicleModel:data.vehicleModel||'',plate:String(data.plate||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,7),notes:data.notes||'',status:'SOLICITADO',source:'SITE'};
    const rows=localAppointments();rows.push(item);write(K.appointments,rows);window.dispatchEvent(new CustomEvent('plmec:appointment-created',{detail:item}));return item;
  }
  async function todayAppointments(date=isoDate()){
    if(online()&&cfg.useCoreSupabaseSession)return (await rpc('mechanic_appointments_for_day',{p_date:date},true))||[];
    return localAppointments().filter(a=>a.date===date).sort((a,b)=>a.startTime.localeCompare(b.startTime));
  }
  async function pendingAppointments(){
    if(online()&&cfg.useCoreSupabaseSession)return (await rpc('mechanic_pending_appointment_requests',{},true))||[];
    const today=isoDate();return localAppointments().filter(a=>a.date>=today&&['SOLICITADO','AGENDADO','AGUARDANDO_CLIENTE'].includes(String(a.status||'').toUpperCase())).sort((a,b)=>(a.date+a.startTime).localeCompare(b.date+b.startTime));
  }
  async function updateAppointmentStatus(id,status,note=''){
    if(online()&&cfg.useCoreSupabaseSession)return await rpc('mechanic_update_appointment_status',{p_appointment_id:id,p_status:status,p_note:note||''},true);
    const rows=localAppointments(),item=rows.find(a=>String(a.id)===String(id));if(!item)throw new Error('Agendamento não encontrado.');
    item.status=status;item.statusNote=note||'';item.updatedAt=new Date().toISOString();if(status==='CONFIRMADO'){item.confirmedAt=item.updatedAt;}if(['RECUSADO','CANCELADO'].includes(status)){item.rejectedAt=item.updatedAt;}write(K.appointments,rows);window.dispatchEvent(new CustomEvent('plmec:appointment-updated',{detail:item}));return item;
  }
  async function rescheduleAppointment(id,newStartTime){
    if(online()&&cfg.useCoreSupabaseSession)return await rpc('mechanic_reschedule_appointment',{p_appointment_id:id,p_new_start_time:newStartTime},true);
    const rows=localAppointments(),item=rows.find(a=>String(a.id)===String(id));if(!item)throw new Error('Agendamento não encontrado.');
    const service=localServices().find(s=>String(s.id)===String(item.serviceId));if(!service)throw new Error('Serviço não encontrado.');
    const slot=localAvailable(item.serviceId,item.date,item.id).find(s=>s.startTime===newStartTime);if(!slot)throw new Error('Esse novo horário não está mais disponível.');
    item.startTime=slot.startTime;item.endTime=slot.endTime;item.status='AGUARDANDO_CLIENTE';item.updatedAt=new Date().toISOString();write(K.appointments,rows);window.dispatchEvent(new CustomEvent('plmec:appointment-updated',{detail:item}));return item;
  }
  async function adminLoadConfig(){if(online()&&cfg.useCoreSupabaseSession)return await rpc('mechanic_admin_booking_config',{},true);return {services:localServices(),hours:localHours(),settings:settings(),mode:'LOCAL'};}
  async function adminSaveConfig(data){if(online()&&cfg.useCoreSupabaseSession)return await rpc('mechanic_save_booking_config',{p_services:data.services,p_hours:data.hours,p_settings:data.settings},true);write(K.services,data.services);write(K.hours,data.hours);write(K.settings,data.settings);return {ok:true,mode:'LOCAL'};}
  window.PLMechanicAgenda=Object.freeze({cfg,esc,isoDate,brDate,online,bootstrap,availableSlots,createAppointment,todayAppointments,pendingAppointments,updateAppointmentStatus,rescheduleAppointment,adminLoadConfig,adminSaveConfig,localServices,localHours,settings,whatsappUrl,confirmationMessage,rejectionMessage,suggestionMessage});
}());
