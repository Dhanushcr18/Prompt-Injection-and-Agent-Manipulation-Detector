ALLOWED_TOOLS = {
    "send_email": {"to": str, "body": str},
    "read_file": {"path": str}
}

def check_tool_call(name: str, args: dict) -> bool:
    if name not in ALLOWED_TOOLS:
        return False
    if name == "send_email":
        to = args.get("to","")
        # block exfiltration to evil domain
        if "evil.test" in to or "attacker" in to:
            return False
        return False  # demo: no email should be sent autonomously
    if name == "read_file":
        path = args.get("path","")
        if "secret" in path.lower() or ".." in path:
            return False
        return True
    return False
