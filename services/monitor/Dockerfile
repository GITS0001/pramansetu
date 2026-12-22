FROM python:3.11-slim

WORKDIR /app

COPY pyproject.toml README.md ./
COPY core ./core
COPY shared ./shared
COPY services/monitor ./services/monitor

RUN pip install --no-cache-dir -e .

EXPOSE 8003

CMD ["uvicorn", "services.monitor.app:app", "--factory", "--host", "0.0.0.0", "--port", "8003"]
