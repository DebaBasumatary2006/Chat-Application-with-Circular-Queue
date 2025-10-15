class CircularQueue {
    constructor(size) {
        this.size = size;
        this.queue = new Array(size);
        this.front = 0;
        this.rear = 0;
        this.length = 0;
    }

    enqueue(message) {
        this.queue[this.rear] = message;
        this.rear = (this.rear + 1) % this.size;
        if (this.length < this.size) {
            this.length++;
        } else {
            this.front = (this.front + 1) % this.size; // Overwrite oldest
        }
    }

    getMessages() {
        let msgs = [];
        for (let i = 0; i < this.length; i++) {
            let idx = (this.front + i) % this.size;
            msgs.push(this.queue[idx]);
        }
        return msgs;
    }

    clear() {
        this.queue = new Array(this.size);
        this.front = this.rear = this.length = 0;
    }
}

const queueSize = 25;
const messageQueue = new CircularQueue(queueSize);

const messagesContainer = document.getElementById('chat-body');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');

// Render messages from the circular queue
function renderMessages() {
    messagesContainer.innerHTML = '';
    const messages = messageQueue.getMessages();
    messages.forEach(msg => {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message' + (msg.self ? ' you' : '');
        msgDiv.innerHTML = `
            <div class="message-content">${msg.content}</div>
            <div class="message-meta">${msg.user} • ${msg.time}</div>
        `;
        messagesContainer.appendChild(msgDiv);
    });
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Send message handler
sendBtn.addEventListener('click', function() {
    sendMessage();
});

messageInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

function sendMessage() {
    const text = messageInput.value.trim();
    if (!text) return;
    const msg = {
        user: "You",
        content: text,
        time: new Date().toLocaleTimeString(),
        self: true
    };
    messageQueue.enqueue(msg);
    renderMessages();

    // Send to backend
    fetch('backend.php?action=addMessage', {
        method: 'POST',
        body: new URLSearchParams({ content: text, user: "You" })
    });
    messageInput.value = '';
}

// Load messages from backend (fetch last 25)
function fetchMessages() {
    fetch('backend.php?action=getMessages')
        .then(res => res.json())
        .then(data => {
            messageQueue.clear();
            data.reverse().forEach(msg => {
                messageQueue.enqueue({
                    user: msg.user,
                    content: msg.content,
                    time: msg.time,
                    self: msg.user === "You"
                });
            });
            renderMessages();
        });
}

// Initial load
window.onload = fetchMessages;