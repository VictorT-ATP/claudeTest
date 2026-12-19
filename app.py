import datetime
import os
import markdown

from anthropic.types import ThinkingConfigParam
from dotenv import load_dotenv
from flask import Flask, render_template, request

load_dotenv()

from anthropic import Anthropic

OPENROUTER_KEY = os.environ.get("OPENROUTER_KEY")
client = Anthropic(base_url="https://openrouter.ai/api", auth_token=OPENROUTER_KEY, api_key=None)
default_model = "~recursive/flint-latest:free"
messages = []
max_tokens = 1000
model = default_model
system_prompt = "You are a knowledgable senior engineer with vast experience in AI and Cloud development.  You are brief when responding but in you explanations."

def _reset_messages():
    global messages
    messages = []
    return messages

def _save_user_msg(message):
    messages.append({
        "role": "user",
        "content": message
    })
    return messages
def _save_ai_msg(message):
    messages.append({
        "role": "assistant",
        "content": message
    })
    return messages

def create_app(test_config=None):
    # create and configure the app
    app = Flask(__name__, instance_relative_config=True)
    app.config["TEMPLATES_AUTO_RELOAD"] = True

    # a simple page that says hello
    @app.route("/")
    def home():
        return render_template("chat.html.jinja")

    @app.route("/ask", methods=["POST"])
    def ask():
        prompt = request.form.get("prompt")

        thinking_params : ThinkingConfigParam = {
            "type": "adaptive"
        }
        response = client.messages.create(model=model,
            max_tokens = max_tokens,
            thinking = thinking_params,
            messages = _save_user_msg(prompt),
            system = system_prompt)
        answer = "Thinking..."
        for block in response.content:
            if block.type == "text":
                answer = block.text
                _save_ai_msg(answer)
                break
        timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        return render_template("partials/message.html.jinja", message=markdown.markdown(answer), ts = timestamp)
    return app

    @app.route("/set-system-prompt", method=["POST"])
    def update_system_prompt():
        global system_prompt
        system_prompt = request.form.get("system_prompt")

    @app.route("/new-session")
    def reset_session():
        global messages
        messages = []


if __name__ == "__main__":
    create_app().run(debug=True)
