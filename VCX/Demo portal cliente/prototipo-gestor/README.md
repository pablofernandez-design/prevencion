# Prototipo · Business Agent «Demo clientes»

Prototipo navegable del flujo del gestor de VidaCaixa para dar acceso de prueba al Portal del Cliente (DESX-208 y PRD «Cuentas demo del Portal del Cliente», punto 4). Las pantallas salen de Figma, archivo Portal del Gestor, página «Acceso a demo del Portal del Cliente».

## Cómo verlo

```bash
python3 -m http.server 8743 --bind 127.0.0.1 --directory prototipo-gestor
```

Abre http://127.0.0.1:8743.

## Qué cubre

- Pantalla intermedia: «Agendar cita con Qida» o «Crear cliente demo». Por defecto, el prototipo empieza aquí. Con «Inicio: Con lista de clientes» se antepone una lista simulada.
- Formulario con canal (correo, WhatsApp o SMS), idioma de la demo y consentimiento obligatorio, con validación y sus mensajes de error.
- Confirmación, y «Reenviar o cambiar el contacto».
- Casos límite: el cliente ya tiene una demo activa, o ya es cliente.

La barra oscura de arriba no forma parte del diseño. Sirve para cambiar el caso del cliente y para elegir si los datos de contacto llegan rellenados desde CaixaBank.

## Nota técnica

Es un prototipo de diseño desechable: HTML, CSS y JavaScript sin dependencias. Por decisión del equipo de diseño (16-12-2026), no sigue el stack de ADR-FE-001 (React + TypeScript + Vite). No es código de producto.
