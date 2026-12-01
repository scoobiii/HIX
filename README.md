# HIX — Harness do ParametrIX

HIX é o Harness oficial integrado ao ParametrIX. **Harness = HIX = Harness ParametrIX**: não são runtimes concorrentes nem produtos separados.

Este repositório é a fonte versionada para a evolução do Harness, seus adaptadores de LLM e sua integração governada com o VUC.

## Responsabilidades

- **Harness:** ciclo de vida de agentes, sessões, roteamento de ferramentas, execução e políticas.
- **LLM adapters:** configuração e invocação de provedores locais e remotos; segredos permanecem fora do repositório.
- **VUC adapter:** consulta/invocação do verificador independente e consumo de evidências; o Harness nunca fabrica nem substitui uma prova VUC.
- **ParametrIX:** HMI e plataforma de engenharia que incorpora o HIX.
- **VUC:** projeto independente, dono do motor de validação, CLI/API/MCP e CI de verificação.

## Estado de implementação

A fundação versionada de contratos, schemas, validação fail-closed, documentação e CI foi incorporada. O runtime customizado completo ainda precisa ser importado do checkout de origem; esta documentação não afirma migração do runtime, adapters reais ou integração end-to-end.

## Princípios obrigatórios

1. PASS somente quando o gate foi realmente executado e a evidência é verificável.
2. Ausência de prova, execução simulada ou resultado incompleto = UNVERIFIED.
3. Agentes operam e selecionam/configuram o LLM; o Harness fornece adaptadores e mecanismos de execução.
4. VUC permanece independente e não depende do Harness para executar seus próprios gates.
5. API/MCP sob demanda e CI obrigatório usam contratos e versões compatíveis.
6. Nenhum segredo, token ou chave de provedor é armazenado em código, fixtures ou logs.

Consulte `docs/photonic-ecosystem/AGENT-ORCHESTRATION.md`, `docs/ARCHITECTURE.md`, `docs/INTEGRATION-CONTRACTS.md` e `docs/REFERENCES-AND-DOMAIN-OWNERSHIP.md`. Para literatura de fotônica, HIX encaminha ao catálogo mantido pelo OIX; HIX não é proprietário de PDKs, receitas de processo ou resultados experimentais.
