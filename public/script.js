const apiBase = '/api';
let token = localStorage.getItem('token') || null;
let username = localStorage.getItem('username') || null;

const authContainer = document.getElementById('authContainer');
const loginCard = document.getElementById('loginCard');
const registerCard = document.getElementById('registerCard');
const todoContainer = document.getElementById('todoContainer');

const loginUsername = document.getElementById('loginUsername');
const loginPassword = document.getElementById('loginPassword');
const loginBtn = document.getElementById('loginBtn');
const showRegister = document.getElementById('showRegister');

const regUsername = document.getElementById('regUsername');
const regPassword = document.getElementById('regPassword');
const regBtn = document.getElementById('regBtn');
const showLogin = document.getElementById('showLogin');

const greet = document.getElementById('greet');
const logoutBtn = document.getElementById('logoutBtn');
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');

function showLoginCard(){ loginCard.style.display='flex'; registerCard.style.display='none'; }
function showRegisterCard(){ loginCard.style.display='none'; registerCard.style.display='flex'; }

showRegister.addEventListener('click', (e)=>{ e.preventDefault(); showRegisterCard(); });
showLogin.addEventListener('click', (e)=>{ e.preventDefault(); showLoginCard(); });

loginBtn.addEventListener('click', async ()=>{
  const res = await fetch(apiBase + '/auth/login', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ username: loginUsername.value.trim(), password: loginPassword.value })
  });
  const data = await res.json();
  if(res.ok){
    token = data.token; username = data.username;
    localStorage.setItem('token', token); localStorage.setItem('username', username);
    showTodo();
  } else {
    alert(data.message || 'Login failed');
  }
});

regBtn.addEventListener('click', async ()=>{
  const res = await fetch(apiBase + '/auth/register', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ username: regUsername.value.trim(), password: regPassword.value })
  });
  const data = await res.json();
  if(res.ok){
    alert('Registered! Please login.');
    showLoginCard();
  } else {
    alert(data.message || 'Register failed');
  }
});

logoutBtn.addEventListener('click', ()=>{ localStorage.removeItem('token'); localStorage.removeItem('username'); token=null; username=null; showAuth(); });

function showAuth(){ authContainer.style.display='block'; todoContainer.style.display='none'; }
function showTodo(){ authContainer.style.display='none'; todoContainer.style.display='block'; greet.textContent = (username ? username + "'s To-Do" : 'My To-Do'); loadTasks(); }

async function loadTasks(){
  taskList.innerHTML='';
  try {
    const res = await fetch(apiBase + '/tasks', { headers: { Authorization: 'Bearer ' + token }});
    if(!res.ok) throw new Error('Failed to fetch');
    const tasks = await res.json();
    tasks.forEach(addTaskToUI);
  } catch (err) {
    console.error(err);
    alert('Could not load tasks. Please login again.');
    localStorage.removeItem('token'); localStorage.removeItem('username');
    showAuth();
  }
}

function addTaskToUI(task){
  const li = document.createElement('li');
  li.textContent = task.text;
  if(task.completed) li.classList.add('completed');

  li.addEventListener('click', async ()=>{
    const res = await fetch(apiBase + '/tasks/' + task._id, { method:'PATCH', headers:{ Authorization: 'Bearer ' + token }});
    if(res.ok){
      li.classList.toggle('completed');
    }
  });

  const del = document.createElement('button');
  del.textContent = 'Delete';
  del.className = 'delete';
  del.addEventListener('click', async (e)=>{
    e.stopPropagation();
    const res = await fetch(apiBase + '/tasks/' + task._id, { method:'DELETE', headers:{ Authorization: 'Bearer ' + token }});
    if(res.ok) li.remove();
  });

  li.appendChild(del);
  taskList.appendChild(li);
}

addBtn.addEventListener('click', async ()=>{
  const text = taskInput.value.trim();
  if(!text) return;
  const res = await fetch(apiBase + '/tasks', {
    method:'POST', headers:{ 'Content-Type':'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify({ text })
  });
  if(res.ok){
    const task = await res.json();
    addTaskToUI(task);
    taskInput.value='';
  } else {
    alert('Could not add task');
  }
});

// Init UI
if(token){
  showTodo();
} else {
  showAuth();
}