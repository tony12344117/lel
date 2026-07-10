const WORKER_URL = 'https://YOUR_WORKER.workers.dev'; // ← 나중에 바꿀 곳

const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const statusDiv = document.getElementById('status');

let history = JSON.parse(localStorage.getItem('venice_chat_history')) || [];

function render() {
  chatBox.innerHTML = '';
  history.forEach(msg => {
    const div = document.createElement('div');
    div.className = `message ${msg.role}`;
    div.textContent = msg.content;
    chatBox.appendChild(div);
  });
  chatBox.scrollTop = chatBox.scrollHeight;
}
function save() { localStorage.setItem('venice_chat_history', JSON.stringify(history)); }

async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;
  history.push({ role: 'user', content: text });
  render();
  userInput.value = '';
  statusDiv.textContent = '답변 생성 중...';
  try {
    const res = await fetch(WORKER_URL + '/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history, model: 'llama-3.1-405b' })
    });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    history.push({ role: 'assistant', content: data.reply });
    save(); render();
    statusDiv.textContent = data.systemNote || '';
  } catch (err) {
    statusDiv.textContent = `❌ 오류: ${err.message}`;
    history.push({ role: 'assistant', content: `[오류] ${err.message}` });
    render();
  }
}
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });
render();