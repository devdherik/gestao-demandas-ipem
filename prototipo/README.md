# Quadro Kanban

Abra `index.html` no navegador. Alterne Jaime, Rafaela, Flávia e Bruno para experimentar as permissões. Os exemplos são fictícios.

Combine os filtros e abra um cartão para consultar detalhes, confirmar ciência, planejar tarefas e registrar checagem. Arraste os cartões ou use o seletor de etapa. Só o destinatário original altera o executor e conclui providências; demandas de ciência encerram após todos confirmarem.

Os anexos são selecionados e removidos nos detalhes. Nada é enviado ou salvo: recarregar descarta dados e arquivos. As permissões são simuladas no navegador e precisarão de validação no servidor na aplicação real.

HTML, estilos e comportamento ficam separados em `index.html`, `assets/css/kanban.css` e `assets/js/kanban.js`.

Verificados em Node: sintaxe, movimentação, restrição de executor, ciência coletiva e filtros combinados. Revisão visual e interação com anexos no navegador permanecem pendentes. Os nomes das etapas e a exigência de aprovação pelo checador devem ser validados pela equipe.

## Revisão de 01/12/2026

RN04 confirmada: checagem obrigatória apenas com checador indicado. O próprio checador aceita a indicação e avalia a entrega na etapa de checagem. Sem indicação, não se entra nessa etapa. Somente o destinatário original delega tarefas; o subdestinatário não repassa. Ciência exclusiva avança pelas confirmações individuais.

Execute `node --test tests/regras.test.cjs`. O modelo mantém um destinatário original por demanda; os destinatários de ciência não são múltiplos responsáveis por providências. Reabertura, cancelamento e conclusão coletiva de providências permanecem pendentes. Exigência de resposta e invalidação da aprovação após edições continuam hipóteses do piloto.

## Interface e testes

As regras ficam em `assets/js/regras.js`; `kanban.js` cuida da interface. O HTML carrega os dois nessa ordem. A conclusão mostra o motivo do bloqueio; o aceite habilita a avaliação somente em checagem. O campo Quem acompanha o executor definido pelo destinatário original.

Testes de regras: `npm test`. Para testar a interface: `npm install`, `npx playwright install chromium` e `npm run test:interface`. O teste cobre permissões, aceite, aprovação, conclusão, ciência coletiva e largura de tela de 390 px. Dados continuam temporários, sem armazenamento ou autenticação.
