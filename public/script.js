document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    let conversation = [];

    // --- Theme Toggle Logic ---
    const applyTheme = (theme) => {
        if (theme === 'dark') {
            body.classList.add('dark-mode');
            themeToggle.textContent = '☀️';
        } else {
            body.classList.remove('dark-mode');
            themeToggle.textContent = '🌙';
        }
    };

    themeToggle.addEventListener('click', () => {
        const currentTheme = body.classList.contains('dark-mode') ? 'light' : 'dark';
        localStorage.setItem('theme', currentTheme);
        applyTheme(currentTheme);
    });

    // Apply saved theme on load
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);

    // --- Chat Logic ---
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userMessage = userInput.value.trim();

        if (!userMessage) {
            return;
        }

        addMessageToChatBox('user', userMessage);
        conversation.push({ role: 'user', text: userMessage });
        userInput.value = '';

        const thinkingMessage = addMessageToChatBox('bot', 'Thinking...');

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ conversation }),
            });

            if (!response.ok) {
                thinkingMessage.textContent = 'Failed to get response from server.';
                return;
            }

            const data = await response.json();

            if (data.result) {
                updateMessageInChatBox(thinkingMessage, data.result);
                conversation.push({ role: 'model', text: data.result });
            } else {
                thinkingMessage.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            console.error('Error:', error);
            thinkingMessage.textContent = 'Failed to get response from server.';
        }
    });

    function addMessageToChatBox(role, message) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', `${role}-message`);
        messageElement.textContent = message;
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    }

    function updateMessageInChatBox(messageElement, newMessage) {
        let formattedMessage = newMessage
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<li>$1</li>');

        if (formattedMessage.includes('<li>')) {
            formattedMessage = '<ul>' + formattedMessage.replace(/<\/li>\s*<li>/g, '</li><li>') + '</ul>';
            formattedMessage = formattedMessage.replace(/<\/ul>\s*<ul>/g, '');
        }
        
        formattedMessage = formattedMessage
            .replace(/---/g, '<hr>')
            .replace(/\n/g, '<br>');

        messageElement.innerHTML = formattedMessage;
        chatBox.scrollTop = chatBox.scrollHeight;
    }
});