# Decisões

O que mudou em relação ao prompt inicial e por quê. Base: análise do banco em 01/12/2026.

## 1. Tabelas derivadas em vez de ler o GTFS direto
Não existem tabelas de ruas, terminais ou sentidos, e `stop_times` tem ~2 milhões de linhas (171 MB). O site lê um schema `transit` enxuto, gerado por script. Consultas simples, banco pequeno para hospedar e a origem intacta.

## 2. Dados de março por enquanto
O calendário venceu em 06/06/2026. A base é desenvolvida com esses dados, exibindo a vigência, e a atualização é requisito para publicar.

## 3. Só ETUFOR, com agência no schema
ARCE e Metrofor ficam fora da v1. `agency_id` em linhas, paradas e feriados evita refazer tabelas depois. Ruas e terminais são lugares físicos, sem agência.

## 4. Nome neutro e aviso de site não oficial
"Portal ... (ETUFOR)" poderia parecer oficial, o que prejudica a confiança e a aprovação no AdSense. "Ônibus Fortaleza" é provisório e fica em `src/lib/site.ts`.

## 5. Sem `searchParams` nas páginas indexáveis
Ler `searchParams` torna a página dinâmica e anula o ISR. Os três quadros de horário ficam no HTML, com navegação por âncora.

## 6. `cacheComponents` desligado
O `create-next-app` 16.4 o liga por padrão, e com ele `export const revalidate` gera erro. O ISR clássico atende o pedido com menos conceitos. Vale reavaliar se o Next descontinuar o modelo.

## 7. "Linhas que param na via"
O GTFS permite saber onde há parada, não por quais ruas o ônibus apenas passa. Os textos devem dizer "param".

## 8. Páginas rasas fora do índice
Dos 1.885 nomes extraídos, 915 têm uma parada só. Ruas com uma única linha ficam com `noindex`.

## 9. Ajustes menores
- Slug de exemplo corrigido para o nome real da linha 42.
- `/linhas` sem paginação: 325 linhas cabem em uma página.
- Fontes do sistema no lugar da Geist, para não baixar fontes.
- Porta 3100, porque a 3000 é usada por outros projetos locais.

## 10. Ponto de saída em cada horário
**Antes:** `departures` guardava só o sentido.
**Agora:** guarda também `origin_stop_id`, e a página mostra um quadro por ponto de saída.
**Por quê:** em 14 sentidos as viagens começam em lugares diferentes. Na linha 51 são quatro terminais, com cerca de 225 viagens cada; um quadro único faria o passageiro esperar no terminal errado.

## 11. Parada de terminal não gera rua
"Praça Terminal Papicu" viraria uma página em `/terminal` e outra quase igual em `/rua`.

## 12. Controle de migrations próprio
As migrations do site são registradas em `drizzle.__transit_migrations`. O banco `gtfs` é compartilhado, e a tabela padrão do Drizzle poderia misturar o histórico de projetos diferentes.

## 13. Tema escuro sem biblioteca
Um script no `<head>` e um componente pequeno, no lugar do `next-themes`: menos JavaScript no celular e o mesmo comportamento do StudyHub.

## 14. Linhas direto na página inicial
**Antes:** a home só levava a `/linhas`.
**Agora:** a home mostra a busca e todas as linhas. `/linhas` continua existindo, com canonical para `/`, para o Google não ver duas páginas iguais.

## 15. Horários em grade com abas
**Antes:** tabela agrupada por hora, com os dois sentidos e os três dias empilhados.
**Agora:** grade de horários, mostrando um sentido e um dia por vez.
**Por quê:** a rolagem era longa demais no celular. As abas usam botões de opção e CSS, sem JavaScript, e o conteúdo escondido continua no HTML.
