import React, { useEffect, useState } from 'react';
import { api, setTokens } from './api';

function LoginForm({ onDone }: { onDone: ()=>void }) {
  const [email,setEmail]=useState('user@example.com');
  const [password,setPassword]=useState('password123');
  const [isRegister,setIsRegister]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const submit=async(e:any)=>{
    e.preventDefault(); setError(null);
    try {
      const res = isRegister ? await api.register(email,password) : await api.login(email,password);
      setTokens(res.accessToken,res.refreshToken);
      onDone();
    } catch(err:any){ setError(err.response?.data?.message || err.message || 'Error'); }
  };
  return (
    <form onSubmit={submit} style={{maxWidth:360, margin:'40px auto', display:'flex', gap:8, flexDirection:'column'}}>
      <h2>{isRegister?'Регистрация':'Вход'}</h2>
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder='email' type='email' required/>
      <input value={password} onChange={e=>setPassword(e.target.value)} placeholder='password' type='password' required/>
      <button type='submit'>{isRegister?'Зарегистрироваться':'Войти'}</button>
      <button type='button' onClick={()=>setIsRegister(r=>!r)}>{isRegister?'У меня есть аккаунт':'Создать аккаунт'}</button>
      {error && <div style={{color:'red'}}>{error}</div>}
    </form>
  );
}

function NoteEditor({ initial, onSave, onCancel }: any) {
  const [title,setTitle]=useState(initial?.title||'');
  const [content,setContent]=useState(initial?.content||'');
  const [tags,setTags]=useState((initial?.tags||[]).map((t:any)=>t.name).join(', '));
  const [isFavorite,setIsFavorite]=useState(initial?.is_favorite||false);
  const [remindAt,setRemindAt]=useState(initial?.remind_at||'');
  const save=()=>onSave({ title, content, tags: tags.split(',').map((t:any)=>t.trim()).filter(Boolean), is_favorite: isFavorite, remind_at: remindAt||null });
  return (
    <div style={{display:'flex',flexDirection:'column',gap:8,border:'1px solid #ddd',padding:12,borderRadius:8}}>
      <input placeholder='Заголовок' value={title} onChange={e=>setTitle(e.target.value)} />
      <textarea placeholder='Текст' value={content} onChange={e=>setContent(e.target.value)} rows={6}/>
      <input placeholder='теги (через запятую)' value={tags} onChange={e=>setTags(e.target.value)} />
      <label><input type='checkbox' checked={isFavorite} onChange={e=>setIsFavorite(e.target.checked)} /> Избранное</label>
      <input type='datetime-local' value={remindAt||''} onChange={e=>setRemindAt(e.target.value)} />
      <div style={{display:'flex',gap:8}}>
        <button onClick={save}>Сохранить</button>
        <button onClick={onCancel} type='button'>Отмена</button>
      </div>
    </div>
  );
}

export default function App() {
  const [authed,setAuthed]=useState(!!localStorage.getItem('accessToken'));
  const [notes,setNotes]=useState<any[]>([]);
  const [search,setSearch]=useState('');
  const [tag,setTag]=useState('');
  const [sort,setSort]=useState('updated_at');
  const [order,setOrder]=useState<'ASC'|'DESC'>('DESC');
  const [loading,setLoading]=useState(false);
  const [editing,setEditing]=useState<any|null>(null);
  const [creating,setCreating]=useState(false);

  const load = async()=>{
    setLoading(true);
    const params:any={ sort, order };
    if (search) params.search=search;
    if (tag) params.tag=tag;
    const data = await api.listNotes(params);
    setNotes(data);
    setLoading(false);
  };

  useEffect(()=>{ if (authed) load(); }, [authed, sort, order]);

  if (!authed) return <LoginForm onDone={()=>setAuthed(true)} />;

  return (
    <div style={{maxWidth:900, margin:'20px auto', padding:16}}>
      <h1>Заметки</h1>
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:12}}>
        <input placeholder='поиск...' value={search} onChange={e=>setSearch(e.target.value)} />
        <input placeholder='тег' value={tag} onChange={e=>setTag(e.target.value)} />
        <select value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="created_at">по дате создания</option>
          <option value="updated_at">по дате обновления</option>
          <option value="title">по заголовку</option>
        </select>
        <select value={order} onChange={e=>setOrder(e.target.value as any)}>
          <option value="DESC">убывание</option><option value="ASC">возрастание</option>
        </select>
        <button onClick={load}>Применить</button>
        <button onClick={()=>{ setCreating(true); setEditing(null); }}>+ Новая</button>
      </div>

      {creating && <NoteEditor onCancel={()=>setCreating(false)} onSave={async (p:any)=>{ await api.createNote(p); setCreating(false); load(); }} />}
      {editing && <NoteEditor initial={editing} onCancel={()=>setEditing(null)} onSave={async (p:any)=>{ await api.updateNote(editing.id,p); setEditing(null); load(); }} />}

      {loading ? <div>Загрузка...</div> : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:12}}>
          {notes.map(n=>(
            <div key={n.id} style={{border:'1px solid #ddd',padding:12,borderRadius:8}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <strong>{n.title}</strong>
                <button onClick={async()=>{ await api.updateNote(n.id,{ is_favorite: !n.is_favorite }); load(); }}>{n.is_favorite?'★':'☆'}</button>
              </div>
              <div style={{whiteSpace:'pre-wrap',marginTop:8}}>{n.content}</div>
              <div style={{marginTop:8,fontSize:12,opacity:.8}}>Теги: {n.tags?.map((t:any)=>t.name).join(', ') || '—'}</div>
              {n.remind_at && <div style={{marginTop:4,fontSize:12}}>⏰ {new Date(n.remind_at).toLocaleString()}</div>}
              <div style={{display:'flex',gap:8,marginTop:8}}>
                <button onClick={()=>setEditing(n)}>Редактировать</button>
                <button onClick={async()=>{ if (confirm('Удалить заметку?')) { await api.deleteNote(n.id); load(); } }}>Удалить</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
