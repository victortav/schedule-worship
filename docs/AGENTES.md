# Responsabilidades dos agentes

O agente principal coordena as áreas e delega as que participam da tarefa quando o ambiente permite subagentes. Os nomes indicam responsabilidades. A criação de cada subagente depende dos recursos disponíveis na sessão.

| Área | Responsabilidade | Entrega esperada |
| --- | --- | --- |
| Frontend | HTML, CSS, JavaScript e experiência de uso em `web/` | Interface e verificações pertinentes |
| Backend | Lógica da aplicação e integração de dados em `web/js/api.js` | Contratos de dados e testes |
| Supabase | Esquema, migrações e documentação em `supabase/` | SQL, estado de aplicação e limitações de acesso |
| Vercel | Publicação e disponibilidade da aplicação | Verificação pública e estado da publicação quando acessível |
| Documentação | Planos, arquitetura, decisões e guias em `docs/` | Registro atualizado para continuidade |

## Coordenação

Defina os arquivos de cada área antes de delegar. Quando duas áreas dependem do mesmo contrato, registre os campos e o responsável pela integração. O agente principal reúne os resultados e confere as pendências.

## Limitações de acesso

O Supabase deste projeto pode ficar inacessível ao ambiente do agente por causa da VPN. Nessa situação, prepare e documente a migração para execução manual pelo responsável. Registre a confirmação fornecida e a verificação disponível. Consulte [procedimento de migração](SUPABASE_MIGRACOES.md).
