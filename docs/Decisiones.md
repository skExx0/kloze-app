---
title: Decisiones
tags:
  - kloze/decisiones
---

# Decisiones

| Decisión | Motivo |
| --- | --- |
| Pestañas con estado propio, sin librería de navegación | El mapa queda siempre montado detrás y hay menos dependencias |
| `display_name` en `group_members` | Los marcadores necesitan un nombre; permite usar uno distinto en cada círculo |
| Al pausar se borran las coordenadas | Ocultarlas solo en la app dejaría la posición accesible |
| El historial no se comparte con carácter retroactivo | Quien entra en un círculo no debe ver dónde estuvo cada uno antes |
| Unirse solo mediante función | Evita listar círculos o entrar conociendo su identificador |
| `updated_at` lo pone el servidor | No depende del reloj del teléfono |
| Radio de zona entre 100 y 5000 m | Por debajo de 100 m el geofencing de Android es poco fiable |
| Tercer tema (Morado) en la v1 | El plan inicial era solo Oscuro y Claro; añadirlo solo supone otra paleta |
| Estilo de mapa incluido en la app | Permite colores propios por tema sin cambiar de proveedor |
| Notificación fija también en Equilibrado | Sin ella no se cumplen los 90 segundos con la app cerrada, y deja claro que se está compartiendo |
| Zonas sin notificaciones push | Exigirían Firebase, de Google |
| Permisos de superposición y almacenamiento bloqueados | La app no los usa |
