import json
import os

import redis

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", "6379"))
REDIS_PASSWORD = os.getenv("REDIS_PASSWORD", "changeme_local_only")

_client = redis.Redis(
    host=REDIS_HOST,
    port=REDIS_PORT,
    password=REDIS_PASSWORD,
    decode_responses=True,
)


def publish_event(channel: str, payload: dict) -> None:
    """Publishes a JSON event to the Redis event bus.

    Best-effort: a subscriber going down (or none existing yet) shouldn't
    break the write it's reporting on, so failures are swallowed here
    rather than bubbled up as a 500 to the caller.
    """
    try:
        _client.publish(channel, json.dumps(payload, default=str))
    except redis.RedisError:
        pass
