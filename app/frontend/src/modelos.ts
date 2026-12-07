export type Perfil = 'administrador' | 'atendente' | 'cliente';

export abstract class Usuario {
  abstract readonly perfil: Perfil;
  constructor(
    public id: number, public nome: string, public email: string,
    public telefone: string, public ativo: boolean
  ) {}
}

export class Administrador extends Usuario {
  readonly perfil = 'administrador' as const;
}

export class Atendente extends Usuario {
  readonly perfil = 'atendente' as const;
}

export class Cliente extends Usuario {
  readonly perfil = 'cliente' as const;
}

export class Onibus {
  constructor(public id: number, public placa: string, public modelo: string, public capacidade: number) {}
}

export class Rota {
  constructor(public id: number, public cidadeOrigem: string, public cidadeDestino: string, public paradas: string[]) {}
}

export type StatusViagem = 'normal' | 'atrasada' | 'cancelada';

export class Viagem {
  constructor(
    public id: number, public rotaId: number, public onibusId: number,
    public data: string, public horarioPartida: string, public horarioChegadaPrevisto: string,
    public status: StatusViagem, public motivo: string
  ) {}
}

export class Passagem {
  constructor(
    public id: number, public viagemId: number, public nomePassageiro: string,
    public telefonePassageiro: string, public poltrona: number, public status: 'ativa' | 'cancelada',
    public dataCompra: string, public clienteId?: number, public atendenteId?: number
  ) {}
}

export class Notificacao {
  constructor(
    public id: number, public clienteId: number, public viagemId: number,
    public mensagem: string, public dataEnvio: string, public lida: boolean
  ) {}
}

export function lugaresLivres(viagem: Viagem, onibus: Onibus, passagens: Passagem[]) {
  return onibus.capacidade - passagens.filter(
    passagem => passagem.viagemId === viagem.id && passagem.status === 'ativa'
  ).length;
}

export function proximaPoltrona(viagem: Viagem, onibus: Onibus, passagens: Passagem[]) {
  for (let numero = 1; numero <= onibus.capacidade; numero++) {
    if (!passagens.some(p => p.viagemId === viagem.id && p.status === 'ativa' && p.poltrona === numero)) {
      return numero;
    }
  }
  return undefined;
}

export function formatarData(data: string) {
  const partes = data.split('-');
  return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : data;
}

export function mascararDataDigitada(valor: string) {
  const digitos = valor.replace(/\D/g, '').slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

export function mascararHoraDigitada(valor: string) {
  const digitos = valor.replace(/\D/g, '').slice(0, 4);
  return digitos.length <= 2 ? digitos : `${digitos.slice(0, 2)}:${digitos.slice(2)}`;
}
