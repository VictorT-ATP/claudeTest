import time

from flask import Flask, render_template, request
from dotenv import load_dotenv
load_dotenv()

from anthropic import Anthropic

client = Anthropic()
default_model = "google/gemma-4-26b-a4b-it:free"
messages = []
max_tokens = 1000
model = default_model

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
        messages.append({
            "role": "user",
            "content": prompt
        })
        response = client.messages.create(model=model, max_tokens = max_tokens, messages = messages)

        return render_template("partials/message.html.jinja", prompt=response.content[0].text)

    return app


if __name__ == "__main__":
    create_app().run(debug=True)
