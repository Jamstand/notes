import axios from 'axios';

const base = axios.create({ baseURL: '/' });

export async function register(email: string, password: string) {
  const { data } = await base.post('/auth/register', { email, password });
  return data as { accessToken: string; refreshToken: string; user: { id: string; email: string } };
}

export async function login(email: string, password: string) {
  const { data } = await base.post('/auth/login', { email, password });
  return data as { accessToken: string; refreshToken: string; user: { id: string; email: string } };
}

export async function logout(refreshToken: string) {
  await base.post('/auth/logout', { refreshToken });
}
