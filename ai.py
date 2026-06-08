#!/usr/bin/env python3

import requests

BASE_URL = "http://localhost:4000/v1"

# Mapeo de nombres fáciles → modelos reales
MODELS = {
    "llama": "groq-llama",
    "coder": "groq-coder"
}

def chat(model):
    print(f"\nUsando modelo: {model}")
    print("Escribe 'salir' para terminar.\n")

    while True:
        user_input = input("Tú: ")

        if user_input.lower() in ["salir", "exit", "quit"]:
            print("👋 Saliendo...")
            break

        try:
            response = requests.post(
                f"{BASE_URL}/chat/completions",
                json={
                    "model": model,
                    "messages": [
                        {"role": "user", "content": user_input}
                    ]
                }
            )

            data = response.json()

            if "choices" in data:
                output = data["choices"][0]["message"]["content"]
            elif "output" in data:
                output = data["output"][0]["content"][0]["text"]
            else:
                output = str(data)

            print(f"\nAI: {output}\n")

        except Exception as e:
            print(f"❌ Error: {e}")


if __name__ == "__main__":
    import sys

    if len(sys.argv) < 2:
        print("Uso: ai [llama|coder]")
        sys.exit(1)

    key = sys.argv[1]

    if key not in MODELS:
        print(f"Modelo no válido. Opciones: {list(MODELS.keys())}")
        sys.exit(1)

    model = MODELS[key]

    chat(model)
