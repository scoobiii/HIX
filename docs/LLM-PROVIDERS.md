# LLM adapters

## Modelo de configuração

As configurações seguem `contracts/llm-provider.schema.json`. Segredos são referenciados por `secretRef` (por exemplo, `env://HIX_DEEPSEEK_API_KEY`), nunca armazenados no JSON.

## Perfil local Qwen

`config/providers.example.json` contém um perfil inicial desabilitado para `qwen2.5-coder:0.5b` via endpoint OpenAI-compatible do llama-server.

- URL de exemplo: `http://127.0.0.1:11435/v1`.
- Contexto de exemplo: 1024 tokens, conservador e ajustável.
- Capacidade declarada: chat somente.
- Tool calling e structured output não são habilitados por suposição.
- `/health` deve ser consultado no runtime; health OK não prova qualidade de inferência nem execução de ferramenta.

A configuração precisa ser adaptada ao endereço real do serviço no Debian. Não mover runtime/dependências para Termux: Termux controla; Debian executa; Android compartilha arquivos.

## Critérios para habilitar um provider

1. Endpoint alcançável no ambiente de execução.
2. Modelo exato identificado pelo servidor.
3. Health check e timeout exercitados.
4. Resposta mínima de chat validada.
5. Structured output e tool calling testados separadamente, se declarados.
6. Falhas, rate limits e indisponibilidade convertidos em estados explícitos.
7. Nenhum texto do LLM executado como comando sem schema, allowlist e autorização.

Um provider só deve ser marcado enabled no ambiente após esses testes reais. O exemplo permanece desabilitado.
