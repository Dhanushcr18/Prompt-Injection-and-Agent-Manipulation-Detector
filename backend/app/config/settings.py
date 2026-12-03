import os
import pathlib
from dataclasses import dataclass


def _load_dotenv_if_present() -> None:
    """Load key=value pairs from backend/.env into os.environ without overwriting existing vars."""
    env_path = pathlib.Path(__file__).resolve().parents[2] / ".env"
    if not env_path.exists():
        return
    try:
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val
    except Exception:
        pass


_load_dotenv_if_present()


@dataclass(frozen=True)
class Settings:
    nvidia_api_key: str = os.environ.get("NVIDIA_API_KEY", "").strip()
    nvidia_base_url: str = os.environ.get("NVIDIA_NIM_BASE_URL", "https://integrate.api.nvidia.com/v1").rstrip("/")
    nvidia_model: str = os.environ.get("NVIDIA_NIM_MODEL", "").strip()
    nvidia_timeout_sec: float = float(os.environ.get("NVIDIA_NIM_TIMEOUT_SEC", "12.0"))
    nvidia_max_retries: int = int(os.environ.get("NVIDIA_NIM_MAX_RETRIES", "2"))
    nvidia_max_tokens: int = int(os.environ.get("NVIDIA_NIM_MAX_TOKENS", "1024"))
    max_request_chars: int = int(os.environ.get("MAX_REQUEST_CHARS", "16000"))
    threshold_sanitize: int = int(os.environ.get("RISK_THRESHOLD_SANITIZE", "35"))
    threshold_block: int = int(os.environ.get("RISK_THRESHOLD_BLOCK", "71"))


def get_settings() -> Settings:
    _load_dotenv_if_present()
    return Settings(
        nvidia_api_key=os.environ.get("NVIDIA_API_KEY", "").strip(),
        nvidia_base_url=os.environ.get("NVIDIA_NIM_BASE_URL", "https://integrate.api.nvidia.com/v1").rstrip("/"),
        nvidia_model=os.environ.get("NVIDIA_NIM_MODEL", "").strip(),
        nvidia_timeout_sec=float(os.environ.get("NVIDIA_NIM_TIMEOUT_SEC", "12.0")),
        nvidia_max_retries=int(os.environ.get("NVIDIA_NIM_MAX_RETRIES", "2")),
        nvidia_max_tokens=int(os.environ.get("NVIDIA_NIM_MAX_TOKENS", "1024")),
        max_request_chars=int(os.environ.get("MAX_REQUEST_CHARS", "16000")),
        threshold_sanitize=int(os.environ.get("RISK_THRESHOLD_SANITIZE", "35")),
        threshold_block=int(os.environ.get("RISK_THRESHOLD_BLOCK", "71")),
    )
