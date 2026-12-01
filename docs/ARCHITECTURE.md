# HIX — arquitetura do Harness ParametrIX

**Status:** fundação de contratos; runtime customizado completo ainda não importado.  
**Identidade:** HIX = Harness = Harness ParametrIX.

## Topologia

```text
ParametrIX (plataforma de engenharia + HMI)
  └── HIX / Harness
       ├── Agent runtime / lifecycle
       ├── LLM adapters (local e remoto)
       ├── Tool router / MCP client
       ├── policy + approval boundary
       ├── session / execution ledger
       └── VUC adapter (cliente; nunca motor de prova)

VUC (repositório e CI independentes)
  ├── verifier core
  ├── CLI / API / MCP server
  └── evidence + formal gates

OIX (domínio fotônico; consumidor futuro dos contratos)
```

## Regras de dependência

- ParametrIX incorpora HIX; HIX não é um Harness paralelo.
- HIX pode consumir contratos/serviços do ParametrIX, VUC e OIX, mas não copia internals privados desses projetos.
- VUC não importa HIX e executa seus próprios gates sem o Harness.
- HIX é cliente MCP. Cada produto mantém o servidor MCP do próprio domínio.
- O agente decide a tarefa e opera o LLM; HIX fornece ciclo de vida, adaptadores, roteamento e enforcement.
- Configuração de provedor não contém segredo em texto claro. Usar referências de ambiente/secret manager.
- A política de execução é fail-closed: ferramenta não autorizada, schema incompatível ou identidade ausente bloqueia a chamada.

## LLM

Um adapter deve declarar provider, endpoint, model, capabilities, timeout, limite de contexto e referência do segredo. Compatibilidade OpenAI não significa que todos os provedores implementam todas as extensões; capacidades são declaradas e testadas individualmente.

Perfis-alvo:
- Qwen local via endpoint OpenAI-compatible (por exemplo, llama-server no ambiente Debian).
- DeepSeek API.
- Gemini API.
- OpenAI API.
- Outros provedores somente por adapter e contrato versionado.

O endpoint local é configuração de ambiente, não endereço presumido. No Android, Termux controla; Debian executa; Android compartilha arquivos. O runtime HIX/ParametrIX deve rodar no Debian proot, sem compartilhar node_modules ou caches com Termux.

## VUC

HIX envia uma solicitação tipada ao VUC e consome um resultado tipado. HIX não recalcula nem assina prova em nome do VUC. O status PASS exige execução real, checks executados e artefatos com hashes. FAIL e UNVERIFIED são estados de primeira classe.

## Ciclo de execução

1. Autenticar principal humano/agente e resolver escopos.
2. Validar tarefa, ferramentas permitidas e versão dos contratos.
3. Selecionar/configurar adapter LLM conforme decisão do agente/política.
4. Obter plano estruturado; validar schema antes de qualquer ferramenta.
5. Autorizar cada chamada; executar via Tool Router/MCP.
6. Para gates aplicáveis, chamar VUC independente.
7. Persistir execução, logs, hashes, timestamps e evidências.
8. Responder com status restrito ao que foi efetivamente executado.

## Fases de implementação

- H0: contratos, validação fail-closed e CI deste repositório.
- H1: importar o runtime customizado de origem com histórico/licença preservados.
- H2: adapters LLM e testes reais de health/invoke para provedores configurados.
- H3: cliente VUC API/MCP e testes de contrato com VUC.
- H4: integração HIX no ParametrIX e testes end-to-end.
- H5: matriz de compatibilidade ARM64/Debian e Desktop.

Nenhuma fase posterior é considerada concluída apenas por documentação ou fixtures.
