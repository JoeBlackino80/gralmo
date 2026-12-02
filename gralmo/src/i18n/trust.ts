import type { Lang } from "@/i18n";

export interface TrustDict {
  fleet: string;
  holds: string;
  issuesTitle: string;
  issuesNone: string;
  verifyTitle: string;
  register: string;
  aoc: string;
  spotters: string;
  fr24: string;
  iata: string;
}

const en: TrustDict = { fleet: "aircraft in service", holds: "hold up to 21 days", issuesTitle: "Operational notes", issuesNone: "No known restrictions as of {t} UTC", verifyTitle: "Verify us", register: "Company register", aoc: "Partner AOC list", spotters: "Planespotters", fr24: "Flightradar24", iata: "IATA" };
const es: TrustDict = { fleet: "aeronaves en servicio", holds: "bloqueo hasta 21 días", issuesTitle: "Notas operativas", issuesNone: "Sin restricciones conocidas a las {t} UTC", verifyTitle: "Verifíquenos", register: "Registro mercantil", aoc: "Lista de AOC de socios", spotters: "Planespotters", fr24: "Flightradar24", iata: "IATA" };
const de: TrustDict = { fleet: "Flugzeuge im Einsatz", holds: "Option bis 21 Tage", issuesTitle: "Betriebliche Hinweise", issuesNone: "Keine bekannten Einschränkungen um {t} UTC", verifyTitle: "Prüfen Sie uns", register: "Handelsregister", aoc: "AOC-Liste der Partner", spotters: "Planespotters", fr24: "Flightradar24", iata: "IATA" };
const pt: TrustDict = { fleet: "aeronaves em serviço", holds: "bloqueio até 21 dias", issuesTitle: "Notas operacionais", issuesNone: "Sem restrições conhecidas às {t} UTC", verifyTitle: "Verifique-nos", register: "Registo comercial", aoc: "Lista de AOC dos parceiros", spotters: "Planespotters", fr24: "Flightradar24", iata: "IATA" };
const ru: TrustDict = { fleet: "самолётов в эксплуатации", holds: "холд до 21 дня", issuesTitle: "Оперативные заметки", issuesNone: "Известных ограничений нет на {t} UTC", verifyTitle: "Проверьте нас", register: "Торговый реестр", aoc: "Список AOC партнёров", spotters: "Planespotters", fr24: "Flightradar24", iata: "IATA" };
const zh: TrustDict = { fleet: "架在役飞机", holds: "保留最长 21 天", issuesTitle: "运行提示", issuesNone: "截至 {t} UTC 无已知限制", verifyTitle: "核验我们", register: "公司登记", aoc: "合作伙伴 AOC 清单", spotters: "Planespotters", fr24: "Flightradar24", iata: "IATA" };
const ar: TrustDict = { fleet: "طائرات في الخدمة", holds: "تعليق حتى 21 يوماً", issuesTitle: "ملاحظات تشغيلية", issuesNone: "لا قيود معروفة حتى {t} UTC", verifyTitle: "تحقق منّا", register: "السجل التجاري", aoc: "قائمة AOC للشركاء", spotters: "Planespotters", fr24: "Flightradar24", iata: "IATA" };

export const TRUST: Record<Lang, TrustDict> = { en, es, de, pt, ru, zh, ar };
