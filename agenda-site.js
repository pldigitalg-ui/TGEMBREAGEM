(function(){
  'use strict';
  const A=window.PLMechanicAgenda;if(!A)return;
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const form=$('#bookingForm'),serviceButton=$('#bookingServiceButton'),serviceSheet=$('#serviceSheet'),sheetList=$('#serviceSheetList');if(!form)return;
  let bootstrap=null,selectedService=null,selectedSlot=null;
  const submit=$('#bookingSubmit'),slots=$('#bookingSlots'),dateField=$('#bookingDate'),hiddenService=$('#bookingServiceId'),hiddenTime=$('#bookingTime');
  function toast(msg,type=''){const el=$('#bookingMessage');el.className=`booking-message ${type}`;el.textContent=msg;el.hidden=false;}
  function closeSheet(){serviceSheet?.classList.remove('open');document.body.classList.remove('sheet-open');}
  function openSheet(){serviceSheet?.classList.add('open');document.body.classList.add('sheet-open');}
  function renderServices(){
    sheetList.innerHTML=(bootstrap?.services||[]).map(s=>`<button type="button" class="sheet-service" data-service="${A.esc(s.id)}"><span><strong>${A.esc(s.name)}</strong><small>${A.esc(s.description||'')}</small></span><b>${Number(s.durationMinutes||60)} min</b></button>`).join('')||'<p>Nenhum serviço disponível para solicitação.</p>';
    $$('[data-service]',sheetList).forEach(b=>b.onclick=()=>{selectedService=(bootstrap.services||[]).find(s=>String(s.id)===String(b.dataset.service));hiddenService.value=selectedService?.id||'';serviceButton.querySelector('strong').textContent=selectedService?.name||'Escolher serviço';serviceButton.querySelector('small').textContent=selectedService?`${selectedService.durationMinutes} min reservados para esta avaliação`:'Selecione';closeSheet();selectedSlot=null;hiddenTime.value='';loadSlots();});
  }
  async function loadSlots(){
    slots.innerHTML='';selectedSlot=null;hiddenTime.value='';submit.disabled=true;
    if(!selectedService||!dateField.value){slots.innerHTML='<span class="slot-help">Escolha o serviço e a data para ver os horários disponíveis.</span>';return;}
    slots.innerHTML='<span class="slot-help">Consultando horários…</span>';
    try{const list=await A.availableSlots(selectedService.id,dateField.value);slots.innerHTML=list.length?list.map(s=>`<button type="button" class="time-slot" data-start="${A.esc(s.startTime||s.start_time)}" data-end="${A.esc(s.endTime||s.end_time)}">${A.esc(s.startTime||s.start_time)}</button>`).join(''):'<span class="slot-help warning">Não há mais horários disponíveis nesse dia. Escolha outra data.</span>';$$('[data-start]',slots).forEach(b=>b.onclick=()=>{$$('.time-slot',slots).forEach(x=>x.classList.remove('active'));b.classList.add('active');selectedSlot={startTime:b.dataset.start,endTime:b.dataset.end};hiddenTime.value=b.dataset.start;submit.disabled=false;});}
    catch(e){slots.innerHTML='<span class="slot-help warning">Não consegui carregar os horários agora.</span>';toast(e.message,'error');}
  }
  serviceButton.onclick=openSheet;$('#closeServiceSheet')?.addEventListener('click',closeSheet);serviceSheet?.addEventListener('click',e=>{if(e.target===serviceSheet)closeSheet();});dateField.onchange=loadSlots;
  form.onsubmit=async(e)=>{
    e.preventDefault();if(!selectedService||!selectedSlot){toast('Escolha o serviço, a data e um horário disponível.','error');return;}
    const d=Object.fromEntries(new FormData(form).entries());submit.disabled=true;submit.textContent='Enviando solicitação…';
    try{
      await A.createAppointment({serviceId:selectedService.id,date:d.date,startTime:selectedSlot.startTime,customerName:d.customerName,phone:d.phone,vehicleType:d.vehicleType,vehicleModel:d.vehicleModel,plate:d.plate,notes:d.notes});
      toast(`Solicitação recebida para ${A.brDate(d.date)} às ${selectedSlot.startTime}. Em breve a oficina retornará confirmando seu horário.`,'success');
      form.reset();selectedService=null;selectedSlot=null;hiddenService.value='';hiddenTime.value='';serviceButton.querySelector('strong').textContent='Escolher serviço';serviceButton.querySelector('small').textContent='A duração define os horários disponíveis';slots.innerHTML='<span class="slot-help">Escolha o serviço e a data para ver os horários disponíveis.</span>';submit.textContent='Solicitação enviada ✓';setTimeout(()=>{submit.textContent='Solicitar horário';submit.disabled=true;},2800);
    }catch(err){toast(err.message||'Não foi possível enviar a solicitação.','error');submit.textContent='Solicitar horário';submit.disabled=false;await loadSlots();}
  };
  (async()=>{try{bootstrap=await A.bootstrap();renderServices();const today=A.isoDate();dateField.min=today;const max=new Date();max.setDate(max.getDate()+Number(bootstrap.settings?.maxAdvanceDays||60));dateField.max=A.isoDate(max);const wanted=new URLSearchParams(location.search).get('servico');if(wanted){selectedService=(bootstrap.services||[]).find(s=>String(s.id)===String(wanted));if(selectedService){hiddenService.value=selectedService.id;serviceButton.querySelector('strong').textContent=selectedService.name;serviceButton.querySelector('small').textContent=`${selectedService.durationMinutes} min reservados para esta avaliação`;}}}catch(e){toast(e.message||'Agenda indisponível','error');}})();
}());
