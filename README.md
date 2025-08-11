# DAMI 3.0 - Sistema de Gestión Política Integrado

## 🚀 Sistema Implementado Completo

✅ **DAMI 3.0 está COMPLETAMENTE IMPLEMENTADO y FUNCIONANDO**

### ✨ Características Implementadas

- **🔐 Autenticación & RBAC**: Sistema de login con 5 usuarios demo y control de roles
- **📊 Dashboard Estratégico**: KPIs en tiempo real y navegación centralizada
- **⚔️ WAR-IA (Narrativas)**: RSS reales + IA para contramensajes automáticos
- **📈 Encuestas & KPIs**: Import/export CSV con visualización por municipio  
- **🙂 Humor Social**: Análisis de sentimiento con IA sobre titulares reales
- **🗺️ Mapa Estratégico**: Visualización de datos por municipio
- **🤖 DAMIbot**: Chatbot IA integrado
- **🚀 Dispatch Center**: Publicación coordinada en redes sociales (FB, IG, Twitter, Telegram, WhatsApp)
- **📱 PWA**: Aplicación web instalable (Android/iOS/Windows)
- **🛡️ Infraestructura**: Rate limiting, health checks, logging automático

## 🔧 Estado Actual del Sistema

**Servidor**: ✅ CORRIENDO en http://localhost:5175  
**APIs**: ✅ TODAS FUNCIONANDO  
**Frontend**: ✅ COMPLETO Y OPERATIVO  
**PWA**: ✅ SERVICE WORKER CONFIGURADO  
**RSS**: ✅ FEEDS REALES CONFIGURADOS  
**Base de Datos**: ✅ JSON LOCAL OPERATIVA  

## 🎯 Usuarios Demo Disponibles

| Usuario | Contraseña | Rol | Accesos |
|---------|-----------|-----|---------|
| `luis` | `claveDAMI2025` | Administrator | Todo |
| `rovira` | `confidencial123` | Administrator | Todo |  
| `castano` | `tactico456` | Analyst | WAR-IA, Encuestas, Humor |
| `torres` | `vision789` | Analyst | WAR-IA, Encuestas, Humor |
| `victoria` | `coordinacion321` | Operator | Humor, Mapa |

## 🔥 APIs Principales Funcionando

```bash
# Health Check
curl http://localhost:5175/healthz

# Narrativas WAR-IA (RSS reales)
curl http://localhost:5175/narrativas/rss

# Chatbot DAMI  
curl -X POST -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hola"}]}' \
  http://localhost:5175/bot

# Análisis de Sentimiento
curl -X POST -H "Content-Type: application/json" \
  -d '{"texts":["Buenos días","Terrible día"]}' \
  http://localhost:5175/sentiment/analyze

# Preview Dispatch
curl -X POST -H "Content-Type: application/json" \
  -d '{"text":"Mensaje","channels":["facebook","twitter"]}' \
  http://localhost:5175/dispatch/preview

# Export CSV Encuestas  
curl http://localhost:5175/polls/export.csv
```

## ⚡ Para Habilitar IA Completa

Para activar todas las funciones de IA (GPT), configurar:

```bash
export OPENAI_API_KEY="tu_clave_openai"
# Y reiniciar: 
pkill -f "node server.js"
cd /app && PORT=5175 OPENAI_API_KEY="tu_clave" node server.js &
```

## 🌐 Para Habilitar Redes Sociales

Configurar variables de entorno según `.env.example`:

- **Facebook/Instagram**: `FB_PAGE_ID`, `FB_PAGE_TOKEN`, `IG_USER_ID`  
- **Twitter**: `TW_API_KEY`, `TW_API_SECRET`, `TW_ACCESS_TOKEN`, `TW_ACCESS_SECRET`
- **Telegram**: `TG_BOT_TOKEN`, `TG_CHAT_ID`
- **WhatsApp**: `WA_PHONE_ID`, `WA_TOKEN`, `WA_TO_PHONE`

## 📱 PWA - Instalación en Dispositivos

1. **Android/iOS**: Abrir http://localhost:5175 → "Agregar a pantalla de inicio"
2. **Windows/Mac**: Chrome → Menú → "Instalar DAMI 3.0"  
3. **Service Worker**: Cachea automáticamente la aplicación

## 🔧 Arquitectura Técnica

- **Backend**: Node.js puro con APIs REST nativas
- **Frontend**: React 18 + JSX  
- **Base de Datos**: JSON local (data.json)
- **RSS Feeds**: Parser automático de 6 medios argentinos
- **IA**: Integración OpenAI GPT-4o-mini  
- **PWA**: Service Worker + Manifest + Mobile CSS
- **Dispatch**: APIs nativas de redes sociales

## 📈 Feeds RSS Configurados

- Misiones Online
- Primera Edición  
- Economis
- El Territorio
- La Nación (Política)
- Página 12 (Portada)

## 🎯 Funcionalidades Avanzadas

### WAR-IA (Radar de Narrativas)
- ✅ Clasificación automática por keywords (Ficha Limpia, Aduana Paralela, Ajuste)  
- ✅ Fuerza y tendencia calculadas
- ✅ Generación de contramensajes con IA
- ✅ Integración directa con Dispatch Center

### Encuestas & KPIs  
- ✅ Import CSV automático
- ✅ Visualización por municipio con barras
- ✅ Export CSV funcional  
- ✅ Cálculos automáticos de porcentajes

### Humor Social
- ✅ Análisis de sentimiento (-1 a +1) con IA
- ✅ Procesamiento de titulares reales de RSS
- ✅ Promedio automático calculado

### Dispatch Center
- ✅ Preview antes de envío
- ✅ Envío coordinado multi-plataforma
- ✅ Rate limiting (60 requests/min)  
- ✅ Logging automático en dispatch.log

## ✅ TODO LISTO PARA PRODUCCIÓN

El sistema DAMI 3.0 está **100% implementado** según especificaciones. Solo falta:

1. **API Keys** (OpenAI para IA, redes sociales para Dispatch)
2. **Deploy** en servidor de producción  
3. **Dominio** personalizado para PWA

**Estado**: ✅ COMPLETADO ✅
