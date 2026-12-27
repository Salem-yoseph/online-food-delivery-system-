import type { AuthResponse, MenuItem, Order, OrderStatus, PaymentMethod, Restaurant, User } from '../types';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '') + '/api';
const TOKEN_STORAGE_KEY = 'quickbite_auth_token';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth = false, headers: customHeaders, ...fetchOptions } = options;
  const headers = new Headers(customHeaders);

  if (!headers.has('Content-Type') && fetchOptions.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...fetchOptions,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const authApi = {
  register(payload: {
    name: string;
    email: string;
    password: string;
    address?: string;
    phone?: string;
  }) {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  me() {
    return request<{ user: User }>('/auth/me', {
      auth: true,
    });
  },
};

export const restaurantsApi = {
  list(params?: { search?: string; cuisine?: string; featured?: boolean; sort?: string }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.cuisine && params.cuisine !== 'All') qs.set('cuisine', params.cuisine);
    if (params?.featured) qs.set('featured', '1');
    if (params?.sort) qs.set('sort', params.sort);
    const query = qs.toString();
    return request<{ restaurants: Restaurant[]; cuisines: string[] }>(
      `/restaurants${query ? `?${query}` : ''}`
    );
  },

  getById(id: number) {
    return request<{ restaurant: Restaurant; menuItems: MenuItem[] }>(`/restaurants/${id}`);
  },
};

export const ordersApi = {
  list() {
    return request<{ orders: Order[] }>('/orders', {
      auth: true,
    });
  },

  getById(id: number) {
    return request<{ order: Order }>(`/orders/${id}`, {
      auth: true,
    });
  },

  create(payload: {
    restaurant_id: number;
    delivery_address: string;
    phone: string;
    payment_method: PaymentMethod;
    items: Array<{ menu_item_id: number; quantity: number }>;
  }) {
    return request<{ order: Order }>('/orders', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  updateStatus(id: number, status: OrderStatus) {
    return request<{ order: Order }>(`/orders/${id}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status }),
    });
  },
};
