import axios from 'axios';
import { API_ROUTE } from '../shared/constants/routes';

export const http = axios.create({ baseURL: API_ROUTE.BASE, timeout: 10000 });

export const handleServiceError = (cause: unknown, message: string): never => {
  if (axios.isCancel(cause)) throw cause;
  throw new Error(message, { cause });
};
