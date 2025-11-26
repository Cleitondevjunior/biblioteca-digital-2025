/**
 * Obtém o endereço IP real do cliente
 * Suporta proxies, load balancers e diferentes configurações
 * 
 * @param {Object} req - Objeto request do Express
 * @returns {string} - Endereço IP do cliente
 */
export function getClientIP(req) {
  // Tenta obter IP de diferentes headers (usados por proxies/load balancers)
  const forwarded = req.headers['x-forwarded-for'];
  const realIP = req.headers['x-real-ip'];
  const cloudflareIP = req.headers['cf-connecting-ip'];
  
  // X-Forwarded-For pode conter múltiplos IPs separados por vírgula
  // O primeiro é o IP do cliente original
  if (forwarded) {
    const ips = forwarded.split(',').map(ip => ip.trim());
    return ips[0];
  }
  
  // Headers alternativos
  if (cloudflareIP) return cloudflareIP;
  if (realIP) return realIP;
  
  // IP direto do socket (quando não há proxy)
  if (req.ip) {
    // Remove prefixo IPv6 se for IPv4 mapeado
    return req.ip.replace(/^::ffff:/, '');
  }
  
  // Fallback para conexão direta
  if (req.connection && req.connection.remoteAddress) {
    return req.connection.remoteAddress.replace(/^::ffff:/, '');
  }
  
  // Caso nenhum método funcione
  return 'unknown';
}

export default { getClientIP };
