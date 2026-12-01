# HIX — orquestração governada do ecossistema fotônico

**Revisão:** 1.0 · **Estado:** contrato arquitetural/documental; não declara runtime completo ou integrações externas executadas.  
**Identidade:** HIX = Harness = Harness ParametrIX. ParametrIX incorpora HIX; VUC e OIX mantêm seus próprios domínios.

## 1. Objetivo

Orquestrar agentes e ferramentas para projetar, analisar, integrar e manter o computador heterogêneo portátil com PIC isolado e ecossistema externo: carregadores, baterias, docks, fibras, fontes, transceptores, periféricos, instrumentos, produção, manutenção e fim de vida.

HIX não substitui CAD/CAE/CAM do ParametrIX, pesquisa fotônica do OIX, nem verificadores independentes do VUC.

## 2. Domínios e autoridade

| Domínio | Autoridade | HIX pode | HIX não pode |
|---|---|---|---|
| Produto/CAD | ParametrIX | encaminhar tarefa e capturar artefatos | declarar geometria fabricável sem prova |
| CAE | ParametrIX + solver | preparar execução e guardar logs | chamar estimativa de medição |
| Fotônica | OIX | consultar catálogo e taxonomia | inventar gate ou claim de paper |
| Evidência | VUC | enviar bundle e consumir resultado | emitir/alterar PASS ou assinar prova |
| Fabricação | foundry/process owner | acompanhar documentos e gates | autorizar processo sem sign-off |
| Sistema/release | owner de produto e revisão humana | compor relatórios e decisões | publicar release sem aprovação |

## 3. Papéis de agente

| Papel lógico | Responsabilidade | Artefatos | Aprovação humana |
|---|---|---|---|
| Product/System Architect | requisitos, interfaces, ADR, decomposição | arquitetura, matriz de rastreabilidade | baseline e mudança de escopo |
| Photonics Research Agent | paper claims, stack, dispositivos, gates | OIX catalog, DOI, BibTeX | seleção de tecnologia |
| PIC CAD Agent | geometria/layout e ports | ParametrIX CAD, layout, ports | design review |
| CAE Agent | óptica, RF, elétrica, térmica, mecânica | solvers, modelos, relatórios | método, hipóteses, critérios |
| Power/Battery Agent | carregador, bateria, BMS, PMIC | BOM, datasheets, análise de energia | química e fornecedor |
| Package/Mechanical Agent | die, interposer, enclosure, dock | CAD, GD&T, assembly stack | desenho liberado |
| CAM/Manufacturing Agent | processo, traveler, DRC, fornecedores | PDK, CAM, quality records | foundry/process owner |
| Verification Agent | schema, hashes, testes, claims | VUC CLI/API/MCP | revisão de exceções |
| Integration/Test Agent | bring-up, instrumentação e sistema | fixtures, logs, measurements | aceite de teste |
| Supply/Service Agent | MPN, lead time, lifecycle, spare parts | BOM, fornecedor, manutenção | fornecedor/contrato |
| Release Manager Agent | matriz de gates e release notes | ledger, approvals, CI | release final |

Papéis de referência; não declaram agentes implementados ou credenciais de ferramentas disponíveis.

## 4. Sequência de execução

~~~mermaid
sequenceDiagram
  actor Human as Engenheiro / aprovador
  participant HIX
  participant P as ParametrIX
  participant O as OIX
  participant S as Solver / instrumento
  participant V as VUC
  participant M as Foundry / fornecedor
  Human->>HIX: tarefa + escopo + autorização
  HIX->>P: requisitos / CAD / BOM
  HIX->>O: referências / claims / taxonomia de gates
  O-->>HIX: proveniência + limites
  P-->>HIX: artefatos versionados
  HIX->>S: execução autorizada CAE/teste
  S-->>HIX: logs + resultados + ambiente
  HIX->>V: bundle + hashes + critérios
  V-->>HIX: PASS / FAIL / BLOCKED / UNVERIFIED
  alt CAM requer autorização fabril
    HIX->>M: pacote para revisão autorizada
    M-->>HIX: DRC/process sign-off ou rejeição
  else dados de processo ausentes
    HIX-->>Human: BLOCKED; não despachar fabricação
  end
  HIX-->>Human: relatório com evidências e pendências
  Human->>HIX: aprovação explícita de release
~~~

## 5. Política de ferramentas

- Tool routing por allowlist de projeto, usuário, papel e ambiente.
- Schema e versão validados antes de qualquer chamada.
- Segredos por secret manager/variáveis de ambiente; nunca em prompts, logs ou commits.
- Ações que alterem arquivos, hardware, contas, compras, produção ou releases exigem escopo e autorização explícitos.
- Falha, timeout, retorno parcial ou ausência de evidência resulta em estado não aprovado.
- Simulação e fixture devem ser marcadas SIMULATED/SYNTHETIC_FIXTURE.
- Agentes não promovem estados por linguagem natural; apenas gate verificável e aprovação autorizada podem fazê-lo.

## 6. Estados comuns

NOT_IMPLEMENTED, IN_PROGRESS, BLOCKED, UNKNOWN, EXECUTED, VALIDATED, REJECTED. EXECUTED não implica VALIDATED. VALIDATED é limitado a critérios, revisão e artefatos identificados.

## 7. Escopo operacional

O ledger de sessão deve distinguir: produto e configuração de hardware; PIC/die e revisão; módulos ópticos internos/externos; carregador, fonte, cabo, bateria, BMS e dock; periféricos, rede e storage; instrumento, serial, calibração e fixture; BOM, fornecedor, MPN, lote e lifecycle; CAD/CAE/CAM, software e firmware; execução, logs, hashes, aprovação e decisão.

Compatibilidade de acessórios é específica por SKU/revisão; não inferir compatibilidade por aparência ou conector semelhante.

## 8. Limites de implementação

Esta especificação não prova que adapters, MCP servers, solvers, instrumentos, foundry APIs ou agentes estejam conectados. Implementação real exige testes de contrato, health/invoke contra serviços configurados, identidade, autorização, logs, evidência VUC e revisão humana. Não declarar runtime end-to-end com base em documentação ou fixtures.

## 9. Referências cruzadas

- ParametrIX: docs/optical-computer/ECOSYSTEM-ARCHITECTURE.md
- OIX: docs/photonic-ecosystem/DEVICE-AND-EXTERNAL-COMPONENT-INVENTORY.md
- VUC: docs/photonic-ecosystem/VERIFICATION-EVIDENCE-CONTRACT.md
