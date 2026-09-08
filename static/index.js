let template = null;
let container = null;
let promptBox = null;
let textarea = null;
let button = null;
let chatView = null;

function getUserMessage(message) {
    const messageBubble = document.importNode(template.content, true);
    messageBubble.querySelector(".response").classList.add("user");
    messageBubble.querySelector(".message").innerText = message;
    messageBubble.querySelector(".author").innerText = "You";
    return messageBubble;
}

function getLoadingMessage() {
    const messageBubble = document.importNode(template.content, true);
    messageBubble.querySelector(".response").classList.add("agent", "thinking-bubble");
    messageBubble.querySelector(".message").innerText = "Thinking...";
    messageBubble.querySelector(".author").innerText = "Agent";
    return messageBubble;
}

function postUserMessage() {
    const msg =  promptBox.value;
    if (!msg || !container || !template) return;
    container.appendChild(getUserMessage(msg));
    promptBox.value = "";
    container.appendChild(getLoadingMessage());
    updateScroll();
}

function updateScroll() {
    const chatBox = document.getElementById('chatView');
    chatBox.scrollTo({
        top: chatBox.scrollHeight,
        behavior: 'smooth'
    });
}

window.addEventListener("load", ()=> {
    template = document.getElementById("message-tmpl");
    container = document.getElementById('responses');
    promptBox = document.getElementById("prompt");
    chatView = document.getElementById("chatView");
    document.body.addEventListener('htmx:beforeRequest', function(evt) {
        postUserMessage();
    });
    document.body.addEventListener('htmx:afterRequest', function(evt) {
        document.querySelector(".thinking-bubble").remove();
        updateScroll();
        textarea.value = "";
    });
    button = document.getElementById("postButton");
    textarea = document.querySelector('textarea');
    textarea.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            // Stop the textarea from creating a new line
            event.preventDefault();
            button.click();
        }
    });
});
