import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Onibus, Passagem, Viagem, lugaresLivres, mascararDataDigitada, mascararHoraDigitada, proximaPoltrona } from '../src/modelos.ts';

test('conta somente passagens ativas da viagem e reutiliza poltrona cancelada', () => {
  const viagem = new Viagem(1, 1, 1, '2027-01-15', '07:00', '09:00', 'normal', '');
  const onibus = new Onibus(1, 'ABC-1234', 'Modelo', 2);
  const passagens = [
    new Passagem(1, 1, 'Ana', '84', 1, 'cancelada', '2027-01-01'),
    new Passagem(2, 1, 'Bia', '84', 2, 'ativa', '2027-01-01'),
    new Passagem(3, 2, 'Caio', '84', 1, 'ativa', '2027-01-01'),
  ];
  assert.equal(lugaresLivres(viagem, onibus, passagens), 1);
  assert.equal(proximaPoltrona(viagem, onibus, passagens), 1);
});

test('viagem lotada não oferece poltrona', () => {
  const viagem = new Viagem(1, 1, 1, '2027-01-15', '07:00', '09:00', 'normal', '');
  const onibus = new Onibus(1, 'ABC-1234', 'Modelo', 1);
  const passagens = [new Passagem(1, 1, 'Ana', '84', 1, 'ativa', '2027-01-01')];
  assert.equal(lugaresLivres(viagem, onibus, passagens), 0);
  assert.equal(proximaPoltrona(viagem, onibus, passagens), undefined);
});

test('formata datas e horários digitados sem separadores', () => {
  assert.equal(mascararDataDigitada('15042027'), '15/04/2027');
  assert.equal(mascararDataDigitada('15/04/2027'), '15/04/2027');
  assert.equal(mascararHoraDigitada('0730'), '07:30');
  assert.equal(mascararHoraDigitada('07:3'), '07:3');
});
