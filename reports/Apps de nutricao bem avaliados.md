# Registre calorias e macros no mesmo dia de tarefas, hábitos e treinos

Os aplicativos de nutrição mais bem avaliados hoje ganham por dois motivos claros: **velocidade de registro** (repetir o que você come toda semana em poucos toques) e **base de dados limpa** (sem dezenas de entradas duplicadas com valores errados). No mercado global, **MacroFactor** lidera em UX moderna, rapidez e cálculo adaptativo sem culpa; **Cronometer** lidera em confiabilidade dos dados nutricionais e metas em gramas; **FatSecret** e **App da Growth** lideram no Brasil por serem diretos, práticos para comida do dia a dia e sem paywalls agressivos em funções básicas. Para o upLive, o domínio de **Nutrition** entra como um módulo concreto separado (`/nutrition`) que encontra **Tasks**, **Habits** e **Workouts** na **Home** do dia, sem misturar gramas na tela de hábitos nem comida na tela de treino.

## Benchmark dos apps mais bem avaliados

| App | Destaque principal | O que o upLive aproveita | O que fica de fora / evitar |
| --- | --- | --- | --- |
| **MacroFactor** | Referência em velocidade de log, UX limpa e ajuste adaptativo semanal | Fluxo rápido com recentes, **Quick Add** de kcal/macros direto, copiar refeição/dia, zero culpa visual (sem números vermelhos punitivos), sugestão semanal editável com base na tendência de peso (fase 2) | Paywall fechado sem uso básico livre |
| **Cronometer** | Base curada confiável (USDA/NCCDB) + metas exatas em gramas | Dados limpos sem sujeira crowdsourced; alvos de proteína, carboidrato e gordura em **gramas** | Complexidade clínica com dezenas de micronutrientes/vitaminas na v1 |
| **FatSecret** | Muito bem avaliado no Brasil pelo plano gratuito direto | Diário claro dividido em blocos de refeição com totais imediatos por refeição e por dia | Visual excessivamente utilitário |
| **Yazio** | Design limpo e visual agradável | Resumo diário legível de kcal e macros | Pop-ups agressivos de upsell; jejum intermitente e planos prontos de receita na v1 |
| **Lose It!** | Baixa fricção para iniciantes | Registro simples e leitura imediata do quanto falta no dia | Trancar metas de macros atrás de assinatura |
| **MyFitnessPal** | Maior base crowdsourced do mundo | Busca rápida com porções claras | Base poluída com duplicatas incorretas; telas cheias de abas e upsells |
| **App da Growth** | Referência fitness no Brasil | Foco real em alimentos do cotidiano brasileiro (arroz, feijão, frango, ovo, whey, aveia) e praticidade para bater proteína e kcal | — |

## Decisões de produto para o upLive

1. **Base de alimentos híbrida (limpa + brasileira + expansível):**
   - **Catálogo inicial curado** inspirado na **Tabela TACO** (alimentos básicos e do cotidiano brasileiro, com valores consistentes por `100g` ou porção comum), sem sobrescrever edições do usuário.
   - **Alimentos customizados** criados e editados pela própria pessoa.
   - **Busca opcional na Open Food Facts API** (gratuita e open-source) para importar produtos industrializados sob demanda, isolada atrás de uma porta de domínio (`FoodSearchPort`) no backend.
2. **Velocidade de registro desde a v1:**
   - Diário por data local (`YYYY-MM-DD`) dividido em 4 blocos padrão: **Breakfast**, **Lunch**, **Dinner** e **Snacks**.
   - **Recentes/frequentes** no topo da busca.
   - **Quick Add** para lançar kcal + P/C/G diretamente quando não vale cadastrar o item.
   - **Copiar refeição** ou **copiar dia anterior** em 1 clique.
   - **Refeições salvas / receitas** (`BL-016`) para combos repetitivos (ex.: "Shake pós-treino", "Almoço padrão") com multiplicador de porção.
   - **Histórico imutável por snapshot:** editar ou excluir um alimento ou receita depois nunca reescreve os dias já registrados.
3. **Metas objetivas e sem culpa:**
   - Metas diárias em **kcal**, **proteína (g)**, **carboidrato (g)** e **gordura (g)** totalmente editáveis, com uma calculadora opcional (Mifflin-St Jeor + nível de atividade) para sugerir um ponto de partida sem obrigar.
   - Sem "descontar calorias do treino" automaticamente (que distorce metas) e sem alertas punitivos.
   - Na fase 2 (`BL-018`), registro de peso corporal com média móvel (tendência) e sugestão semanal editável estilo MacroFactor — seguindo a mesma regra de confiança do `next_load` de Workouts: **nunca aplica sem confirmação explícita**.
4. **Encaixe no Life OS (fronteiras limpas):**
   - A **Home (`/`)** exibe um card compacto com o resumo de kcal/macros de hoje ao lado de Tasks, Habits e Workouts (`BL-017`).
   - Controle de água continua no domínio de **Habits** (já existe template pronto de água).
   - Micronutrientes/fibras detalhadas, jejum intermitente, scanner de câmera nativo, foto por IA, planos automáticos de dieta e feed social ficam fora da v1.
