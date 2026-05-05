from flask import Flask, request, jsonify, redirect
import redis
import string
import random
from datetime import datetime

app = Flask(__name__)

r = redis.Redis(host='redis', port=6379, decode_responses=True)

def generate_code():
    return ''.join(random.choices(string.ascii_letters + string.digits, k=6))

@app.route("/api/shorten", methods=["POST"])
def shorten():
    data = request.json
    url = data.get("url")

    code = generate_code()
    r.set(code, url)
    r.hset(f"meta:{code}", mapping={
        "count": 0,
        "time": datetime.now().strftime("%Y-%m-%d %H:%M")
    })

    return jsonify({"code": code})

@app.route("/api/urls")
def get_urls():
    keys = r.keys()
    data = []

    for key in keys:
        if key.startswith("meta:"):
            continue

        url = r.get(key)
        meta = r.hgetall(f"meta:{key}")

        data.append({
            "code": key,
            "url": url,
            "count": meta.get("count", 0),
            "time": meta.get("time", "")
        })

    return jsonify(data)

@app.route("/<code>")
def redirect_url(code):
    url = r.get(code)

    if url:
        r.hincrby(f"meta:{code}", "count", 1)
        return redirect(url)

    return "Not found", 404

@app.route("/api/delete/<code>", methods=["DELETE"])
def delete(code):
    r.delete(code)
    r.delete(f"meta:{code}")
    return "Deleted"

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)