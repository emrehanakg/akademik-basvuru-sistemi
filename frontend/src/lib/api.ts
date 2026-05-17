import axios from 'axios';
import { Configuration, FrontendApi } from '@ory/client';

// 1. Ory Kratos Bağlantısı (Kimlik)
export const ory = new FrontendApi(
  new Configuration({
    basePath: 'http://localhost:4433', // Kratos Public API
    baseOptions: {
      withCredentials: true, // Cookie gönderimi için şart
    },
  })
);

// 2. Bizim Backend Bağlantımız (Başvuru & Dosya)
export const backend = axios.create({
  baseURL: 'http://localhost:7001',
  withCredentials: true, 
});

// Yardımcı: Backend'e istek atarken User ID'yi header'a ekle
export const setAuthToken = (userId: string, role: string) => {
  backend.defaults.headers.common['X-User-Id'] = userId;
  backend.defaults.headers.common['X-User-Role'] = role;
};
