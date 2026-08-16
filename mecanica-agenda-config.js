(function(){
  'use strict';
  // FASE 2: use um Supabase exclusivo da Mecânica. Enquanto url/chave estiverem vazios,
  // a agenda funciona em modo local de demonstração no mesmo navegador.
  window.PL_MECHANIC_AGENDA_CONFIG = Object.freeze({
    enabled: true,
    url: '',
    publishableKey: '',
    companySlug: 'tg-embreagem-suspensao',
    useCoreSupabaseSession: false,
    localDemo: true,
    pollSeconds: 30
  });
}());
