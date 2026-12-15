import type { BaggageRequest } from '../model/types/baggageRequest.ts'

export const baggageRequestsMock: readonly BaggageRequest[] = [
  {
    id: 'BAG-101',
    subject: 'Чемодан не выдан после прилёта',
    status: 'new',
  },
  {
    id: 'BAG-102',
    subject: 'Уточнить адрес доставки найденного багажа',
    status: 'in_progress',
  },
  {
    id: 'BAG-103',
    subject: 'Проверить обращение о повреждении чемодана',
    status: 'in_progress',
  },
  {
    id: 'BAG-104',
    subject: 'Не найден чемодан после пересадки',
    status: 'new',
  },
  {
    id: 'BAG-105',
    subject: 'Повреждена ручка чемодана при перевозке',
    status: 'new',
  },
  {
    id: 'BAG-106',
    subject: 'Найден чемодан с нечитаемой биркой',
    status: 'new',
  },
  {
    id: 'BAG-107',
    subject: 'Не выдана детская коляска после прилёта',
    status: 'new',
  },
  {
    id: 'BAG-108',
    subject: 'Пассажир сообщил, что сумку не доставили',
    status: 'new',
  },
  {
    id: 'BAG-109',
    subject: 'После выдачи обнаружены повреждения рюкзака',
    status: 'new',
  },
  {
    id: 'BAG-110',
    subject: 'Не выдан чехол с лыжами после прилёта',
    status: 'new',
  },
  {
    id: 'BAG-111',
    subject: 'У чемодана сломано колесо',
    status: 'new',
  },
  {
    id: 'BAG-112',
    subject: 'Сумка не прибыла на пересадочный рейс',
    status: 'new',
  },
  {
    id: 'BAG-113',
    subject: 'На выданном чемодане повреждена молния',
    status: 'new',
  },
]
