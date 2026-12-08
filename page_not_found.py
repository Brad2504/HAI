import json

objects = []

with open("data/_url_keywords.jsonl", "r", encoding="utf-8") as file:
    for line in file:
        if line.strip():  # Skip empty lines
            obj = json.loads(line)
            objects.append(obj)

with open("example.txt", "a", encoding="utf-8") as file:
    for object in objects:
        if object["title"] == 'Page not found - Chaplaincy Innovation Lab':
            file.write(object["url"] + '\n')