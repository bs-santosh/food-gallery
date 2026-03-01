import os
import asyncio
import subprocess
import signal
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
import httpx
from dotenv import load_dotenv

load_dotenv()

node_process = None
NODE_PORT = 8002


@asynccontextmanager
async def lifespan(app: FastAPI):
    global node_process
    env = {**os.environ, "PORT": str(NODE_PORT)}
    node_process = subprocess.Popen(
        ["node", "index.js"],
        cwd="/app/backend",
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
    )
    for _ in range(30):
        try:
            async with httpx.AsyncClient() as client:
                r = await client.get(f"http://localhost:{NODE_PORT}/api/health")
                if r.status_code == 200:
                    break
        except Exception:
            await asyncio.sleep(1)
    yield
    if node_process:
        node_process.terminate()
        try:
            node_process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            node_process.kill()


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.api_route(
    "/api/{path:path}",
    methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
)
async def proxy_api(request: Request, path: str):
    async with httpx.AsyncClient(timeout=120.0) as client:
        url = f"http://localhost:{NODE_PORT}/api/{path}"
        headers = {k: v for k, v in request.headers.items() if k.lower() != "host"}
        body = await request.body()
        response = await client.request(
            method=request.method,
            url=url,
            headers=headers,
            content=body,
            params=dict(request.query_params),
        )
        excluded = {"transfer-encoding", "content-encoding", "content-length"}
        resp_headers = {
            k: v for k, v in response.headers.items() if k.lower() not in excluded
        }
        return Response(
            content=response.content,
            status_code=response.status_code,
            headers=resp_headers,
        )


@app.api_route("/auth/{path:path}", methods=["GET", "POST"])
async def proxy_auth(request: Request, path: str):
    async with httpx.AsyncClient(timeout=30.0) as client:
        url = f"http://localhost:{NODE_PORT}/auth/{path}"
        headers = {k: v for k, v in request.headers.items() if k.lower() != "host"}
        body = await request.body()
        response = await client.request(
            method=request.method,
            url=url,
            headers=headers,
            content=body,
            params=dict(request.query_params),
        )
        excluded = {"transfer-encoding", "content-encoding", "content-length"}
        resp_headers = {
            k: v for k, v in response.headers.items() if k.lower() not in excluded
        }
        return Response(
            content=response.content,
            status_code=response.status_code,
            headers=resp_headers,
        )
