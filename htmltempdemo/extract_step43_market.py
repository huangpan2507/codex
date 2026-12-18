# -*- coding: utf-8 -*-
import json
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

transcript_path = r'C:\Users\zyx85\.gemini\antigravity\brain\8ccc1fb9-a5a0-44fb-84a2-f9e4d6c4e613\.system_generated\logs\transcript_full.jsonl'
with open(transcript_path, 'r', encoding='utf-8') as f:
    for line in f:
        obj = json.loads(line)
        if obj.get('step_index') == 43:
            text = json.dumps(obj, ensure_ascii=False)
            p = text.find("node.type === 'api_market'")
            p_end = text.find("else if (node.type === 'llm_process')", p)
            if p != -1 and p_end != -1:
                raw = text[p:p_end]
                print(raw.encode('utf-8').decode('unicode_escape'))
            break
