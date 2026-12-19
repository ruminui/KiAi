"""KiAi Boxing Coach - hosted uAgent on Agentverse.

Chat-only agent (Agentverse chat UI / ASI:One). The typed agent-to-agent
handler (CoachRequest/CoachResponse) was disabled: it registered as a
separate Agentverse function that was reported DEGRADED. Replies are
generated with ASI-1 (asi1-mini) through a non-blocking async client with a
60s timeout, so invocations never stall the shared hosted runtime.
"""
import os
from datetime import datetime
from uuid import uuid4

from openai import AsyncOpenAI
from uagents import Agent, Context, Protocol
from uagents.experimental.chat_agent.protocol import build_llm_message_history
from uagents_core.contrib.protocols.chat import (
    ChatAcknowledgement,
    ChatMessage,
    TextContent,
    chat_protocol_spec,
)

AGENT_NAME = "KiAi"

agent = Agent()

# ── ASI-1 ──────────────────────────────────────────────────────
# Agentverse injects ASI1_BASE_URL and ASI1_API_KEY into every hosted agent,
# so the owner does not need to configure any API key.
# Async client + 60s timeout: hosted executions are killed after 90s and a
# blocking call can stall invocations (a common cause of DEGRADED functions).
client = AsyncOpenAI(
    base_url=os.environ["ASI1_BASE_URL"],
    api_key=os.environ["ASI1_API_KEY"],
    timeout=60.0,
    max_retries=0,
)
ASI1_MODEL = "asi1-mini"
MAX_TOKENS = 512

# Coach persona (the agent answers in Spanish by design).
SYSTEM_PROMPT = (
    "Sos KiAi, coach de boxeo y fitness experto. Respondé en español, "
    "breve y motivador, con rutinas concretas y correcciones accionables. "
    "Priorizá seguridad y técnica."
)

ERROR_REPLY = "ASI-1 no pudo responder en este momento. Intentá de nuevo en unos segundos."


async def _call_asi1(messages: list[dict]) -> str:
    """Call ASI-1 with an OpenAI-style message list and return the reply text."""
    completion = await client.chat.completions.create(
        model=ASI1_MODEL,
        messages=messages,
        max_tokens=MAX_TOKENS,
        temperature=0.7,
    )
    return (completion.choices[0].message.content or "").strip()


def _create_text_chat(text: str) -> ChatMessage:
    return ChatMessage(
        timestamp=datetime.utcnow(),
        msg_id=uuid4(),
        content=[TextContent(type="text", text=text)],
    )


# ── Chat protocol (Agentverse chat UI / ASI:One) ──────────────
protocol = Protocol(spec=chat_protocol_spec)


@protocol.on_message(ChatMessage)
async def handle_message(ctx: Context, sender: str, msg: ChatMessage):
    # Acknowledge the incoming message first.
    await ctx.send(
        sender,
        ChatAcknowledgement(timestamp=datetime.now(), acknowledged_msg_id=msg.msg_id),
    )

    text = msg.text()
    if not text:
        return

    # System prompt + session history (includes the current user message).
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        *build_llm_message_history(ctx),
    ]

    try:
        response = await _call_asi1(messages)
    except Exception:
        ctx.logger.exception("Error querying ASI-1")
        response = ERROR_REPLY

    await ctx.send(sender, _create_text_chat(response))


@protocol.on_message(ChatAcknowledgement)
async def handle_ack(ctx: Context, sender: str, msg: ChatAcknowledgement):
    pass


# ── Startup ───────────────────────────────────────────────────
@agent.on_event("startup")
async def on_startup(ctx: Context):
    ctx.logger.info(f"Agent name: {AGENT_NAME} - KiAi Boxing Coach listo")


agent.include(protocol, publish_manifest=True)

if __name__ == "__main__":
    agent.run()

