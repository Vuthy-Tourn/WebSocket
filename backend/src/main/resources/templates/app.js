let ws, currentUser;

// Update UI connection status
function updateConnectionStatus(connected) {
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    const connectButton = document.getElementById('connectButton');

    if (connected) {
        statusDot.classList.remove('bg-error');
        statusDot.classList.add('bg-success');
        statusText.textContent = 'Connected';
        connectButton.innerHTML = '<i class="fas fa-plug"></i><span>Disconnect</span>';
        connectButton.classList.add('bg-gray-500', 'hover:bg-gray-600');
        connectButton.classList.remove('bg-primary', 'hover:bg-secondary');
    } else {
        statusDot.classList.remove('bg-success');
        statusDot.classList.add('bg-error');
        statusText.textContent = 'Disconnected';
        connectButton.innerHTML = '<i class="fas fa-plug"></i><span>Connect</span>';
        connectButton.classList.remove('bg-gray-500', 'hover:bg-gray-600');
        connectButton.classList.add('bg-primary', 'hover:bg-secondary');
    }
}

// On pressing Connect this method will be called
function connect() {
    ws = new WebSocket("ws://localhost:8080/hello");

    // This function will called everytime new message arrives
    ws.onmessage = function (e) {
        console.log(e);
        printMessage(e.data);
    };

    ws.onopen = function() {
        document.getElementById("connectButton").disabled = true;
        document.getElementById("name").disabled = true;
        currentUser = document.getElementById("name").value;
        console.log(currentUser);
        updateConnectionStatus(true);

        // Remove welcome message
        const welcomeMsg = document.getElementById("messages").querySelector('.text-center');
        if (welcomeMsg) welcomeMsg.remove();
    };

    ws.onclose = function() {
        updateConnectionStatus(false);
        document.getElementById("connectButton").disabled = false;
    };

    ws.onerror = function(error) {
        console.error("WebSocket Error:", error);
        updateConnectionStatus(false);
        document.getElementById("connectButton").disabled = false;
    };
}

// This function takes care of printing the message on browser
function printMessage(data) {
    let messages = document.getElementById("messages");
    let messageData = JSON.parse(data);

    let messageContainer = document.createElement("div");
    messageContainer.className = "mb-3 flex " + (messageData.name === currentUser ? "justify-end" : "justify-start");

    let messageBubble = document.createElement("div");
    messageBubble.className = "px-4 py-2 rounded-lg max-w-xs md:max-w-md " +
        (messageData.name === currentUser ? "bg-primary text-white rounded-br-none" : "bg-white border border-gray-200 rounded-bl-none");

    let sender = document.createElement("div");
    sender.className = "text-xs font-semibold mb-1";
    sender.textContent = messageData.name === currentUser ? "You" : messageData.name;

    let content = document.createElement("div");
    content.className = "text-sm";
    content.textContent = messageData.message;

    let time = document.createElement("div");
    time.className = "text-xs text-right mt-1 opacity-70";
    time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    messageBubble.appendChild(sender);
    messageBubble.appendChild(content);
    messageBubble.appendChild(time);
    messageContainer.appendChild(messageBubble);
    messages.appendChild(messageContainer);

    // Scroll to bottom
    messages.scrollTop = messages.scrollHeight;
}

// This function handles functionality of sending the message to websocket
function sendToGroupChat() {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
        alert("Please connect to the server first");
        return;
    }

    let messageText = document.getElementById("message").value.trim();
    if (!messageText) return;

    document.getElementById("message").value = "";
    let name = document.getElementById("name").value || "Anonymous";
    let messageObject = {
        name: name,
        message: messageText,
    };

    // Create outgoing message UI immediately
    let messages = document.getElementById("messages");
    let messageContainer = document.createElement("div");
    messageContainer.className = "mb-3 flex justify-end";

    let messageBubble = document.createElement("div");
    messageBubble.className = "px-4 py-2 rounded-lg max-w-xs md:max-w-md bg-primary text-white rounded-br-none";

    let sender = document.createElement("div");
    sender.className = "text-xs font-semibold mb-1";
    sender.textContent = "You";

    let content = document.createElement("div");
    content.className = "text-sm";
    content.textContent = messageText;

    let time = document.createElement("div");
    time.className = "text-xs text-right mt-1 opacity-70";
    time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    messageBubble.appendChild(sender);
    messageBubble.appendChild(content);
    messageBubble.appendChild(time);
    messageContainer.appendChild(messageBubble);
    messages.appendChild(messageContainer);

    // Scroll to bottom
    messages.scrollTop = messages.scrollHeight;

    // Send to WebSocket
    ws.send(JSON.stringify(messageObject));
}