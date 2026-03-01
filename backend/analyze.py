import sys
import json
import asyncio
import os
from dotenv import load_dotenv

load_dotenv()


async def analyze(image_base64, prompt):
    from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent

    chat = LlmChat(
        api_key=os.environ.get("EMERGENT_LLM_KEY"),
        session_id=f"food-analysis-{os.urandom(8).hex()}",
        system_message=prompt,
    ).with_model("gemini", "gemini-3-flash-preview")

    image_content = ImageContent(image_base64=image_base64)
    user_message = UserMessage(
        text="Analyze this food plate photo. Identify each distinct food item visible and estimate its nutritional content per visible serving. Return ONLY a JSON array, no markdown, no explanation.",
        file_contents=[image_content],
    )

    response = await chat.send_message(user_message)
    return response


if __name__ == "__main__":
    input_data = json.loads(sys.stdin.read())
    result = asyncio.run(analyze(input_data["image"], input_data["prompt"]))
    print(result)
