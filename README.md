# Projeto da disciplina Engenharia de Software

## DigiBus - Plataforma Digital de Linhas Rodoviárias

### Descrição do projeto

O DigiBus é uma plataforma digital para linhas rodoviárias que atende os moradores da região do Seridó, desde adolescentes até idosos que viajam com frequência entre cidades. O objetivo principal é facilitar a compra e o cancelamento de passagens e ajudar os passageiros a planejarem a viagem antes do embarque. Com o sistema, o usuário poderá acompanhar a localização dos ônibus, ver os horários previstos de chegada e partida e receber avisos sobre atrasos ou cancelamentos.

O projeto busca resolver problemas como a superlotação dos ônibus e a falta de aviso quando há atrasos ou cancelamentos. Para a empresa, a plataforma também ajuda no gerenciamento da frota, já que o número de passagens vendidas permite organizar melhor os ônibus de cada linha, além de gerar relatórios mensais e anuais.

### Tecnologias utilizadas

Nesta primeira etapa, o projeto será desenvolvido como uma plataforma web usando o framework Django para o backend, escrito em Python, com integração mobile através do React Native, em JavaScript. O Django foi escolhido pois trás muitas ferramentas facilitadoras durante o desenvolvimento, e o React por permitir um port mais simplificado para mobile e mais simplicidade na hora de implementar a parte visual. O Django também facilita a criação das telas, das regras de negócio e da organização do código.

Para o armazenamento dos dados será usado o banco de dados PostgreSQL. Nele serão guardadas as informações de usuários, linhas, horários, ônibus, passagens compradas e canceladas, além dos dados usados nos relatórios. O Django se conecta bem ao PostgreSQL, o que deixa o desenvolvimento mais simples e seguro.

Para o visual das páginas, o utilizaremos os componentes reutilizáveis do React para facilitar a implementação das páginas e funcionalidades principais, tanto para a página web, quanto para a versão mobile.
