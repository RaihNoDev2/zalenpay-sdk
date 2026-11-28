import http from 'http';
import https from 'https';
import { URL } from 'url';
import { ZalenPayConfig } from './types';

export class ZalenPayError extends Error {
  public status?: number;
  public code?: string;
  public details?: any;

  constructor(message: string, status?: number, code?: string, details?: any) {
    super(message);
    this.name = 'ZalenPayError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class HttpClient {
  private apiKey: string;
  private baseUrl: string;
  private timeout: number;

  constructor(config: ZalenPayConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = (config.baseUrl || 'https://api-zalenpay.acq.lat').replace(/\/$/, '');
    this.timeout = config.timeout || 15000;
  }

  public async get<T = any>(path: string, query?: Record<string, any>): Promise<T> {
    let finalPath = path.startsWith('/api') ? path : `/api${path.startsWith('/') ? path : `/${path}`}`;
    if (query && Object.keys(query).length > 0) {
      const sp = new URLSearchParams();
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null) {
          sp.append(k, String(v));
        }
      }
      finalPath += `?${sp.toString()}`;
    }
    return this.request<T>('GET', finalPath);
  }

  public async post<T = any>(path: string, body?: any): Promise<T> {
    const finalPath = path.startsWith('/api') ? path : `/api${path.startsWith('/') ? path : `/${path}`}`;
    return this.request<T>('POST', finalPath, body);
  }

  public async patch<T = any>(path: string, body?: any): Promise<T> {
    const finalPath = path.startsWith('/api') ? path : `/api${path.startsWith('/') ? path : `/${path}`}`;
    return this.request<T>('PATCH', finalPath, body);
  }

  public async delete<T = any>(path: string): Promise<T> {
    const finalPath = path.startsWith('/api') ? path : `/api${path.startsWith('/') ? path : `/${path}`}`;
    return this.request<T>('DELETE', finalPath);
  }

  private async request<T = any>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    path: string,
    body?: any,
    customHeaders?: Record<string, string>
  ): Promise<T> {
    const fullUrl = new URL(path.startsWith('http') ? path : `${this.baseUrl}${path}`);
    const isHttps = fullUrl.protocol === 'https:';
    const client = isHttps ? https : http;

    const payload = body ? JSON.stringify(body) : null;

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'X-API-Key': this.apiKey,
      'User-Agent': 'ZalenPay-Node-SDK/1.0.0',
      ...customHeaders
    };

    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload).toString();
    }

    const options = {
      protocol: fullUrl.protocol,
      hostname: fullUrl.hostname,
      port: fullUrl.port || (isHttps ? 443 : 80),
      path: `${fullUrl.pathname}${fullUrl.search}`,
      method,
      headers,
      timeout: this.timeout
    };

    return new Promise((resolve, reject) => {
      const req = client.request(options, (res) => {
        let responseData = '';
        res.on('data', (chunk) => { responseData += chunk; });
        res.on('end', () => {
          let parsed: any;
          try {
            parsed = responseData ? JSON.parse(responseData) : {};
          } catch {
            parsed = { raw: responseData };
          }

          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed.data !== undefined ? parsed.data : parsed);
          } else {
            const errCode = parsed.error?.code || 'api_error';
            const errMsg = parsed.error?.message || parsed.message || `Erro HTTP ${res.statusCode}`;
            const errDetails = parsed.error?.details || parsed.details || null;
            reject(new ZalenPayError(errMsg, res.statusCode, errCode, errDetails));
          }
        });
      });

      req.on('error', (err) => {
        reject(new ZalenPayError(`Falha de conexão com a API ZalenPay: ${err.message}`, 0, 'network_error'));
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new ZalenPayError(`Tempo limite de requisição excedido (${this.timeout}ms)`, 408, 'timeout_error'));
      });

      if (payload) {
        req.write(payload);
      }
      req.end();
    });
  }
}
