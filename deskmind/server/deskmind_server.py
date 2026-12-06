"""
DeskMind 로컬 피지컬 AI 오케스트레이터 서버 (FastAPI)

ESP32(Wi-Fi HTTP JSON) <-> DeskMind Server(8000) <-> llama.cpp Router Mode(8080/v1)
  - tev1   (0.8B): 초고속 상황 분류 + 75% 안전 게이트 (thinking 비활성화)
  - lfm3   (1.7B): 장기 기억 기반 Tool Calling JSON (PWM 밝기 / OLED / 버저 제어)
  - gemma4 (E2B) : 버튼 길게 누르기 시 PC 웹캠 이미지 해석 + 따뜻한 책상 조언

실행:
  uvicorn deskmind_server:app --host 0.0.0.0 --port 8000
"""

from __future__ import annotations

import base64
import json
import os
import time
from collections import deque
from typing import Any, Literal

import httpx
from fastapi import FastAPI
from pydantic import BaseModel, Field

LLAMA_BASE_URL = os.getenv("LLAMA_BASE_URL", "http://127.0.0.1:8080/v1")
MODEL_TEV1 = os.getenv("DESKMIND_MODEL_TEV1", "tev1")
MODEL_LFM3 = os.getenv("DESKMIND_MODEL_LFM3", "lfm3")
MODEL_GEMMA4 = os.getenv("DESKMIND_MODEL_GEMMA4", "gemma4")
TEV1_CONFIDENCE_GATE = float(os.getenv("DESKMIND_TEV1_GATE", "0.75"))
MOCK_VISION = os.getenv("DESKMIND_MOCK_VISION", "0") == "1"

app = FastAPI(title="DeskMind Physical AI Orchestrator", version="1.0.0")

# 최근 12개 이벤트 장기 기억 (11~13단계 닫힌 루프용)
MEMORY_LOG: deque[dict[str, Any]] = deque(maxlen=12)


class SensorPayload(BaseModel):
    stage: str = Field(default="13_ai_deskmind_full")
    light_raw: int = Field(default=2048, ge=0, le=4095)
    light_pct: int = Field(default=50, ge=0, le=100)
    temp_c: float = Field(default=24.0)
    humidity_pct: float = Field(default=50.0)
    motion: bool = Field(default=False)
    button_event: Literal["none", "short", "long"] = Field(default="none")
    vision_scenario: Literal["focus", "sleepy", "empty_cup", "dark_desk"] | None = None


class Esp32ActionResponse(BaseModel):
    active_model: Literal["tev1", "lfm3", "gemma4", "idle"]
    pwm_duty: int = Field(ge=0, le=255)
    buzzer_ms: int = Field(default=0, ge=0, le=2000)
    oled_model_tag: str
    oled_face: str
    oled_line1: str
    oled_line2: str
    tev1_gate_passed: bool = True
    tev1_confidence: float = 1.0
    tool_call_json: str = ""
    latency_ms: int = 0


async def call_llama_chat(
    model: str,
    messages: list[dict[str, Any]],
    *,
    max_tokens: int = 180,
    temperature: float = 0.2,
    disable_thinking: bool = True,
) -> str:
    """Calls local llama.cpp OpenAI-compatible /v1/chat/completions endpoint."""
    body: dict[str, Any] = {
        "model": model,
        "messages": messages,
        "max_tokens": max_tokens,
        "temperature": temperature,
    }
    if disable_thinking:
        # llama.cpp Router Mode thinking suppression for fast deterministic routing/tools
        body["chat_template_kwargs"] = {"enable_thinking": False}

    async with httpx.AsyncClient(timeout=25.0) as client:
        resp = await client.post(f"{LLAMA_BASE_URL}/chat/completions", json=body)
        resp.raise_for_status()
        data = resp.json()
        return str(data["choices"][0]["message"]["content"]).strip()


def capture_webcam_jpeg_b64() -> str | None:
    """Optionally captures one frame from PC webcam using OpenCV if installed."""
    if MOCK_VISION:
        return None
    try:
        import cv2  # type: ignore

        cap = cv2.VideoCapture(0)
        if not cap.isOpened():
            return None
        ok, frame = cap.read()
        cap.release()
        if not ok:
            return None
        ok, buf = cv2.imencode(".jpg", frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
        if not ok:
            return None
        return base64.b64encode(buf.tobytes()).decode("ascii")
    except Exception:
        return None


def safe_json_extract(raw_text: str) -> dict[str, Any]:
    """Extracts the first JSON object from model output safely."""
    start = raw_text.find("{")
    end = raw_text.rfind("}")
    if start >= 0 and end > start:
        try:
            return json.loads(raw_text[start : end + 1])
        except json.JSONDecodeError:
            pass
    return {}


async def run_tev1_router(payload: SensorPayload) -> tuple[str, float]:
    """Fast 0.8B classifier returning (intent_label, confidence 0..1)."""
    prompt = (
        "너는 책상 센서 초고속 분류기다. 아래 상태를 보고 JSON만 출력해라.\n"
        '선택지: "dark_boost", "heat_warn", "focus_ok", "idle_away"\n'
        f"밝기:{payload.light_pct}%, 온도:{payload.temp_c:.1f}C, "
        f"습도:{payload.humidity_pct:.0f}%, 움직임:{payload.motion}\n"
        '형식: {"intent":"dark_boost","confidence":0.88}'
    )
    try:
        raw = await call_llama_chat(
            MODEL_TEV1,
            [{"role": "user", "content": prompt}],
            max_tokens=64,
            temperature=0.0,
            disable_thinking=True,
        )
        parsed = safe_json_extract(raw)
        intent = str(parsed.get("intent", "focus_ok"))
        conf = float(parsed.get("confidence", 0.72))
        return intent, max(0.0, min(1.0, conf))
    except Exception:
        # Offline / fallback deterministic heuristic if llama-server is not yet started
        if not payload.motion and payload.stage != "09_ai_wifi_led":
            return "idle_away", 0.86
        if payload.temp_c >= 30.0:
            return "heat_warn", 0.91
        if payload.light_pct <= 35:
            return "dark_boost", 0.88
        return "focus_ok", 0.82


async def run_lfm3_tool_call(
    payload: SensorPayload,
    intent: str,
) -> tuple[int, int, str, str, str]:
    """Calls LFM3-1.7B with recent memory to produce PWM/OLED/Buzzer tool call JSON."""
    recent_summary = list(MEMORY_LOG)[-4:]
    prompt = (
        "너는 DeskMind 하드웨어 제어기다. 반드시 JSON 도구 호출만 반환해라.\n"
        f"현재의도:{intent}, 밝기:{payload.light_pct}%, 온도:{payload.temp_c:.1f}C, "
        f"움직임:{payload.motion}, 버튼:{payload.button_event}\n"
        f"최근기억:{json.dumps(recent_summary, ensure_ascii=False)}\n"
        '출력형식: {"tool":"set_desk_state","args":{"pwm":180,"buzzer_ms":0,'
        '"face":"(^_^)","line1":"짧은1줄","line2":"짧은2줄"}}'
    )
    fallback_pwm = max(0, min(255, int((100 - payload.light_pct) * 2.55)))
    fallback_buzzer = 200 if intent == "heat_warn" else 0
    fallback_face = "(o_o)!" if intent == "heat_warn" else "(^_^)"
    fallback_l1 = "Too Warm!" if intent == "heat_warn" else f"Light {payload.light_pct}%"
    fallback_l2 = f"{payload.temp_c:.1f}C PWM:{fallback_pwm}"

    try:
        raw = await call_llama_chat(
            MODEL_LFM3,
            [{"role": "user", "content": prompt}],
            max_tokens=140,
            temperature=0.15,
            disable_thinking=True,
        )
        parsed = safe_json_extract(raw)
        args = parsed.get("args", parsed)
        pwm = max(0, min(255, int(args.get("pwm", fallback_pwm))))
        buzzer_ms = max(0, min(1500, int(args.get("buzzer_ms", fallback_buzzer))))
        face = str(args.get("face", fallback_face))[:12]
        line1 = str(args.get("line1", fallback_l1))[:20]
        line2 = str(args.get("line2", fallback_l2))[:20]
        return pwm, buzzer_ms, face, line1, line2
    except Exception:
        return fallback_pwm, fallback_buzzer, fallback_face, fallback_l1, fallback_l2


async def run_gemma4_vision(payload: SensorPayload) -> tuple[int, int, str, str, str]:
    """Calls Gemma 4 E2B multimodal model with PC webcam frame (or scenario fallback)."""
    img_b64 = capture_webcam_jpeg_b64()
    text_prompt = (
        "너는 친근한 책상 위 피지컬 AI DeskMind다. 책상 사진을 보고 짧은 JSON 조언만 답해라.\n"
        f"센서: 밝기 {payload.light_pct}%, 온도 {payload.temp_c:.1f}C.\n"
        '형식: {"pwm":200,"buzzer_ms":150,"face":"(^_^)","line1":"짧은영문/한글","line2":"행동팁"}'
    )
    user_content: Any
    if img_b64:
        user_content = [
            {"type": "text", "text": text_prompt},
            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{img_b64}"}},
        ]
    else:
        scenario_hint = payload.vision_scenario or "focus"
        user_content = f"{text_prompt}\n(웹캠 시뮬레이션 장면: {scenario_hint})"

    try:
        raw = await call_llama_chat(
            MODEL_GEMMA4,
            [{"role": "user", "content": user_content}],
            max_tokens=160,
            temperature=0.3,
            disable_thinking=False,
        )
        parsed = safe_json_extract(raw)
        pwm = max(0, min(255, int(parsed.get("pwm", 190))))
        buzzer_ms = max(0, min(1500, int(parsed.get("buzzer_ms", 120))))
        face = str(parsed.get("face", "(^o^)"))[:12]
        line1 = str(parsed.get("line1", "Gemma4 Ready"))[:20]
        line2 = str(parsed.get("line2", "Keep going!"))[:20]
        return pwm, buzzer_ms, face, line1, line2
    except Exception:
        presets = {
            "focus": (140, 0, "(^_^)", "Great Focus!", "Steady posture"),
            "sleepy": (245, 250, "(o_O)!", "Stretch Time!", "Drink water"),
            "empty_cup": (180, 120, "(u_u)", "Cup is Empty", "Refill water"),
            "dark_desk": (255, 0, "(*_*)", "Desk Too Dark", "LED Boost 100%"),
        }
        return presets.get(payload.vision_scenario or "focus", presets["focus"])


@app.get("/health")
async def health() -> dict[str, Any]:
    return {
        "ok": True,
        "llama_base_url": LLAMA_BASE_URL,
        "models": {"tev1": MODEL_TEV1, "lfm3": MODEL_LFM3, "gemma4": MODEL_GEMMA4},
        "memory_items": len(MEMORY_LOG),
    }


@app.post("/api/sensor", response_model=Esp32ActionResponse)
async def handle_sensor(payload: SensorPayload) -> Esp32ActionResponse:
    t0 = time.perf_counter()

    # 1) Long press -> Gemma 4 multimodal vision brain
    if payload.button_event == "long":
        pwm, buzzer_ms, face, line1, line2 = await run_gemma4_vision(payload)
        tool_str = json.dumps(
            {"tool": "gemma4_vision_advise", "pwm": pwm, "buzzer_ms": buzzer_ms},
            ensure_ascii=False,
        )
        MEMORY_LOG.append({"ts": int(time.time()), "model": "gemma4", "line1": line1, "pwm": pwm})
        return Esp32ActionResponse(
            active_model="gemma4",
            pwm_duty=pwm,
            buzzer_ms=buzzer_ms,
            oled_model_tag="GEMMA4",
            oled_face=face,
            oled_line1=line1,
            oled_line2=line2,
            tev1_gate_passed=True,
            tev1_confidence=1.0,
            tool_call_json=tool_str,
            latency_ms=int((time.perf_counter() - t0) * 1000),
        )

    # 2) Stage 09 or short button -> direct LFM3 tool control
    if payload.stage == "09_ai_wifi_led" or payload.button_event == "short":
        intent = "manual_toggle" if payload.button_event == "short" else "light_control"
        pwm, buzzer_ms, face, line1, line2 = await run_lfm3_tool_call(payload, intent)
        tool_str = json.dumps(
            {"tool": "set_desk_state", "args": {"pwm": pwm, "buzzer_ms": buzzer_ms}},
            ensure_ascii=False,
        )
        MEMORY_LOG.append({"ts": int(time.time()), "model": "lfm3", "intent": intent, "pwm": pwm})
        return Esp32ActionResponse(
            active_model="lfm3",
            pwm_duty=pwm,
            buzzer_ms=buzzer_ms,
            oled_model_tag="LFM3",
            oled_face=face,
            oled_line1=line1,
            oled_line2=line2,
            tev1_gate_passed=True,
            tev1_confidence=1.0,
            tool_call_json=tool_str,
            latency_ms=int((time.perf_counter() - t0) * 1000),
        )

    # 3) Default 3-brain pipeline: Tev1 router + 75% safety gate -> LFM3 tool call
    intent, conf = await run_tev1_router(payload)
    gate_passed = conf >= TEV1_CONFIDENCE_GATE

    if not gate_passed:
        return Esp32ActionResponse(
            active_model="tev1",
            pwm_duty=0,
            buzzer_ms=0,
            oled_model_tag="TEV1 GATE",
            oled_face="(-_-)?",
            oled_line1=f"Hold ({int(conf * 100)}%)",
            oled_line2="Below 75% gate",
            tev1_gate_passed=False,
            tev1_confidence=conf,
            tool_call_json='{"gate":"blocked","reason":"confidence < 0.75"}',
            latency_ms=int((time.perf_counter() - t0) * 1000),
        )

    pwm, buzzer_ms, face, line1, line2 = await run_lfm3_tool_call(payload, intent)
    tool_str = json.dumps(
        {
            "tool": "set_desk_state",
            "args": {"intent": intent, "pwm": pwm, "buzzer_ms": buzzer_ms},
        },
        ensure_ascii=False,
    )
    MEMORY_LOG.append({"ts": int(time.time()), "model": "lfm3", "intent": intent, "pwm": pwm})
    return Esp32ActionResponse(
        active_model="lfm3",
        pwm_duty=pwm,
        buzzer_ms=buzzer_ms,
        oled_model_tag="LFM3",
        oled_face=face,
        oled_line1=line1,
        oled_line2=line2,
        tev1_gate_passed=True,
        tev1_confidence=conf,
        tool_call_json=tool_str,
        latency_ms=int((time.perf_counter() - t0) * 1000),
    )
