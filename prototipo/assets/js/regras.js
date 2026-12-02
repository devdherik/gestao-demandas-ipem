(function(){
'use strict';

const USERS=[{id:'jaime',name:'Jaime · cadastrador',short:'Jaime'},{id:'rafaela',name:'Rafaela · destinatária original',short:'Rafaela'},{id:'flavia',name:'Flávia · executora',short:'Flávia'},{id:'bruno',name:'Bruno · checador',short:'Bruno'}];
const STAGES=['Recebidas','Em planejamento','Em execução','Aguardando retorno','Em checagem','Concluídas'];const TODAY='2026-10-28';
const short=id=>(USERS.find(u=>u.id===id)||{}).short||'Não indicado';
const seed=()=>[
{id:'D-001',title:'Documentação para cercamento de terreno em Mossoró',origin:'CORED/Inmetro',document:'Ofício 559/2026',external:'0052600.005821/2023-71',internal:'03710001.001860/2026-80',received:'2026-10-20',channel:'E-mail institucional',type:'providencias',owner:'rafaela',executor:'flavia',checker:'bruno',recipients:['rafaela','flavia'],ack:{},stage:'Em planejamento',due:'',requiresReply:true,response:'',sent:'',check:'Pendente',checkNote:'',plan:{what:'Reunir documentação e solicitar apoio técnico',why:'Subsidiar análise do cercamento',where:'Mossoró/RN',when:'A definir com apoio externo',who:'flavia',how:'Levantamento documental e articulação com CORED/DIENG',cost:'A definir'},tasks:[{title:'Reunir referências e documentos disponíveis',executor:'flavia',done:false},{title:'Solicitar apoio técnico especializado',executor:'rafaela',done:false}],history:['Cenário simulado: cadastro por Jaime e encaminhamento a Rafaela.']},
{id:'D-002',title:'Vistoria e resposta sobre imóvel em Macaíba',origin:'CORED/Inmetro',document:'Ofício 563/2026',external:'0052600.005820/2023-27',internal:'03710001.003572/2026-60',received:'2026-10-21',channel:'E-mail institucional',type:'providencias',owner:'rafaela',executor:'flavia',checker:'bruno',recipients:['rafaela','flavia'],ack:{},stage:'Em checagem',due:'2026-10-30',requiresReply:true,response:'Minuta de resposta e referência à vistoria anterior.',sent:'',check:'Pendente',checkNote:'',plan:{what:'Consolidar vistoria e manifestação institucional',why:'Atender ao ofício da CORED',where:'Macaíba/RN',when:'2026-10-30',who:'flavia',how:'Aproveitar documentação anterior e conferir referências',cost:'Sem estimativa neste cenário'},tasks:[{title:'Consolidar registros da vistoria',executor:'flavia',done:true}],history:['Cenário simulado: tarefa executada por Flávia; aguardando checagem de Bruno.']},
{id:'D-003',title:'Ciência de atualização do calendário de operações',origin:'CORED/Inmetro',document:'Comunicação de demonstração',external:'',internal:'',received:'2026-10-28',channel:'E-mail institucional',type:'ciencia',owner:'rafaela',executor:'rafaela',checker:'',recipients:['rafaela','flavia'],ack:{},stage:'Recebidas',due:'',requiresReply:false,response:'',sent:'',check:'Não aplicável',tasks:[],history:['Exemplo fictício apenas para ciência; dois destinatários.']},
{id:'D-004',title:'Consolidar informações para resposta institucional',origin:'IPEM/RN',document:'Memorando de demonstração',external:'',internal:'',received:'2026-10-19',channel:'SEI',type:'providencias',owner:'jaime',executor:'rafaela',checker:'bruno',recipients:['jaime'],ack:{},stage:'Em execução',due:'2026-10-26',requiresReply:true,response:'',sent:'',check:'Pendente',tasks:[],history:['Exemplo fictício para testar filtro de atraso.']}];
function canDelegate(d,u){return d.type==='providencias'&&canChange(d,u)}
function acceptCheck(d,u,stamp){
 if(d.type!=='providencias'||!d.checker||d.checker!==u)return 'Somente o checador indicado pode aceitar a indicação.';
 if(d.stage==='Concluídas')return 'Demanda concluída.';
 if(d.checkerAccepted)return 'Indicação já aceita.';
 d.checkerAccepted=stamp;return '';
}
function reviewDelivery(d,u,result,note=''){
 if(d.type!=='providencias'||!d.checker||d.checker!==u)return 'Somente o checador indicado pode registrar a checagem.';
 if(d.stage!=='Em checagem')return 'Encaminhe a entrega para checagem antes de avaliar.';
 if(!d.checkerAccepted)return 'Aceite a indicação de checador antes de avaliar.';
 if(!['Aprovada','Ajustes solicitados'].includes(result))return 'Resultado inválido.';
 if(result==='Ajustes solicitados'&&!note.trim())return 'Informe os ajustes necessários.';
 d.check=result;d.checkNote=note.trim();if(result==='Ajustes solicitados')d.stage='Em execução';return '';
}
function canChange(d,u){return d.owner===u&&d.stage!=='Concluídas'}
function closureError(d,u){if(d.type==='ciencia')return 'Demandas para ciência são concluídas somente após todos confirmarem.';if(d.owner!==u)return 'A conclusão cabe à pessoa que recebeu originalmente a demanda.';if(d.checker&&(!d.checkerAccepted||d.check!=='Aprovada'))return 'Aguarde a aprovação da checagem antes de concluir.';if(d.tasks.some(t=>!t.done))return 'Existem tarefas pendentes.';if(d.requiresReply&&(!d.response.trim()||!d.sent.trim()))return 'Registre a resposta e a referência de envio antes de concluir.';return '';}
function movementError(d,u,to){if(!STAGES.includes(to))return 'Etapa inválida.';if(d.stage==='Concluídas')return 'Reabertura ainda não definida. Reinicie o cenário para testar novamente.';if(d.type==='ciencia'&&to!==d.stage)return 'Demandas para ciência avançam pelas confirmações individuais.';if(to==='Em checagem'&&!d.checker)return 'Não há checador indicado; esta demanda dispensa checagem.';return to==='Concluídas'?closureError(d,u):'';}
function ackScience(d,u,stamp){if(d.stage==='Concluídas')return 'Demanda concluída.';if(!d.recipients.includes(u))return 'Você não é destinatário para ciência.';if(d.ack[u])return 'Sua ciência já está registrada.';d.ack[u]=stamp;if(d.type==='ciencia'&&d.recipients.every(x=>d.ack[x]))d.stage='Concluídas';return '';}
function filtered(data,f,u){return data.filter(d=>{let text=[d.id,d.title,d.document,d.external,d.internal].join(' ').toLocaleLowerCase('pt-BR');let late=!!d.due&&d.due<TODAY&&d.stage!=='Concluídas';let soon=!!d.due&&d.due>=TODAY&&d.due<='2026-11-04'&&d.stage!=='Concluídas';return (!f.q||text.includes(f.q.toLocaleLowerCase('pt-BR')))&&(!f.origin||d.origin===f.origin)&&(!f.responsible||d.executor===f.responsible)&&(!f.type||d.type===f.type)&&(!f.status||d.stage===f.status)&&(!f.from||d.received>=f.from)&&(!f.to||d.received<=f.to)&&(!f.mine||[d.owner,d.executor,...d.recipients].includes(u)||d.checker===u)&&(!f.pending||d.recipients.includes(u)&&!d.ack[u])&&(!f.deadline||f.deadline==='late'&&late||f.deadline==='soon'&&soon||f.deadline==='none'&&!d.due);});}
const api={USERS,STAGES,TODAY,short,seed,canChange,canDelegate,acceptCheck,reviewDelivery,closureError,movementError,ackScience,filtered};
if(typeof module!=='undefined')module.exports=api;else globalThis.KanbanRules=api;
})();
