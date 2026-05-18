// Basic admin client script used by all admin pages
(function(){
  const tokenKey = 'token';

  function getToken(){ return localStorage.getItem(tokenKey); }
  function authHeader(){ const t = getToken(); return t ? { 'Authorization': `Bearer ${t}` } : {}; }

  async function checkAdmin(){
    const token = getToken();
    if(!token) return redirectLogin();
    try{
      const res = await fetch('/api/auth/me',{ headers: { ...authHeader(), 'Content-Type': 'application/json' } });
      if(!res.ok) return redirectLogin();
      const data = await res.json();
      if(!data || data.role !== 'admin') return redirectLogin();
      return data;
    }catch(e){ redirectLogin(); }
  }

  function redirectLogin(){ window.location.href = '/login.html'; }

  async function loadProducts(){
    const res = await fetch('/api/products?limit=1000');
    const json = await res.json();
    const rows = (json.data || json).data || json.data || json; // robust parsing
    const tbody = document.querySelector('#products-table tbody');
    tbody.innerHTML = '';
    (rows || []).forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${p.name}</td><td>${p.category||''}</td><td>$${p.price}</td><td>${p.isAvailable? 'Yes':'No'}</td>
        <td><button data-id="${p._id}" class="delete">Delete</button></td>`;
      tbody.appendChild(tr);
    });
    tbody.querySelectorAll('.delete').forEach(btn=>btn.addEventListener('click', async e=>{
      const id = e.target.dataset.id;
      if(!confirm('Delete product?')) return;
      const r = await fetch(`/api/products/${id}`,{ method:'DELETE', headers: {...authHeader()} });
      if(r.ok) loadProducts(); else alert('Failed');
    }));
  }

  async function createProduct(form){
    const fd = new FormData(form);
    const r = await fetch('/api/products', { method: 'POST', headers: { ...authHeader() }, body: fd });
    if(r.ok) return await r.json();
    const txt = await r.text(); throw new Error(txt || 'Create failed');
  }

  async function loadOrders(){
    const r = await fetch('/api/orders', { headers: { ...authHeader() } });
    const json = await r.json();
    const orders = json.data || json;
    const tbody = document.querySelector('#orders-table tbody');
    tbody.innerHTML = '';
    (orders || []).forEach(o=>{
      const items = (o.items||[]).map(i=>`${i.name} x${i.quantity}`).join(', ');
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${o.userId?.name || (o.userId || '')}</td>
        <td>${items}</td>
        <td>$${o.totalAmount ?? o.total ?? ''}</td>
        <td>${new Date(o.createdAt).toLocaleString()}</td>
        <td>${statusSelect(o.status||'pending', o._id)}</td>`;
      tbody.appendChild(tr);
      tr.querySelector('select')?.addEventListener('change', async (e)=>{
        const status = e.target.value;
        await fetch(`/api/orders/${o._id}/status`,{ method:'PUT', headers:{ 'Content-Type':'application/json', ...authHeader() }, body: JSON.stringify({ status }) });
        loadOrders();
      });
    });
  }

  function statusSelect(value, id){
    const opts = ['pending','confirmed','delivered','cancelled'];
    return `<select data-id="${id}">${opts.map(s=>`<option value="${s}" ${s===value? 'selected':''}>${s}</option>`).join('')}</select>`;
  }

  async function loadDashboard(){
    const p = await fetch('/api/products?limit=1000').then(r=>r.json()).then(j=>j.data||j);
    const o = await fetch('/api/orders', { headers: {...authHeader()} }).then(r=>r.json()).then(j=>j.data||j);
    const totalProducts = (p || []).length;
    const totalOrders = (o || []).length;
    const pending = (o || []).filter(x=> x.status !== 'delivered' && x.status !== 'cancelled').length;
    document.getElementById('total-products').textContent = totalProducts;
    document.getElementById('total-orders').textContent = totalOrders;
    document.getElementById('pending-orders').textContent = pending;
  }

  // page init
  document.addEventListener('DOMContentLoaded', async ()=>{
    await checkAdmin();

    document.getElementById('admin-logout')?.addEventListener('click', ()=>{ localStorage.removeItem(tokenKey); window.location.href='/login.html'; });

    const body = document.body;
    if(body.id === 'admin-products'){
      await loadProducts();
      const open = document.getElementById('open-add-product');
      const modal = document.getElementById('add-modal');
      const close = document.getElementById('close-add');
      open?.addEventListener('click', ()=> modal.classList.remove('hidden'));
      close?.addEventListener('click', ()=> modal.classList.add('hidden'));
      document.getElementById('product-form')?.addEventListener('submit', async (e)=>{
        e.preventDefault();
        try{
          await createProduct(e.target);
          modal.classList.add('hidden');
          e.target.reset();
          await loadProducts();
        }catch(err){ alert(err.message || 'Create failed'); }
      });
    }

    if(body.id === 'admin-orders'){
      await loadOrders();
    }

    if(body.id === 'admin-dashboard'){
      await loadDashboard();
    }
  });
})();
