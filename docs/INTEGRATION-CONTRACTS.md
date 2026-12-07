# Contratos de integração HIX — LLM e VUC

## Versão

Contratos iniciais: `1.0.0`. Mudanças incompatíveis exigem nova versão major e migração explícita.

## LLM provider

Schema: `contracts/llm-provider.schema.json`.

- `providerId`: identificador estável do adapter.
- `protocol`: protocolo de transporte suportado.
- `baseUrl`: endpoint configurado no ambiente.
- `model`: identificador exato do modelo servido.
- `secretRef`: referência de segredo, nunca o valor do segredo.
- `capabilities`: capacidades declaradas (chat, tools, structured output, streaming).
- `maxContextTokens` e `timeoutMs`: limites explícitos.

Qwen local é um perfil OpenAI-compatible, não um provider mágico: health check, modelo servido, tool calling/JSON e timeout precisam ser testados no endpoint real. Se o servidor local não oferece tool calling confiável, HIX deve usar geração estruturada + validação + dispatcher allowlisted, sem executar texto arbitrário.

## Execução Harness

Schema: `contracts/harness-execution.schema.json`.

Toda execução deve carregar requestId/correlationId, principal, projeto, tarefa, adapter LLM selecionado e allowlist de ferramentas. Identidade ausente, escopo vazio ou contrato incompatível bloqueia execução.

## Resultado VUC

Schema: `contracts/vuc-validation.schema.json`.

- `PASS`: gate realmente executado, checks não vazios e evidência verificável.
- `FAIL`: gate executado e pelo menos uma condição falhou.
- `UNVERIFIED`: execução ausente, evidência insuficiente, timeout, versão incompatível ou resultado não verificável.

O resultado deve conter hashes SHA-256 de entrada/saída e, quando aplicável, referências de artefatos. A assinatura criptográfica, quando exigida pelo gate, é validada pelo VUC; HIX apenas verifica o contrato e encaminha a evidência.

## Observação de medição dimensional

Schema: `contracts/measurement-observation.schema.json`; validador: `src/validate-measurement-observation.mjs`.

- Uma observação `VERIFIED` exige identificador, fonte com URI e SHA-256, valor, unidade, método e incerteza na mesma unidade. Página e região são metadados opcionais para localizar a evidência.
- Fontes do tipo `image` também exigem dados explícitos de escala (`unitsPerPixel`), unidade, método e referência de calibração. O contrato não extrai escala nem dimensões da imagem.
- Sem os dados obrigatórios, a validação falha e o status resultante é `UNVERIFIED`. Um registro declarado `UNVERIFIED` não pode carregar valor ou outros campos de medição.
- A validação verifica a estrutura e o formato declarado; não resolve a URI, recalcula o hash, confirma a origem do artefato, valida instrumento/método ou prova verdade física, fabricabilidade, segurança ou certificação.

## Transporte

A integração poderá usar API HTTP ou MCP conforme capability publicada pelo VUC. O endpoint/transport não é presumido neste contrato inicial. O adaptador deve negociar versão, autenticar o principal, impor timeout e preservar o payload de evidência original.

## Gates entre repositórios

1. Teste de schema HIX isolado.
2. Teste de compatibilidade do cliente HIX contra contrato publicado pelo VUC.
3. Teste real API/MCP contra VUC (não fixture) em workflow separado.
4. Teste de integração ParametrIX → HIX → VUC.
5. CI independente do VUC permanece obrigatório e não pode ser substituído por teste do HIX.


## Domínios externos e propriedade de referências

HIX é um runtime de Harness genérico integrado ao ParametrIX. Não deve incorporar regras específicas de fotônica nem tratar referências científicas como ferramentas executáveis.

- OIX publica e versiona capacidades e referências do domínio óptico/fotônico.
- VUC valida contratos e evidências sem depender do HIX.
- ParametrIX integra HIX e expõe os fluxos de engenharia.
- HIX encaminha tarefas fotônicas ao OIX por contrato público versionado.

Referência: [HIX domain ownership and external photonics references](./REFERENCES-AND-DOMAIN-OWNERSHIP.md) · [OIX TFLN reference catalog](https://github.com/scoobiii/oix/blob/main/docs/research/TFLN-REFERENCE-CATALOG.md).
