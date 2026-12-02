const {test}=require('node:test');
const assert=require('node:assert/strict');
const r=require('../prototipo/assets/js/regras.js');
const demand=()=>({...r.seed()[1],response:'Documento SEI',sent:'Envio SEI'});
test('sem checador conclui apenas destinatário original, inclusive pelo Kanban',()=>{
 const d={...demand(),checker:''};assert.equal(r.closureError(d,'rafaela'),'');assert.ok(r.movementError(d,'flavia','Concluídas'));assert.ok(r.movementError(d,'rafaela','Em checagem'));
});
test('checagem exige aceite próprio e etapa de checagem',()=>{
 const d=demand();assert.ok(r.reviewDelivery(d,'bruno','Aprovada'));assert.ok(r.acceptCheck(d,'jaime','agora'));assert.equal(r.acceptCheck(d,'bruno','agora'),'');assert.equal(r.reviewDelivery(d,'bruno','Aprovada'),'');assert.equal(r.closureError(d,'rafaela'),'');d.stage='Em execução';assert.ok(r.reviewDelivery(d,'bruno','Aprovada'));
});
test('ajustes exigem motivo e devolvem à execução, impedindo conclusão',()=>{
 const d={...demand(),checkerAccepted:'agora'};assert.ok(r.reviewDelivery(d,'bruno','Ajustes solicitados'));assert.equal(r.reviewDelivery(d,'bruno','Ajustes solicitados','Revisar documento'),'');assert.equal(d.stage,'Em execução');assert.ok(r.closureError(d,'rafaela'));
});
test('subdestinatário não delega nem conclui; original delega',()=>{
 const d=demand();assert.equal(r.canDelegate(d,'flavia'),false);assert.equal(r.canDelegate(d,'rafaela'),true);assert.ok(r.closureError(d,'flavia'));d.stage='Concluídas';assert.equal(r.canDelegate(d,'rafaela'),false);
});
test('ciência individual, sem movimentação manual ou duplicação',()=>{
 const d=r.seed()[2];assert.ok(r.movementError(d,'jaime','Concluídas'));assert.ok(r.movementError(d,'jaime','Em execução'));assert.ok(r.ackScience(d,'bruno','agora'));assert.equal(r.ackScience(d,'rafaela','agora'),'');assert.equal(d.stage,'Recebidas');assert.ok(r.ackScience(d,'rafaela','depois'));assert.equal(r.ackScience(d,'flavia','agora'),'');assert.equal(d.stage,'Concluídas');assert.ok(r.ackScience(d,'flavia','depois'));
});
test('tarefas são opcionais; pendências existentes bloqueiam conclusão',()=>{
 const d={...demand(),checker:'',tasks:[]};assert.equal(r.closureError(d,'rafaela'),'');d.tasks.push({done:false});assert.ok(r.closureError(d,'rafaela'));
});
test('operações rejeitadas preservam os dados',()=>{
 const d=demand();const before=structuredClone(d);
 assert.ok(r.acceptCheck(d,'jaime','agora'));
 assert.ok(r.reviewDelivery(d,'bruno','Aprovada'));
 assert.ok(r.ackScience(d,'bruno','agora'));
 assert.deepEqual(d,before);
});
test('demandas concluídas não reabrem nem aceitam novas indicações',()=>{
 const d={...demand(),stage:'Concluídas'};
 assert.ok(r.movementError(d,'rafaela','Em execução'));
 assert.ok(r.acceptCheck(d,'bruno','agora'));
 assert.equal(r.canChange(d,'rafaela'),false);
});
