# Instruções do projeto

Leia [docs/AGENTES.md](docs/AGENTES.md) e consulte o plano de tarefas em `docs/TASKS.md` e os planos específicos em `docs/` antes de trabalhar.

## Responsabilidades

Quando o ambiente oferecer subagentes, delegue as áreas envolvidas ao agente correspondente descrito em `docs/AGENTES.md`. O agente principal coordena as entregas e verifica a integração. Se não houver subagentes disponíveis, execute as mesmas responsabilidades diretamente e registre a limitação.

## Continuidade

- Divida mudanças em tarefas verificáveis e registre decisões e pendências no plano correspondente.
- Execute os testes pertinentes e registre os resultados reais.
- Para alterações no banco, documente a migração e o estado da aplicação. Quando a rede impedir acesso ao Supabase, registre a execução manual informada pelo responsável.
- Após publicação, confira a aplicação pública quando houver acesso. Registre a diferença entre verificação pública e confirmação pelo painel da Vercel.
- Não registre credenciais ou dados de conexão privados na documentação.
