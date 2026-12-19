let template = null;
let chatContainer = null;
let promptBox = null;
let sysPromptBoxContainer = null;

function getUserMessage(message) {
    const messageBubble = document.importNode(template.content, true);
    messageBubble.querySelector(".response").classList.add("user");
    messageBubble.querySelector(".message").innerText = message;
    messageBubble.querySelector(".author").innerText = "You";
    messageBubble.querySelector(".timestamp").innerText = Date.now().toLocaleString();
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
    const msg = promptBox.value;
    if (!msg || !chatContainer || !template) return;
    chatContainer.appendChild(getUserMessage(msg));
    promptBox.value = "";
    chatContainer.appendChild(getLoadingMessage());
    updateScroll();
}

function updateScroll() {
    const chatBox = document.getElementById('chatView');
    chatBox.scrollTo({
        top: chatBox.scrollHeight,
        behavior: 'smooth'
    });
}

window.addEventListener("load", () => {
  template = document.getElementById("message-tmpl");
  chatContainer = document.getElementById('responses');
  promptBox = document.getElementById("prompt");

  htmx.on('htmx:beforeRequest', function (evt) {
      if (evt.target.matches("#postButton")) {
          postUserMessage();
          return;
      }
  });

  htmx.on('htmx:afterRequest', function (evt) {
      if (evt.target.matches("#postButton")) {
        document.querySelector(".thinking-bubble").remove();
        updateScroll();
        promptBox.value = "";
        return;
      }
      if (evt.target.matches("#sysPromptButton")) {
        document.getElementById("sysPromptButton").click();
        return;
      }
  });

  const postButton = document.getElementById("postButton");
  promptBox.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
          // Stop the promptBox from creating a new line
          event.preventDefault();
          postButton.click();
      }
  });

  const sysPromptButton = document.getElementById("sysPromptButton");
  sysPromptButton.addEventListener('click', function (event) {
    const sysPromptBox = document.getElementById("systemPrompt");
    if (document.body.classList.contains("hiddenSysPrompt")) {
      // Backup
      console.log(">> 1");
      sysPromptBox.dataset.promptBackup = sysPromptBox.innerText
      document.body.classList.remove("hiddenSysPrompt")
    } else {
      console.log(">> 2");
      document.body.classList.add("hiddenSysPrompt")
      sysPromptBox.innerText = sysPromptBox.dataset.promptBackup;
    }

  });
});
