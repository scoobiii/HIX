# Integração HIX ↔ VUC

## Limite de responsabilidade

HIX é consumidor do VUC. O motor geométrico/físico/formal, a emissão da evidência e os gates CI continuam sob propriedade do repositório VUC.

## Primeiro domínio de integração

A branch `feat/geometry-photonics-verifier` do VUC expõe funções TypeScript para:
- validação topológica de malhas triangulares;
- screening analítico de invariantes de potência de um MZI ideal.

Limites atuais declarados pelo próprio VUC:
- malha triangular não equivale a kernel CAD B-rep;
- MZI ideal não equivale a FDTD/FEM, PDK, análise térmica/RF ou caracterização física;
- Lean/Z3 provam somente as proposições formalizadas sob suas hipóteses;
- resultados de CI permanecem UNVERIFIED até execução comprovada.

HIX deve encaminhar um pedido ao serviço/CLI/MCP/API publicado pelo VUC quando disponível. Não importar o código-fonte interno do verificador como substituto do serviço independente.

## Conversão de status

| Resposta VUC | Estado HIX | Regra |
|---|---|---|
| PASS com execução, checks e evidências válidas | PASS | Só para o gate e entrada identificados |
| FAIL com execução e check reprovado | FAIL | Preservar erro e evidência |
| Timeout, versão incompatível, ausência de prova ou payload inválido | UNVERIFIED | Bloquear qualquer ação que exija gate PASS |

O módulo `src/validate-vuc-result.mjs` verifica o envelope recebido. Ele não verifica assinatura Ed25519, não executa Lean/Z3 e não valida a geometria/física subjacente.

## Próximos testes reais

- Compatibilidade do JSON Schema com a resposta oficial do VUC.
- Chamada autenticada ao endpoint VUC configurado.
- Timeout e indisponibilidade devem resultar em UNVERIFIED.
- Hash de entrada deve corresponder ao artefato efetivamente enviado.
- Hash/URI da evidência deve resolver para o artefato retido pelo VUC.
- Verificação independente da assinatura, quando exigida pelo contrato VUC.
- Teste integrado ParametrIX → HIX → VUC sem mocks no gate de integração.
