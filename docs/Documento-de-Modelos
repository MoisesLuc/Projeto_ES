## Modelo Conceitual

### Diagrama de Classes

```mermaid
classDiagram
    Usuario <|-- Administrador
    Usuario <|-- Atendente
    Usuario <|-- Cliente

    Rota "1" --> "*" Viagem
    Onibus "1" --> "*" Viagem
    Viagem "1" --> "*" Passagem
    Cliente "0..1" --> "*" Passagem
    Atendente "0..1" --> "*" Passagem : registra
    Cliente "1" --> "*" Notificacao
    Viagem "1" --> "*" Notificacao

    class Usuario{
        <<abstract>>
        +int id
        +String nome
        +String email
        +String telefone
        +String senha
        +bool ativo
        +login()
        +logout()
    }
    class Administrador{
        +gerenciarFuncionarios()
        +gerenciarFrota()
        +gerenciarRotas()
        +gerenciarViagens()
        +gerarRelatorio()
    }
    class Atendente{
        +registrarCompra()
        +cancelarPassagem()
        +registrarAtraso()
        +registrarCancelamento()
    }
    class Cliente{
        +editarDados()
        +consultarViagens()
        +consultarHistorico()
    }
    class Onibus{
        +int id
        +String placa
        +String modelo
        +int capacidade
    }
    class Rota{
        +int id
        +String cidadeOrigem
        +String cidadeDestino
        +String paradas
    }
    class Viagem{
        +int id
        +Date data
        +Time horarioPartida
        +Time horarioChegadaPrevisto
        +String status
        +String motivo
        +lugaresLivres()
    }
    class Passagem{
        +int id
        +String nomePassageiro
        +String telefonePassageiro
        +int poltrona
        +String status
        +Date dataCompra
        +cancelar()
    }
    class Notificacao{
        +int id
        +String mensagem
        +Date dataEnvio
        +bool lida
    }
```

### Descrição das Entidades

| Entidade | Descrição |
|----------|-----------|
| Usuario | Entidade abstrata que guarda as informações dos usuários: id, nome, email, telefone, senha, ativo, login() e logout(). |
| Administrador | Entidade que representa o administrador da empresa. Gerencia funcionários, frota, rotas e viagens, e gera relatórios. A classe Administrador estende a classe abstrata Usuario. |
| Atendente | Entidade que representa o atendente de bilheteria. Registra vendas presenciais, cancela passagens e informa atrasos e cancelamentos de viagens. A classe Atendente estende a classe abstrata Usuario. |
| Cliente | Entidade que representa o cliente final. Consulta viagens, vê seu histórico de passagens e edita seus dados. A classe Cliente estende a classe abstrata Usuario. |
| Onibus | Entidade que representa um ônibus da frota, com as informações placa, modelo e capacidade de passageiros. |
| Rota | Entidade que representa um trajeto entre duas cidades, com cidadeOrigem, cidadeDestino e as paradas, caso existam. |
| Viagem | Entidade que representa uma saída de um ônibus em uma rota, com data, horário de partida e horário previsto de chegada. Também guarda o status (normal, atrasada ou cancelada) e o motivo. O método lugaresLivres() mostra quantos lugares ainda estão disponíveis. |
| Passagem | Entidade que representa uma passagem vendida para uma viagem, com os dados do passageiro, a poltrona e o status (ativa ou cancelada). Pode ser ligada a um cliente, quando comprada com conta, ou ficar só com os dados do passageiro, quando vendida no balcão. |
| Notificacao | Entidade que representa o aviso enviado ao cliente quando uma viagem em que ele tem passagem sofre atraso ou cancelamento. |
