Your prompt was published

Use the prompt ID below in your API calls, or copy the example snippet for quick integration.

pmpt_693863013d9c8194bc93c362016920570c032926a27fd740
POST /v1/responses
from openai import OpenAI
client = OpenAI()

response = client.responses.create(
  prompt={
    "id": "pmpt_693863013d9c8194bc93c362016920570c032926a27fd740",
    "version": "5"
  }
)
