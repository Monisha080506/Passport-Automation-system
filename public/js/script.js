// Frontend JS: handles forms, validation, fetch calls, token storage
const apiBase = '/api';

// helpers
function qs(sel){return document.querySelector(sel)}
function qsa(sel){return document.querySelectorAll(sel)}
function showMsg(el, msg, ok=true){el.textContent = msg; el.style.color = ok ? '#045f3b' : '#9b1c1c';}

// Registration
const regForm = qs('#registerForm');
if(regForm){
  regForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const fullName = qs('#rFullName').value.trim();
    const email = qs('#rEmail').value.trim();
    const phone = qs('#rPhone').value.trim();
    const password = qs('#rPassword').value;
    const confirm = qs('#rConfirm').value;
    const feedback = qs('#rFeedback');
    if(!fullName||!email||!phone||!password){showMsg(feedback,'Please fill all fields',false);return}
    if(password!==confirm){showMsg(feedback,'Passwords do not match',false);return}
    const res = await fetch(apiBase + '/users/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fullName,email,phone,password})});
    const data = await res.json();
    if(res.ok){showMsg(feedback,data.message,true);regForm.reset()}else{showMsg(feedback,data.message||'Error',false)}
  })
}

// Login
const loginForm = qs('#loginForm');
if(loginForm){
  loginForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const email = qs('#lEmail').value.trim();
    const password = qs('#lPassword').value;
    const feedback = qs('#lFeedback');
    const res = await fetch(apiBase + '/users/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
    const data = await res.json();
    if(res.ok && data.token){
      localStorage.setItem('token', data.token);
      showMsg(feedback,data.message,true);
      setTimeout(()=> location.href='/dashboard.html',800);
    } else showMsg(feedback,data.message||'Login failed',false);
  })
}

// Admin login
const adminLogin = qs('#adminLoginForm');
if(adminLogin){
  adminLogin.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const username = qs('#aUser').value.trim();
    const password = qs('#aPass').value;
    const fb = qs('#aFeedback');
    const res = await fetch(apiBase + '/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})});
    const data = await res.json();
    if(res.ok && data.token){localStorage.setItem('adminToken', data.token); showMsg(fb,data.message,true); setTimeout(()=> location.href='/admin-dashboard.html',700);} else showMsg(fb,data.message||'Login failed',false);
  })
}

// Apply for passport
const applyForm = qs('#applyForm');
if(applyForm){
  applyForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const token = localStorage.getItem('token');
    if(!token){alert('Please login first'); location.href='/login.html'; return}
    const formData = new FormData(applyForm);
    const res = await fetch(apiBase + '/users/apply',{method:'POST',headers:{'Authorization':'Bearer '+token},body:formData});
    const data = await res.json();
    const fb = qs('#applyFeedback');
    if(res.ok){
      showMsg(fb,`Application submitted. Tracking ID: ${data.trackingId}`,true);
      // Redirect to status page to clearly display tracking id and status
      setTimeout(()=> location.href = `/status.html?tracking=${encodeURIComponent(data.trackingId)}`, 900);
    } else showMsg(fb,data.message||'Error',false);
  })
}

// Load user's applications on dashboard
async function loadUserApps(){
  const el = qs('#myApps');
  if(!el) return;
  const token = localStorage.getItem('token');
  if(!token){el.innerHTML='<p>Please login to view applications</p>';return}
  const res = await fetch(apiBase + '/users/applications',{headers:{'Authorization':'Bearer '+token}});
  const apps = await res.json();
  if(!Array.isArray(apps)){el.innerHTML='<p>Error loading</p>';return}
  if(apps.length===0){el.innerHTML='<p>No applications yet</p>';return}
  let html = '<table class="table"><thead><tr><th>Tracking ID</th><th>Name</th><th>Applied At</th><th>Status</th></tr></thead><tbody>';
  apps.forEach(a=>{
    html += `<tr><td><a href="/status.html?tracking=${a.trackingId}">${a.trackingId}</a></td><td>${a.fullName}</td><td>${new Date(a.appliedAt).toLocaleString()}</td><td>${statusBadge(a.status)}</td></tr>`;
  })
  html += '</tbody></table>';
  el.innerHTML = html;
}

function statusBadge(status){
  if(status==='Pending') return `<span class="badge pending">Pending</span>`;
  if(status==='Approved') return `<span class="badge approved">Approved</span>`;
  return `<span class="badge rejected">Rejected</span>`;
}

// Admin: load all applications
async function loadAdminApps(){
  const el = qs('#allApps');
  if(!el) return;
  const token = localStorage.getItem('adminToken');
  if(!token){el.innerHTML='<p>Admin login required</p>';return}
  const res = await fetch(apiBase + '/admin/applications',{headers:{'Authorization':'Bearer '+token}});
  const apps = await res.json();
  if(!Array.isArray(apps)){el.innerHTML='<p>Error loading</p>';return}
  let html = '<table class="table"><thead><tr><th>Tracking ID</th><th>Applicant</th><th>Phone</th><th>Applied At</th><th>Status</th><th>Action</th></tr></thead><tbody>';
  apps.forEach(a=>{
    html += `<tr><td>${a.trackingId}</td><td>${a.fullName}<div style="font-size:12px;color:#6b7280">${a.userId?.email||''}</div></td><td>${a.userId?.phone||''}</td><td>${new Date(a.appliedAt).toLocaleString()}</td><td>${statusBadge(a.status)}</td><td>${adminActions(a._id)}</td></tr>`;
  })
  html += '</tbody></table>';
  el.innerHTML = html;
}

function adminActions(id){
  return `<div style="display:flex;gap:8px"><button class="btn btn-primary" onclick="updateStatus('${id}','Approved')">Approve</button><button class="btn btn-ghost" onclick="updateStatus('${id}','Rejected')">Reject</button></div>`;
}

window.updateStatus = async function(id,status){
  const token = localStorage.getItem('adminToken');
  if(!token){alert('Login as admin');return}
  const res = await fetch(apiBase+`/admin/applications/${id}/status`,{method:'PUT',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({status})});
  const data = await res.json();
  if(res.ok){alert('Status updated'); loadAdminApps();} else alert(data.message||'Error');
}

// On load
document.addEventListener('DOMContentLoaded', ()=>{
  loadUserApps();
  loadAdminApps();
});

// Quick status form on index: redirect to status page with tracking query
const statusForm = qs('#statusCheck');
if(statusForm){
  statusForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const input = statusForm.querySelector('input[name="tracking"]');
    const id = input && input.value.trim();
    if(!id){ alert('Please enter a tracking ID'); return }
    location.href = `/status.html?tracking=${encodeURIComponent(id)}`;
  })
}
