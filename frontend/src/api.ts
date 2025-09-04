import axios from 'axios';
const API = (import.meta.env.VITE_API_URL) ? import.meta.env.VITE_API_URL : 'http://localhost:3000';

let accessToken = localStorage.getItem('accessToken') || null;
let refreshToken = localStorage.getItem('refreshToken') || null;

export function setTokens(at: string, rt: string) {
  accessToken = at; refreshToken = rt;
  localStorage.setItem('accessToken', at); localStorage.setItem('refreshToken', rt);
}

const instance = axios.create({ baseURL: API });

instance.interceptors.request.use(config => {
  if (accessToken) config.headers = { ...config.headers, Authorization: `Bearer ${accessToken}` };
  return config;
});

instance.interceptors.response.use(res => res, async err => {
  if (err.response?.status === 401 && refreshToken) {
    const r = await axios.post(`${API}/auth/refresh`, {}, { headers: { Authorization: `Bearer ${refreshToken}` } });
    setTokens(r.data.accessToken, r.data.refreshToken);
    err.config.headers.Authorization = `Bearer ${localStorage.getItem('accessToken')}`;
    return instance.request(err.config);
  }
  throw err;
});

export const api = {
  register: (email:string,password:string)=>instance.post('/auth/register',{email,password}).then(r=>r.data),
  login: (email:string,password:string)=>instance.post('/auth/login',{email,password}).then(r=>r.data),
  listNotes: (params:any={})=>instance.get('/notes',{params}).then(r=>r.data),
  createNote: (p:any)=>instance.post('/notes',p).then(r=>r.data),
  getNote: (id:string)=>instance.get(`/notes/${id}`).then(r=>r.data),
  updateNote: (id:string,p:any)=>instance.patch(`/notes/${id}`,p).then(r=>r.data),
  deleteNote: (id:string)=>instance.delete(`/notes/${id}`).then(r=>r.data),
  listTags: ()=>instance.get('/tags').then(r=>r.data),
  getVersions: (id:string)=>instance.get(`/notes/${id}/versions`).then(r=>r.data)
};
