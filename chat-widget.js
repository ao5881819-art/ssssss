import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

/* ========= Firestore ========= */
const db = getFirestore(app);

/* ========= User ID (خاص بكل عميل) ========= */
let userId = localStorage.getItem("chat_user_id");
if (!userId) {
  userId = "user_" + Math.random().toString(36).substring(2, 10);
  localStorage.setItem("chat_user_id", userId);
}

/* ========= زر خدمة العملاء ========= */
if (!document.getElementById("support-btn")) {
  const btn = document.createElement("div");
  btn.id = "support-btn";
  btn.textContent = "خدمة العملاء";
  document.body.appendChild(btn);
}

/* ========= نافذة الشات ========= */
if (!document.getElementById("chat-box")) {
  const chatBox = document.createElement("div");
  chatBox.id = "chat-box";
  chatBox.innerHTML = `
    <div id="chat-header">
      <span>خدمة العملاء</span>
      <button id="close-chat">×</button>
    </div>
    <div id="chat-messages"></div>
    <div id="chat-input-box">
      <input id="chat-input" type="text" placeholder="اكتب رسالتك..." />
      <button id="send-msg">إرسال</button>
    </div>
  `;
  document.body.appendChild(chatBox);
}

/* ========= CSS ========= */
const style = document.createElement("style");
style.innerHTML = `
#support-btn{
  position:fixed;
  right:0;
  top:50%;
  transform:translateY(-50%);
  background:#3498db;
  color:#fff;
  padding:14px 10px;
  font-weight:700;
  border-radius:10px 0 0 10px;
  cursor:pointer;
  z-index:9999;
  writing-mode:vertical-rl;
  text-orientation:mixed;
  box-shadow:0 0 15px rgba(52,152,219,.7);
}

#chat-box{
  position:fixed;
  bottom:20px;
  right:20px;
  width:320px;
  height:420px;
  background:#111;
  border-radius:12px;
  display:none;
  flex-direction:column;
  z-index:9999;
  box-shadow:0 0 25px rgba(52,152,219,.8);
}

#chat-header{
  background:#3498db;
  color:#fff;
  padding:10px;
  display:flex;
  justify-content:space-between;
  align-items:center;
  font-weight:700;
  border-radius:12px 12px 0 0;
}

#chat-header button{
  background:none;
  border:none;
  color:#fff;
  font-size:20px;
  cursor:pointer;
}

#chat-messages{
  flex:1;
  padding:10px;
  overflow-y:auto;
  font-size:14px;
  color:#eee;
}

.msg-user{
  text-align:right;
  margin-bottom:8px;
  color:#3498db;
}

.msg-admin{
  text-align:left;
  margin-bottom:8px;
  color:#2ecc71;
}

#chat-input-box{
  display:flex;
  border-top:1px solid #333;
}

#chat-input{
  flex:1;
  padding:10px;
  border:none;
  outline:none;
  background:#222;
  color:#fff;
}

#send-msg{
  background:#3498db;
  border:none;
  color:#fff;
  padding:10px 14px;
  cursor:pointer;
}
`;
document.head.appendChild(style);

/* ========= فتح / غلق ========= */
const supportBtn = document.getElementById("support-btn");
const chatBox = document.getElementById("chat-box");
const closeChat = document.getElementById("close-chat");

supportBtn.onclick = () => {
  chatBox.style.display = "flex";
};

closeChat.onclick = () => {
  chatBox.style.display = "none";
};

/* ========= إرسال رسالة ========= */
const chatInput = document.getElementById("chat-input");
const sendBtn = document.getElementById("send-msg");

async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  await addDoc(collection(db, "messages"), {
    userId: userId,
    text: text,
    timestamp: serverTimestamp()
  });

  chatInput.value = "";
}

sendBtn.onclick = sendMessage;
chatInput.addEventListener("keypress", e => {
  if (e.key === "Enter") sendMessage();
});

/* ========= استقبال الرسائل (خاصة فقط) ========= */
const q = query(collection(db, "messages"), orderBy("timestamp"));
onSnapshot(q, snapshot => {
  const box = document.getElementById("chat-messages");
  box.innerHTML = "";

  snapshot.forEach(doc => {
    const d = doc.data();
    if (d.userId === userId || d.userId === "admin") {
      const div = document.createElement("div");
      div.className = d.userId === "admin" ? "msg-admin" : "msg-user";
      div.textContent =
        (d.userId === "admin" ? "خدمة العملاء: " : "أنت: ") + d.text;
      box.appendChild(div);
    }
  });

  box.scrollTop = box.scrollHeight;
});
