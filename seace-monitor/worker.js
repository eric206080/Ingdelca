/**
 * SEACE Monitor - Cloudflare Worker
 * Conecta la app web con las bases de datos de Notion
 *
 * CONFIGURACIÓN REQUERIDA (en Cloudflare Dashboard > Workers > Settings > Variables):
 * - NOTION_API_KEY: Tu API key de Notion
 * - NOTION_DB_OPORTUNIDADES: 42f8354e1c7881bc9a3eebfd1622d636
 * - NOTION_DB_HISTORIAL: 42f8354e1c7881f496abd9b70b851f02
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json'
};

export default {
  async fetch(request, env) {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // Rutas disponibles
      if (path === '/api/oportunidades') {
        return await getOportunidades(env);
      } else if (path === '/api/historial') {
        return await getHistorial(env);
      } else if (path === '/api/stats') {
        return await getStats(env);
      } else {
        return new Response(JSON.stringify({
          status: 'ok',
          endpoints: ['/api/oportunidades', '/api/historial', '/api/stats'],
          message: 'SEACE Monitor API v1.0'
        }), { headers: CORS_HEADERS });
      }
    } catch (error) {
      return new Response(JSON.stringify({
        error: error.message
      }), {
        status: 500,
        headers: CORS_HEADERS
      });
    }
  }
};

async function queryNotion(databaseId, env, filter = null) {
  const body = {
    page_size: 100
  };

  if (filter) {
    body.filter = filter;
  }

  const response = await fetch(`https://api.notion.com/v1/databases/${databaseId}/query`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.NOTION_API_KEY}`,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`Notion API error: ${response.status}`);
  }

  return await response.json();
}

async function getOportunidades(env) {
  const data = await queryNotion(env.NOTION_DB_OPORTUNIDADES, env, {
    property: 'Estado',
    status: {
      does_not_equal: '⏭️ Descartado'
    }
  });

  const oportunidades = data.results.map(page => ({
    id: page.id,
    proceso: getTitle(page.properties.Proceso),
    descripcion: getText(page.properties.Descripción),
    entidad: getText(page.properties.Entidad),
    monto: getNumber(page.properties.Monto),
    montoExpRequerida: getNumber(page.properties['Monto Exp. Requerida']),
    fechaLimite: getDate(page.properties['Fecha Límite']),
    fechaPublicacion: getDate(page.properties['Fecha Publicación']),
    estado: getSelect(page.properties.Estado),
    prioridad: getSelect(page.properties.Prioridad),
    empresa: getSelect(page.properties.Empresa),
    matchExperiencia: getSelect(page.properties['Match Experiencia']),
    grupoExperiencia: getSelect(page.properties['Grupo Experiencia']),
    tipoProceso: getSelect(page.properties['Tipo Proceso']),
    probabilidad: getSelect(page.properties.Probabilidad),
    valorEstrategico: getSelect(page.properties['Valor Estratégico']),
    gapExperiencia: getText(page.properties['Gap Experiencia']),
    proximoPaso: getText(page.properties['Próximo Paso']),
    linkSeace: getUrl(page.properties['Link SEACE']),
    notionUrl: page.url
  }));

  return new Response(JSON.stringify({
    success: true,
    count: oportunidades.length,
    data: oportunidades,
    lastUpdated: new Date().toISOString()
  }), { headers: CORS_HEADERS });
}

async function getHistorial(env) {
  const data = await queryNotion(env.NOTION_DB_HISTORIAL, env);

  const historial = data.results.map(page => ({
    id: page.id,
    proceso: getTitle(page.properties.Proceso),
    entidad: getText(page.properties.Entidad),
    empresa: getSelect(page.properties.Empresa),
    resultado: getSelect(page.properties.Resultado),
    montoReferencial: getNumber(page.properties['Monto Referencial']),
    montoOfertado: getNumber(page.properties['Monto Ofertado']),
    montoGanado: getNumber(page.properties['Monto Ganado']),
    montoGanador: getNumber(page.properties['Monto Ganador']),
    fechaPostulacion: getDate(page.properties['Fecha Postulación']),
    fechaAdjudicacion: getDate(page.properties['Fecha Adjudicación']),
    numeroPostores: getNumber(page.properties['Número Postores']),
    posicionFinal: getNumber(page.properties['Posición Final']),
    margenReal: getNumber(page.properties['Margen Real %']),
    experienciaGanada: getNumber(page.properties['Experiencia Ganada']),
    area: getSelect(page.properties.Área),
    tipoProceso: getSelect(page.properties['Tipo Proceso']),
    razonResultado: getText(page.properties['Razón Resultado']),
    leccionesAprendidas: getText(page.properties['Lecciones Aprendidas']),
    calificacion: getSelect(page.properties.Calificación),
    notionUrl: page.url
  }));

  return new Response(JSON.stringify({
    success: true,
    count: historial.length,
    data: historial,
    lastUpdated: new Date().toISOString()
  }), { headers: CORS_HEADERS });
}

async function getStats(env) {
  // Obtener oportunidades activas
  const opData = await queryNotion(env.NOTION_DB_OPORTUNIDADES, env, {
    and: [
      {
        property: 'Estado',
        status: {
          does_not_equal: '⏭️ Descartado'
        }
      },
      {
        property: 'Estado',
        status: {
          does_not_equal: '✅ Ganado'
        }
      },
      {
        property: 'Estado',
        status: {
          does_not_equal: '❌ Perdido'
        }
      }
    ]
  });

  // Obtener historial
  const histData = await queryNotion(env.NOTION_DB_HISTORIAL, env);

  const oportunidades = opData.results;
  const historial = histData.results;

  // Calcular estadísticas
  const activas = oportunidades.length;
  const altaPrioridad = oportunidades.filter(p =>
    getSelect(p.properties.Prioridad) === '🔴 Alta'
  ).length;

  // Por vencer (próximos 7 días)
  const hoy = new Date();
  const en7dias = new Date(hoy.getTime() + 7 * 24 * 60 * 60 * 1000);
  const porVencer = oportunidades.filter(p => {
    const fecha = getDate(p.properties['Fecha Límite']);
    if (!fecha) return false;
    const fechaLimite = new Date(fecha);
    return fechaLimite >= hoy && fechaLimite <= en7dias;
  }).length;

  // Monto total potencial
  const montoTotal = oportunidades.reduce((sum, p) => {
    return sum + (getNumber(p.properties.Monto) || 0);
  }, 0);

  // Stats del historial
  const ganados = historial.filter(p =>
    getSelect(p.properties.Resultado) === '✅ Ganado'
  );
  const perdidos = historial.filter(p =>
    getSelect(p.properties.Resultado) === '❌ Perdido'
  );

  const totalGanado = ganados.reduce((sum, p) =>
    sum + (getNumber(p.properties['Monto Ganado']) || 0), 0
  );

  const experienciaAcumulada = ganados.reduce((sum, p) =>
    sum + (getNumber(p.properties['Experiencia Ganada']) || 0), 0
  );

  // Tasa de éxito
  const totalPostulaciones = ganados.length + perdidos.length;
  const tasaExito = totalPostulaciones > 0
    ? Math.round((ganados.length / totalPostulaciones) * 100)
    : 0;

  return new Response(JSON.stringify({
    success: true,
    stats: {
      oportunidades: {
        activas,
        altaPrioridad,
        porVencer,
        montoTotalPotencial: montoTotal
      },
      historial: {
        ganados: ganados.length,
        perdidos: perdidos.length,
        totalGanado,
        experienciaAcumulada,
        tasaExito
      }
    },
    lastUpdated: new Date().toISOString()
  }), { headers: CORS_HEADERS });
}

// Helper functions para extraer datos de Notion
function getTitle(prop) {
  return prop?.title?.[0]?.plain_text || '';
}

function getText(prop) {
  return prop?.rich_text?.[0]?.plain_text || '';
}

function getNumber(prop) {
  return prop?.number || null;
}

function getSelect(prop) {
  return prop?.select?.name || prop?.status?.name || '';
}

function getDate(prop) {
  return prop?.date?.start || null;
}

function getUrl(prop) {
  return prop?.url || '';
}
